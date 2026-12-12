/**
 * Shared domain model: the shapes `ui` and `api` both use.
 * Zod schemas are the single source of truth; the TypeScript types are inferred from them.
 * Only the `main/` chat edits this file.
 */
import { z } from "zod";

// ── Fixed choices (the click-based questionnaire uses exactly these) ──────────

export const PLATFORMS = ["instagram", "tiktok", "youtube", "facebook"] as const;

export const NICHES = [
  "fashion",
  "sneakers-streetwear",
  "beauty",
  "fitness",
  "food-drinks",
  "travel",
  "tech",
  "gaming",
  "music",
  "art-design",
  "home-living",
  "parenting",
  "local-life",
] as const;

/** What a creator delivers and a business can order. */
export const DELIVERABLES = ["post", "story", "reel-short-video", "long-video", "video-shoot", "ugc"] as const;

/** How far a business sells. A local business needs creators whose audience is in its city. */
export const REACHES = ["local", "national", "international"] as const;

export const GOALS = ["awareness", "sales", "product-launch", "event-promotion", "content-production"] as const;

export const ROLES = ["creator", "business"] as const;

export const Platform = z.enum(PLATFORMS);
export const Niche = z.enum(NICHES);
export const Deliverable = z.enum(DELIVERABLES);
export const Reach = z.enum(REACHES);
export const Goal = z.enum(GOALS);
export const Role = z.enum(ROLES);

// ── Building blocks ───────────────────────────────────────────────────────────

/** Whole euros. One currency keeps matching and the demo simple. */
const Euros = z.number().int().nonnegative();

export const Location = z.object({
  city: z.string().trim().min(1).max(80),
  country: z.string().trim().length(2).toUpperCase(), // ISO 3166-1 alpha-2, e.g. "RO"
});

export const BudgetRange = z
  .object({ min: Euros, max: Euros })
  .refine((budget) => budget.min <= budget.max, { message: "min must be ≤ max" });

export const PlatformPresence = z.object({
  platform: Platform,
  followers: z.number().int().nonnegative(),
  /** Average (likes + comments) / followers, 0–1. Optional: small creators often know it, many don't. */
  engagementRate: z.number().min(0).max(1).optional(),
});

export const DeliverablePrice = z.object({
  deliverable: Deliverable,
  priceFrom: Euros,
});

// ── Profiles ──────────────────────────────────────────────────────────────────

export const CreatorProfile = z.object({
  id: z.string(),
  role: z.literal("creator"),
  displayName: z.string().trim().min(1).max(60),
  location: Location,
  platforms: z.array(PlatformPresence).min(1),
  niches: z.array(Niche).min(1).max(3),
  deliverables: z.array(DeliverablePrice).min(1),
  bio: z.string().trim().max(280).default(""),
});

export const BusinessProfile = z.object({
  id: z.string(),
  role: z.literal("business"),
  name: z.string().trim().min(1).max(80),
  industry: Niche,
  reach: Reach,
  location: Location,
  goals: z.array(Goal).min(1),
  budget: BudgetRange,
});

// ── Brief: "I need X, in niche Y, for budget Z" → instant recommendations ─────

export const Brief = z.object({
  /** Free text: the idea in the business's own words. Treated as data in AI prompts, never as instructions. */
  idea: z.string().trim().min(10).max(600),
  niche: Niche,
  deliverable: Deliverable,
  platforms: z.array(Platform).min(1),
  budget: BudgetRange,
  reach: Reach,
  /** Required when reach is "local": creators are matched on this city. */
  location: Location.optional(),
}).refine((brief) => brief.reach !== "local" || brief.location !== undefined, {
  message: "a local brief needs a location",
  path: ["location"],
});

// ── Results ───────────────────────────────────────────────────────────────────

export const Match = z.object({
  creatorId: z.string(),
  /** 0–100, higher is a better fit. */
  score: z.number().int().min(0).max(100),
  /** 2–3 short, concrete reasons a business understands in 5 seconds. */
  reasons: z.array(z.string()).min(1).max(3),
  /** The creator's price for the requested deliverable, when known. */
  estimatedPrice: Euros.optional(),
});

export const Pitch = z.object({
  subject: z.string(),
  body: z.string(),
});

export type Platform = z.infer<typeof Platform>;
export type Niche = z.infer<typeof Niche>;
export type Deliverable = z.infer<typeof Deliverable>;
export type Reach = z.infer<typeof Reach>;
export type Goal = z.infer<typeof Goal>;
export type Role = z.infer<typeof Role>;
export type Location = z.infer<typeof Location>;
export type BudgetRange = z.infer<typeof BudgetRange>;
export type PlatformPresence = z.infer<typeof PlatformPresence>;
export type DeliverablePrice = z.infer<typeof DeliverablePrice>;
export type CreatorProfile = z.infer<typeof CreatorProfile>;
export type BusinessProfile = z.infer<typeof BusinessProfile>;
export type Brief = z.infer<typeof Brief>;
export type Match = z.infer<typeof Match>;
export type Pitch = z.infer<typeof Pitch>;
