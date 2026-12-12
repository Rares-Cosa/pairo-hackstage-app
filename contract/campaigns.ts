/**
 * M1 — "Ce campanii puteți face cu acest creator": 3 campaign ideas per match card.
 * Rules pick 5 candidate types (instant, no AI); Claude picks 3 and writes concept + why.
 * KPI estimates come from a formula, never from the AI, and stay null until the reach rates are sourced (docs/MARKET.md).
 * Only the `main/` chat edits this file. Design: docs/MODULES.md → M1.
 */
import { z } from "zod";
import { Deliverable, Lei, Platform } from "./domain";

export const CREATOR_CAMPAIGN_TYPES = [
  "unboxing-review",
  "behind-the-scenes",
  "tutorial",
  "giveaway",
  "in-store-event",
  "three-episode-series",
  "ugc-for-ads",
  "tiktok-trend",
  "testimonial-day-with",
  "local-collab-discount-code",
] as const;

export const VIDEOGRAPHER_CAMPAIGN_TYPES = [
  "product-shoot",
  "brand-film",
  "ad-clip-pack",
  "event-filming",
  "monthly-content",
] as const;

export const CAMPAIGN_TYPES = [...CREATOR_CAMPAIGN_TYPES, ...VIDEOGRAPHER_CAMPAIGN_TYPES] as const;
export const CampaignType = z.enum(CAMPAIGN_TYPES);

export const CampaignIdea = z.object({
  type: CampaignType,
  /** One sentence. Written by AI from the profile data only; no invented facts. */
  concept: z.string().trim().min(1).max(200),
  format: Deliverable,
  platform: Platform,
  /** Why it fits this creator (niche, audience, style). */
  why: z.string().trim().min(1).max(200),
  /** followers × reach rate of the format. Null until the rates are sourced — the UI then hides the KPI row. */
  estimatedViews: z.number().int().nonnegative().nullable(),
  estimatedEngagements: z.number().int().nonnegative().nullable(),
  /** Lei per 1,000 views. */
  estimatedCpm: z.number().nonnegative().nullable(),
  /** From the creator's own prices. */
  priceLei: Lei,
});

export type CampaignType = z.infer<typeof CampaignType>;
export type CampaignIdea = z.infer<typeof CampaignIdea>;
