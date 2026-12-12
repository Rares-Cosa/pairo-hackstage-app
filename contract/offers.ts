/**
 * Offers and the simulated payment: one state machine shared by `ui` (which buttons to show)
 * and `api` (which transitions to accept). No real money, no card data — ever.
 * Only the `main/` chat edits this file.
 */
import { z } from "zod";
import { Deliverable, Lei, type Role } from "./domain";

/** Scoupl's commission per collaboration, shown on every offer. */
export const COMMISSION_RATE = 0.1;

/** Monthly subscription for businesses, in lei. Shown in the pitch and on the landing page. */
export const BUSINESS_SUBSCRIPTION_LEI = 149;

export const OFFER_STATUSES = [
  "sent", // business sent it
  "accepted", // creator accepted
  "declined", // creator declined (final)
  "withdrawn", // business withdrew before paying (final)
  "paid_held", // business paid (simulated); money held by Scoupl
  "delivered", // creator delivered the content
  "released", // money released to the creator, minus commission (final)
] as const;

export const OfferStatus = z.enum(OFFER_STATUSES);
export type OfferStatus = z.infer<typeof OfferStatus>;

/** Who may move an offer from one status to the next. Anything not listed is rejected. */
export const OFFER_TRANSITIONS: Record<OfferStatus, Partial<Record<OfferStatus, Role>>> = {
  sent: { accepted: "creator", declined: "creator", withdrawn: "business" },
  accepted: { paid_held: "business", withdrawn: "business" },
  declined: {},
  withdrawn: {},
  paid_held: { delivered: "creator" },
  delivered: { released: "business" },
  released: {},
};

/** The statuses `role` may move an offer to from `status` (what buttons the UI shows). */
export function nextStatuses(status: OfferStatus, role: Role): OfferStatus[] {
  return (Object.entries(OFFER_TRANSITIONS[status]) as [OfferStatus, Role][])
    .filter(([, allowedRole]) => allowedRole === role)
    .map(([next]) => next);
}

export function canTransition(from: OfferStatus, to: OfferStatus, role: Role): boolean {
  return OFFER_TRANSITIONS[from][to] === role;
}

/** Commission in whole lei, rounded to the nearest leu. */
export function commissionFor(amount: number): number {
  return Math.round(amount * COMMISSION_RATE);
}

export const OfferInput = z.object({
  creatorId: z.string(),
  briefId: z.string().optional(),
  deliverable: Deliverable,
  amount: Lei.min(1),
  message: z.string().trim().max(1000).default(""),
});

export const Offer = OfferInput.extend({
  id: z.string(),
  businessId: z.string(),
  commission: Lei,
  /** amount − commission */
  creatorPayout: Lei,
  status: OfferStatus,
  /** Every status the offer went through, oldest first, with its time. */
  history: z.array(z.object({ status: OfferStatus, at: z.iso.datetime() })).min(1),
});

export type OfferInput = z.input<typeof OfferInput>;
export type Offer = z.infer<typeof Offer>;
