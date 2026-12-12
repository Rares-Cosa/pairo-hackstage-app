import type { DatabaseSync } from "node:sqlite";
import { Offer, type Actor, type OfferStatus } from "@contract/offers";
import { transaction } from "../db";
import { newId } from "../ids";

type Row = Record<string, unknown>;

/** Saves an offer and its whole history (the seed passes older steps; the app passes the first "sent"). */
export function insertOffer(db: DatabaseSync, offer: Offer): void {
  transaction(db, () => writeOffer(db, offer));
}

function writeOffer(db: DatabaseSync, offer: Offer): void {
  const first = offer.history[0]?.at ?? new Date().toISOString();
  const last = offer.history.at(-1)?.at ?? first;
  db.prepare(
    `INSERT INTO offers (id, brief_id, business_id, creator_id, campaign_id, deliverable, amount, commission,
       business_total, deadline, usage_rights, message, status, discount_code, tracking_slug, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    offer.id, offer.briefId, offer.businessId, offer.creatorId, offer.campaignId, offer.deliverable, offer.amount,
    offer.commission, offer.businessTotal, offer.deadline, offer.usageRights ? 1 : 0, offer.message, offer.status,
    offer.discountCode, offer.trackingSlug, first, last,
  );
  for (const step of offer.history) {
    db.prepare("INSERT INTO offer_events (id, offer_id, status, by_actor, at) VALUES (?, ?, ?, ?, ?)").run(
      newId(), offer.id, step.status, step.by, step.at,
    );
  }
}

/** The only way an offer changes status: one event row + the mirrored status. Caller checks `canTransition`. */
export function appendOfferEvent(db: DatabaseSync, offerId: string, status: OfferStatus, by: Actor, at: string): void {
  transaction(db, () => {
    db.prepare("INSERT INTO offer_events (id, offer_id, status, by_actor, at) VALUES (?, ?, ?, ?, ?)").run(
      newId(), offerId, status, by, at,
    );
    db.prepare("UPDATE offers SET status = ?, updated_at = ? WHERE id = ?").run(status, at, offerId);
  });
}

function toOffer(db: DatabaseSync, row: Row): Offer {
  const history = db
    .prepare("SELECT status, at, by_actor FROM offer_events WHERE offer_id = ? ORDER BY at, rowid")
    .all(String(row.id))
    .map((e) => ({ status: e.status, at: e.at, by: e.by_actor }));
  return Offer.parse({
    id: row.id,
    briefId: row.brief_id,
    businessId: row.business_id,
    creatorId: row.creator_id,
    campaignId: row.campaign_id,
    deliverable: row.deliverable,
    amount: row.amount,
    commission: row.commission,
    businessTotal: row.business_total,
    deadline: row.deadline,
    usageRights: row.usage_rights === 1,
    message: row.message,
    status: row.status,
    discountCode: row.discount_code,
    trackingSlug: row.tracking_slug,
    history,
  });
}

export function getOffer(db: DatabaseSync, id: string): Offer | undefined {
  const row = db.prepare("SELECT * FROM offers WHERE id = ?").get(id) as Row | undefined;
  return row ? toOffer(db, row) : undefined;
}

/** Offers where this profile is either side, newest first. */
export function listOffersFor(db: DatabaseSync, profileId: string): Offer[] {
  const rows = db
    .prepare("SELECT * FROM offers WHERE business_id = ? OR creator_id = ? ORDER BY created_at DESC")
    .all(profileId, profileId) as Row[];
  return rows.map((row) => toOffer(db, row));
}

export function listOffersByIds(db: DatabaseSync, ids: string[]): Offer[] {
  return ids.map((id) => getOffer(db, id)).filter((o): o is Offer => o !== undefined);
}

export function offerBySlug(db: DatabaseSync, slug: string): { id: string; businessId: string } | undefined {
  const row = db.prepare("SELECT id, business_id FROM offers WHERE tracking_slug = ?").get(slug);
  return row ? { id: String(row.id), businessId: String(row.business_id) } : undefined;
}

export function offersDueCheck(db: DatabaseSync): string[] {
  return db.prepare("SELECT id FROM offers WHERE status = 'delivered'").all().map((r) => String(r.id));
}
