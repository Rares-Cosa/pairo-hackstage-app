/**
 * Offers, the simulated payment and reviews: one state machine shared by `ui` (which buttons to show)
 * and `api` (which transitions to accept). No real money, no card data — ever.
 * Only the `main/` chat edits this file. Rules: docs/PRODUCT.md → "Product decisions".
 */
import { z } from "zod";
import { Deliverable, Lei, PLANS, type Plan, type Role } from "./domain";

/** Money held after delivery is released automatically after this many days unless the business objects. */
export const AUTO_RELEASE_DAYS = 7;

/** Revisions included in every offer; after that the business can only open a dispute. */
export const INCLUDED_REVISIONS = 1;

export const OFFER_STATUSES = [
  "sent", // business sent it
  "accepted", // creator accepted
  "declined", // creator declined (final)
  "withdrawn", // business withdrew before paying (final)
  "paid_held", // business paid (simulated); money held by Scoupl
  "delivered", // creator delivered; auto-release clock starts
  "revision_requested", // business asked for the included revision
  "disputed", // business disputed; resolved by the Scoupl team, outside the demo (final in the app)
  "released", // money released to the creator (final)
] as const;

export const OfferStatus = z.enum(OFFER_STATUSES);
export type OfferStatus = z.infer<typeof OfferStatus>;

/**
 * Who moves an offer: one of the two sides, or the system (auto-release).
 * "creator" is the delivering side: a videographer acts as "creator" here (`offerActor`).
 */
export type Actor = "creator" | "business" | "system";

export function offerActor(role: Role): Actor {
  return role === "business" ? "business" : "creator";
}

/** Who may move an offer from one status to the next. Anything not listed is rejected. */
export const OFFER_TRANSITIONS: Record<OfferStatus, Partial<Record<OfferStatus, Actor[]>>> = {
  sent: { accepted: ["creator"], declined: ["creator"], withdrawn: ["business"] },
  accepted: { paid_held: ["business"], withdrawn: ["business"] },
  declined: {},
  withdrawn: {},
  paid_held: { delivered: ["creator"] },
  delivered: { released: ["business", "system"], revision_requested: ["business"], disputed: ["business"] },
  revision_requested: { delivered: ["creator"] },
  disputed: {},
  released: {},
};

type OfferState = { status: OfferStatus; history: { status: OfferStatus }[] };

function revisionsUsed(offer: OfferState): number {
  return offer.history.filter((step) => step.status === "revision_requested").length;
}

/** True when `actor` may move `offer` to `to` (the included revision can be used only once). */
export function canTransition(offer: OfferState, to: OfferStatus, actor: Actor): boolean {
  const allowed = OFFER_TRANSITIONS[offer.status][to]?.includes(actor) ?? false;
  if (!allowed) return false;
  if (to === "revision_requested") return revisionsUsed(offer) < INCLUDED_REVISIONS;
  return true;
}

/** The statuses `actor` may move `offer` to now (what buttons the UI shows). */
export function nextStatuses(offer: OfferState, actor: Actor): OfferStatus[] {
  return OFFER_STATUSES.filter((to) => canTransition(offer, to, actor));
}

/** True when a delivered offer is due for automatic release at time `now`. */
export function isDueForAutoRelease(
  offer: { status: OfferStatus; history: { status: OfferStatus; at: string }[] },
  now: Date,
): boolean {
  if (offer.status !== "delivered") return false;
  const deliveredAt = offer.history.findLast((step) => step.status === "delivered")?.at;
  if (!deliveredAt) return false;
  return now.getTime() - new Date(deliveredAt).getTime() >= AUTO_RELEASE_DAYS * 24 * 60 * 60 * 1000;
}

/** Commission in whole lei, paid by the business ON TOP of the creator's price. Rate depends on the business plan. */
export function commissionFor(amount: number, plan: Plan): number {
  return Math.round(amount * PLANS[plan].commissionRate);
}

export const OfferInput = z.object({
  /** The delivering side: a creator or a videographer profile id. */
  creatorId: z.string(),
  /** The brief this offer is for; shown attached to the offer. */
  briefId: z.string(),
  deliverable: Deliverable,
  /** The creator's price in lei; the creator receives exactly this. */
  amount: Lei.min(1),
  /** Delivery deadline, a calendar day (YYYY-MM-DD). */
  deadline: z.iso.date(),
  /** True: the business may reuse the content in its own ads. */
  usageRights: z.boolean(),
  message: z.string().trim().max(1000).default(""),
});

export const Offer = OfferInput.extend({
  id: z.string(),
  businessId: z.string(),
  commission: Lei,
  /** amount + commission: what the business pays. */
  businessTotal: Lei,
  status: OfferStatus,
  /** Every status the offer went through, oldest first, with its time and who moved it. */
  history: z
    .array(z.object({ status: OfferStatus, at: z.iso.datetime(), by: z.enum(["creator", "business", "system"]) }))
    .min(1),
});

/** A 1–5 star review, left by either side after the offer is released. The average feeds the match score. */
export const ReviewInput = z.object({
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().max(500).default(""),
});

export const Review = ReviewInput.extend({
  id: z.string(),
  offerId: z.string(),
  fromUserId: z.string(),
  toUserId: z.string(),
  createdAt: z.iso.datetime(),
});

export type OfferInput = z.input<typeof OfferInput>;
export type Offer = z.infer<typeof Offer>;
export type ReviewInput = z.input<typeof ReviewInput>;
export type Review = z.infer<typeof Review>;
