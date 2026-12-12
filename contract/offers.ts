/**
 * Offers, the simulated payment and reviews: one state machine shared by `ui` (which buttons to show)
 * and `api` (which transitions to accept). No real money, no card data — ever.
 * Only the `main/` chat edits this file. Rules: docs/PRODUCT.md → "Product decisions".
 */
import { z } from "zod";
import { Deliverable, Lei, PLANS, type Plan } from "./domain";

/** Money held after delivery is released automatically after this many days unless the business objects. */
export const AUTO_RELEASE_DAYS = 7;

/** Revisions included in every offer; after that the business can only open a dispute. */
export const INCLUDED_REVISIONS = 1;

export const OFFER_STATUSES = [
  "sent", // business sent it
  "accepted", // creator accepted
  "declined", // creator declined (final)
  "withdrawn", // business withdrew before paying (final)
  "paid_held", // business paid (simulated); money held by Collably
  "delivered", // creator delivered; auto-release clock starts
  "revision_requested", // business asked for the included revision
  "disputed", // business disputed; resolved by the Collably team, outside the demo (final in the app)
  "released", // money released to the creator (final)
] as const;

export const OfferStatus = z.enum(OFFER_STATUSES);
export type OfferStatus = z.infer<typeof OfferStatus>;

/**
 * Who moves an offer: one of the two sides, or the system (auto-release).
 * "business" = the paying side (`businessId`: a business or an event); "creator" = the delivering side (`creatorId`:
 * a creator, artist, videographer, or an event selling sponsorship). Decided by the profile's place in THIS offer,
 * not by its role — so creator ↔ creator and business → event sponsorship work too (`offerActor`).
 */
export type Actor = "creator" | "business" | "system";

/** The logged-in profile's side in this offer, or null if it is not part of it. */
export function offerActor(offer: { businessId: string; creatorId: string }, profileId: string): Actor | null {
  if (profileId === offer.businessId) return "business";
  if (profileId === offer.creatorId) return "creator";
  return null;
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

/**
 * The day money would be released automatically (shown as text: "Se eliberează automat pe 19.12.2026").
 * In the demo the business confirms by hand; this date is only displayed. Null before delivery.
 */
export function autoReleaseDate(offer: { history: { status: OfferStatus; at: string }[] }): string | null {
  const deliveredAt = offer.history.findLast((step) => step.status === "delivered")?.at;
  if (!deliveredAt) return null;
  return new Date(new Date(deliveredAt).getTime() + AUTO_RELEASE_DAYS * 86_400_000).toISOString().slice(0, 10);
}

/** Commission in whole lei, paid by the business ON TOP of the creator's price. Rate depends on the business plan. */
export function commissionFor(amount: number, plan: Plan): number {
  return Math.round(amount * PLANS[plan].commissionRate);
}

export const OfferInput = z.object({
  /** The delivering side's profile id (see `Actor`). */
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
  /** Set when the offer is part of a multi-creator campaign. */
  campaignId: z.string().nullable().default(null),
  /**
   * Unique per collaboration, made by `api` when the offer is created: the creator shares the code and the link,
   * the business sees the sales (code) and clicks (link) they bring. Demo: simulated numbers.
   */
  discountCode: z.string().regex(/^[A-Z0-9-]{4,20}$/).nullable().default(null),
  /** The unique link is `/api/track/<trackingSlug>`: counts a click, then redirects to the business's site. */
  trackingSlug: z.string().regex(/^[a-z0-9-]{4,40}$/).nullable().default(null),
});

/** Bounds of a campaign: one brief, several parties (creators + e.g. a DJ). */
export const CAMPAIGN_CREATORS = { min: 2, max: 5 } as const;

/** One party's share of the campaign budget. `ai` = proposed by the split, `manual` = moved by the business. */
export const Allocation = z.object({
  creatorId: z.string(),
  deliverable: Deliverable,
  amountLei: Lei.min(1),
  source: z.enum(["ai", "manual"]),
});

/**
 * A campaign: one brief, 2–5 parties. Flow: allocations → one AI negotiation per party, in parallel (M4) →
 * the business approves all at once → one OFFER per party, each with its own held payment, delivery and release
 * (the same state machine) — never one payment that hides per-party amounts.
 */
export const Campaign = z.object({
  id: z.string(),
  briefId: z.string(),
  businessId: z.string(),
  name: z.string().trim().min(1).max(80),
  budgetLei: Lei,
  allocations: z.array(Allocation).min(CAMPAIGN_CREATORS.min).max(CAMPAIGN_CREATORS.max),
  /** Filled when the business approves; empty before. */
  offerIds: z.array(z.string()).max(CAMPAIGN_CREATORS.max),
  /**
   * When a party declines (their agent says no), AI proposes the next one from the match list with the SAME amount;
   * the business approves the replacement (`POST /api/campaigns/[id]/replacements`).
   */
  replacements: z
    .array(z.object({ declinedId: z.string(), suggestedId: z.string(), amountLei: Lei, approved: z.boolean() }))
    .default([]),
  createdAt: z.iso.datetime(),
});

/**
 * The budget split (#9): every party gets at least their own price; what is left (after all commissions) goes to the
 * higher scores, proportionally. Null when even the prices don't fit — the UI then shows the over-budget hint.
 */
export function proposeAllocations(
  budgetLei: number,
  parties: { creatorId: string; deliverable: Allocation["deliverable"]; priceLei: number; score: number }[],
  plan: Plan,
): Allocation[] | null {
  const base = campaignCost(parties.map((p) => ({ amountLei: p.priceLei })), plan);
  if (base > budgetLei) return null;
  const rate = PLANS[plan].commissionRate;
  const extra = Math.floor((budgetLei - base) / (1 + rate));
  const totalScore = parties.reduce((t, p) => t + p.score, 0) || 1;
  const allocations = parties.map((p) => ({
    creatorId: p.creatorId,
    deliverable: p.deliverable,
    amountLei: p.priceLei + Math.floor((extra * p.score) / totalScore),
    source: "ai" as const,
  }));
  while (campaignCost(allocations, plan) > budgetLei) {
    const top = allocations.reduce((a, b) => (b.amountLei - priceOf(parties, b) > a.amountLei - priceOf(parties, a) ? b : a));
    top.amountLei -= 1;
  }
  return allocations;
}

const priceOf = (parties: { creatorId: string; priceLei: number }[], a: { creatorId: string }) =>
  parties.find((p) => p.creatorId === a.creatorId)?.priceLei ?? 0;

/** What the business pays for these allocations: each amount + its commission. Must be ≤ the budget to send. */
export function campaignCost(allocations: { amountLei: number }[], plan: Plan): number {
  return allocations.reduce((total, a) => total + a.amountLei + commissionFor(a.amountLei, plan), 0);
}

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
export type Campaign = z.infer<typeof Campaign>;
export type Allocation = z.infer<typeof Allocation>;
