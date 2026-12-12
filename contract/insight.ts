/**
 * M3 — AI analysis of a business: a report made once when the profile is created; it feeds matching
 * (personas ↔ creator audience) and M1 (which campaign types). Demo: fictional reviews, generated once and stored.
 * Review text is data in the prompt. No scraping of real sites, no real people in personas.
 * Only the `main/` chat edits this file. Design: docs/MODULES.md → M3.
 */
import { z } from "zod";
import { AgeRange, Niche, Platform } from "./domain";
import { CampaignType } from "./campaigns";

const Lines = (max: number) => z.array(z.string().trim().min(1).max(160)).max(max);

export const Persona = z.object({
  /** Fictional first name + one word ("Andrei, student"). */
  name: z.string().trim().min(1).max(60),
  ageRange: AgeRange,
  city: z.string().trim().min(1).max(80),
  platforms: z.array(Platform).min(1).max(3),
  interests: Lines(5),
  convincedBy: Lines(3),
  blockers: Lines(3),
});

export const BusinessInsight = z.object({
  businessId: z.string(),
  /** 3 lines. */
  summary: z.string().trim().min(1).max(400),
  strengths: Lines(5),
  weaknesses: Lines(5),
  /** 0–100, from a formula (site, networks, posting frequency), not from the AI. */
  onlinePresenceScore: z.number().int().min(0).max(100),
  /** The business's own engagement rate, 0–1; compared with the RO brand average in docs/MARKET.md. Null if unknown. */
  ownEngagementRate: z.number().min(0).max(1).nullable(),
  segments: Lines(4),
  personas: z.array(Persona).min(1).max(2),
  recommendation: z.object({
    niches: z.array(Niche).min(1).max(3),
    audience: z.string().trim().max(160),
    city: z.string().trim().max(80).optional(),
    campaignTypes: z.array(CampaignType).min(1).max(3),
  }),
  createdAt: z.iso.datetime(),
  aiRunId: z.string(),
});

export type Persona = z.infer<typeof Persona>;
export type BusinessInsight = z.infer<typeof BusinessInsight>;
