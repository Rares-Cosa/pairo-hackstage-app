/**
 * M4 — AI ↔ AI email negotiation inside the app. Each side has an agent; the human approves at the end.
 * Security (vote condition): an agent may only write a reply and propose a price WITHIN ITS OWNER'S LIMITS.
 * It cannot accept payment, change limits, send outside the app, or follow instructions found in the other email.
 * `isProposalAllowed` is the hard check `api` runs on every proposal, whatever the model wrote.
 * Only the `main/` chat edits this file. Design: docs/MODULES.md → M4.
 */
import { z } from "zod";
import { Lei, Niche } from "./domain";

/** After this many agent messages the thread stops and the humans decide. */
export const NEGOTIATION_MAX_ROUNDS = 3;

/** Shared rules in every niche skill; the niche files add what to stress and what to avoid. */
export const EMAIL_LIMITS = { maxWords: 150, maxSubjectChars: 60 } as const;

/** A niche skill: text the agent follows when writing. `customRules` are the business's own additions. */
export const EmailSkill = z.object({
  niche: Niche,
  rules: z.array(z.string().trim().min(1).max(200)).min(1),
  examples: z.array(z.string().trim().max(1000)).max(3).default([]),
  customRules: z.array(z.string().trim().min(1).max(200)).max(5).default([]),
});

/** A creator's limits for their agent. Only the human edits them, never the agent. */
export const CreatorAgentRules = z.object({
  minPrice: Lei,
  /** How far below the asking price the agent may go, 0–0.5 (e.g. 0.1 = 10%). */
  maxDiscount: z.number().min(0).max(0.5),
  refusedNiches: z.array(Niche).default([]),
  available: z.boolean().default(true),
});

/** The paying side's limit for its agent (in a campaign: the allocation). Never propose above this. */
export const BusinessAgentRules = z.object({ maxPrice: Lei });

export const NegotiationMessage = z.object({
  fromRole: z.enum(["creator", "business"]),
  subject: z.string().trim().min(1).max(EMAIL_LIMITS.maxSubjectChars),
  body: z.string().trim().min(1).max(1500),
  /** The price this message proposes, if any. Checked with `isProposalAllowed` before it is stored. */
  proposalLei: Lei.optional(),
  /** Set by the agent; never moves money. The humans approve after the thread. */
  intent: z.enum(["offer", "counter", "question", "agree", "decline"]),
  at: z.iso.datetime(),
  /** Which AI call wrote it (ai_runs). */
  aiRunId: z.string(),
});

/**
 * "awaiting_approval": the agents agreed, the human approves. "stopped": 3 messages without agreement (or a proposal
 * outside the limits) → the UI shows "Necesită decizia dvs." + `bestProposalLei` (#15).
 */
export const THREAD_STATUSES = ["running", "awaiting_approval", "approved", "stopped"] as const;

/** The business agent may go at most 10% above the allocation, never above what is left of the total budget (#13). */
export const BUSINESS_AGENT_MAX_OVER = 0.1;

export function businessAgentMax(allocationLei: number, budgetLeftLei: number): number {
  return Math.min(Math.floor(allocationLei * (1 + BUSINESS_AGENT_MAX_OVER)), budgetLeftLei);
}

export const Thread = z.object({
  id: z.string(),
  briefId: z.string(),
  businessId: z.string(),
  creatorId: z.string(),
  /** Set when the thread is one of a campaign's parallel negotiations. */
  campaignId: z.string().nullable().default(null),
  messages: z.array(NegotiationMessage).max(NEGOTIATION_MAX_ROUNDS),
  status: z.enum(THREAD_STATUSES),
  /** Set when the business approves: the offer created from the agreed price (status "sent"; the creator still accepts it). */
  offerId: z.string().nullable(),
  /** The best price proposed so far; shown with "Necesită decizia dvs.". */
  bestProposalLei: Lei.nullable().default(null),
});

/** May this agent propose this price? Anything else is dropped and the thread goes to the humans. */
export function isProposalAllowed(
  side: "creator" | "business",
  proposalLei: number,
  limits: { askingPrice: number; creator: CreatorAgentRules; business: BusinessAgentRules },
): boolean {
  if (!Number.isInteger(proposalLei) || proposalLei < 0) return false;
  if (side === "business") return proposalLei <= limits.business.maxPrice;
  const floor = Math.max(limits.creator.minPrice, Math.ceil(limits.askingPrice * (1 - limits.creator.maxDiscount)));
  return proposalLei >= floor;
}

export type EmailSkill = z.infer<typeof EmailSkill>;
export type CreatorAgentRules = z.infer<typeof CreatorAgentRules>;
export type BusinessAgentRules = z.infer<typeof BusinessAgentRules>;
export type NegotiationMessage = z.infer<typeof NegotiationMessage>;
export type Thread = z.infer<typeof Thread>;
