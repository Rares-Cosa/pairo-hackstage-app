import { randomInt } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { z } from "zod";
import type { Plan } from "@contract/domain";
import { Offer, OfferInput, canTransition, commissionFor, offerActor, type OfferStatus, type Review } from "@contract/offers";
import { transaction } from "../db";
import { AppError, forbidden, notFound } from "../errors";
import { newId, nowIso } from "../ids";
import { notify } from "../notifications";
import { getBrief } from "../briefs/repo";
import { businessWebsite, getBusiness } from "../profiles/businesses";
import { profileOwner } from "../profiles";
import { DELIVERABLE_RO, lei } from "../matching/words";
import { appendOfferEvent, getOffer, insertOffer, offerBySlug } from "./repo";
import { hasReviewed, insertReview } from "./reviews";

const STATUS_RO: Record<OfferStatus, string> = {
  sent: "trimisă", accepted: "acceptată", declined: "refuzată", withdrawn: "retrasă", paid_held: "plătită (bani păstrați)",
  delivered: "livrată", revision_requested: "cu revizie cerută", disputed: "disputată", released: "plătită creatorului",
};

/** The paying side's plan sets the commission; events and creators paying use the Free rate. */
export const planOf = (db: DatabaseSync, payerId: string): Plan => getBusiness(db, payerId)?.plan ?? "free";

const ascii = (text: string) => text.normalize("NFD").replace(/[^A-Za-z0-9 ]/g, "").trim();
const word = (text: string, max: number) => (ascii(text).split(/\s+/)[0] ?? "").slice(0, max);

/** "PASUL-VLAD10" style code and "vlad-k3p9" style slug, unique per collaboration (pattern-checked by the contract). */
function codeAndSlug(db: DatabaseSync, payerName: string, partyName: string): { discountCode: string; trackingSlug: string } {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const suffix = attempt === 0 ? "10" : String(randomInt(10, 99));
    const discountCode = `${word(payerName, 8)}-${word(partyName, 6)}${suffix}`.toUpperCase();
    const trackingSlug = `${word(partyName, 12).toLowerCase() || "colab"}-${randomInt(36 ** 3, 36 ** 4).toString(36)}`;
    const taken = db.prepare("SELECT 1 FROM offers WHERE discount_code = ? OR tracking_slug = ?").get(discountCode, trackingSlug);
    if (!taken) return { discountCode, trackingSlug };
  }
  throw new AppError(500, "code_exhausted", "Nu am putut genera un cod unic. Încercați din nou.");
}

function profileName(db: DatabaseSync, id: string): string {
  const row = db.prepare(
    "SELECT display_name AS n FROM creators WHERE id = ?1 UNION ALL SELECT display_name FROM artists WHERE id = ?1 UNION ALL SELECT display_name FROM videographers WHERE id = ?1 UNION ALL SELECT name FROM businesses WHERE id = ?1 UNION ALL SELECT name FROM events WHERE id = ?1",
  ).get(id);
  return row ? String(row.n) : "Collably";
}

type NewOffer = z.infer<typeof OfferInput> & { campaignId?: string | null };

/** Builds and saves an offer from the payer to a party: commission on top, unique code + link, first event "sent". */
export function createOffer(db: DatabaseSync, payerId: string, input: NewOffer): Offer {
  const brief = getBrief(db, input.briefId);
  if (!brief) throw notFound("brief-ul");
  const party = profileOwner(db, input.creatorId);
  if (!party || party.role === "business" || input.creatorId === payerId) throw notFound("partenerul ofertei");
  const commission = commissionFor(input.amount, planOf(db, payerId));
  const offer = Offer.parse({
    ...input, id: newId(), businessId: payerId, commission, businessTotal: input.amount + commission, status: "sent",
    history: [{ status: "sent", at: nowIso(), by: "business" }], campaignId: input.campaignId ?? null,
    ...codeAndSlug(db, profileName(db, payerId), profileName(db, input.creatorId)),
  });
  const live = db
    .prepare("SELECT 1 FROM offers WHERE brief_id = ? AND creator_id = ? AND deliverable = ? AND status NOT IN ('declined','withdrawn')")
    .get(offer.briefId, offer.creatorId, offer.deliverable);
  if (live) throw new AppError(409, "duplicate_offer", "Ați trimis deja o ofertă acestui partener pentru acest brief.");
  transaction(db, () => {
    insertOffer(db, offer);
    notify(db, party.userId, "offer_received", `Ofertă nouă: ${DELIVERABLE_RO[offer.deliverable]}, ${lei(offer.amount)}`, `/oferte/${offer.id}`);
  });
  return offer;
}

/** Moves an offer one step, only if `canTransition` allows it for this profile's side in THIS offer. */
export function changeStatus(db: DatabaseSync, profileId: string, offerId: string, to: OfferStatus): Offer {
  const offer = getOffer(db, offerId);
  if (!offer) throw notFound("oferta");
  const actor = offerActor(offer, profileId);
  if (!actor) throw forbidden();
  if (!canTransition(offer, to, actor)) {
    throw new AppError(409, "bad_transition", `Oferta este ${STATUS_RO[offer.status]}: nu poate deveni ${STATUS_RO[to]}.`);
  }
  const otherId = actor === "business" ? offer.creatorId : offer.businessId;
  transaction(db, () => {
    appendOfferEvent(db, offerId, to, actor, nowIso());
    const other = profileOwner(db, otherId);
    if (other) notify(db, other.userId, "offer_status", `Oferta a fost ${STATUS_RO[to]}.`, `/oferte/${offerId}`);
  });
  return getOffer(db, offerId) as Offer;
}

/** Either side, once, after release: a 1–5 star review of the other side. The average feeds the match score. */
export function reviewOffer(db: DatabaseSync, profileId: string, offerId: string, rating: number, text: string): Review {
  const offer = getOffer(db, offerId);
  if (!offer) throw notFound("oferta");
  const actor = offerActor(offer, profileId);
  if (!actor) throw forbidden();
  if (offer.status !== "released") throw new AppError(409, "not_released", "Recenzia se lasă după ce banii au fost eliberați.");
  const from = profileOwner(db, profileId);
  const to = profileOwner(db, actor === "business" ? offer.creatorId : offer.businessId);
  if (!from || !to) throw notFound("partenerul ofertei");
  if (hasReviewed(db, offerId, from.userId)) throw new AppError(409, "already_reviewed", "Ați lăsat deja o recenzie pentru această colaborare.");
  return transaction(db, () => {
    const review = insertReview(db, { offerId, fromUserId: from.userId, toUserId: to.userId, rating, text });
    notify(db, to.userId, "review_received", `Ați primit o recenzie de ${rating} stele.`, `/colaborari/${offerId}`);
    return review;
  });
}

/** GET /api/track/[slug]: counts the click and returns where to go — only the payer's own saved site, never a query URL. */
export function trackClick(db: DatabaseSync, slug: string): string {
  const offer = offerBySlug(db, slug);
  if (!offer) return "/";
  db.prepare("INSERT INTO tracking_clicks (id, offer_id, at) VALUES (?, ?, ?)").run(newId(), offer.id, nowIso());
  return businessWebsite(db, offer.businessId) ?? "/";
}
