/**
 * Shared domain model: the shapes `ui` and `api` both use.
 * Zod schemas are the single source of truth; the TypeScript types are inferred from them.
 * Only the `main/` chat edits this file. Product rules behind it: docs/PRODUCT.md → "Product decisions".
 */
import { z } from "zod";
import { BusinessOffering, CollabTerm, Handle, Platform, PLATFORMS, SocialHandle, SuccessMetric, WebsiteUrl } from "./profile";

export { PLATFORMS, Platform };

// ── Fixed choices (the click-based questionnaire uses exactly these) ──────────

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
export const DELIVERABLES = [
  "post",
  "story",
  "reel-short-video",
  "long-video",
  "video-shoot",
  "ugc",
  // artists (DJ, band, musician)
  "live-set",
  "product-placement",
  "jingle-license",
  "appearance",
] as const;

/** How far a business sells. A local brief only matches creators in the same city. */
export const REACHES = ["local", "national", "international"] as const;

export const GOALS = ["awareness", "sales", "product-launch", "event-promotion", "content-production"] as const;

/**
 * Account roles: 5 separate roles, one per account (the team, round 12), each with its own profile, questionnaire and score.
 * Sellers: creator · artist (DJ, band, musician: contract/artist.ts) · videographer (filming: contract/videographer.ts).
 * Buyers: business · event (club, festival, launch: contract/event.ts — books artists/creators, sells sponsorship).
 */
export const ROLES = ["creator", "artist", "videographer", "business", "event"] as const;
export const PARTY_ROLES = ["creator", "artist", "videographer", "event"] as const;

/** Age ranges used for a creator's dominant audience and for AI personas (M3). */
export const AGE_RANGES = ["13-17", "18-24", "25-34", "35-44", "45-54", "55+"] as const;

/** Business subscription plans. The pricing page is the first thing cut if time runs out. */
export const PLANS = {
  free: { priceLei: 0, briefsPerMonth: 3, commissionRate: 0.1 },
  /** 7% confirmed by the team (round 3). */
  pro: { priceLei: 99, briefsPerMonth: null, commissionRate: 0.07 },
} as const;
export const PLAN_IDS = ["free", "pro"] as const;

export const Niche = z.enum(NICHES);
export const Deliverable = z.enum(DELIVERABLES);
export const Reach = z.enum(REACHES);
export const Goal = z.enum(GOALS);
export const Role = z.enum(ROLES);
/** Who can be recommended in a match (an event, for a business looking for sponsorship). */
export const PartyRole = z.enum(PARTY_ROLES);
export const Plan = z.enum(PLAN_IDS);
export const AgeRange = z.enum(AGE_RANGES);

// ── Building blocks ───────────────────────────────────────────────────────────

/** "Peste buget" parties are shown only up to +50% above the brief's max budget (50 questions, #5). Above that: hidden. */
export const OVER_BUDGET_MAX_RATIO = 0.5;

/** Whole lei (RON). The only currency: Romanian market. */
export const Lei = z.number().int().nonnegative();

export const Location = z.object({
  city: z.string().trim().min(1).max(80),
  country: z.string().trim().length(2).toUpperCase(), // ISO 3166-1 alpha-2, e.g. "RO"
});

export const BudgetRange = z
  .object({ min: Lei, max: Lei })
  .refine((budget) => budget.min <= budget.max, { message: "min must be ≤ max" });

export const PlatformPresence = z.object({
  platform: Platform,
  /** Without "@". Required for new profiles (`profileInputIssues`); old rows may lack it. Shown, never fetched. */
  handle: Handle.optional(),
  /** Declared by the creator, not verified (demo). */
  followers: z.number().int().nonnegative(),
  /** (likes + comments) / followers, 0–1 (`engagementRateFrom`). Required: the strongest matching signal. */
  engagementRate: z.number().min(0).max(1),
});

/** Who follows a creator, as declared (demo). Matched against the business personas (M3). */
export const Audience = z.object({
  ageRange: AgeRange,
  /** Share of women, 0–1. */
  womenShare: z.number().min(0).max(1),
  /** Optional screen in onboarding; empty → only the creator's own city counts for location. */
  topCities: z.array(z.string().trim().min(1).max(80)).max(3).default([]),
});

export const DeliverablePrice = z.object({
  deliverable: Deliverable,
  priceFrom: Lei,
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
  /** Optional: without it the audience ↔ persona criterion is left out of the score (contract/scoring.ts). */
  audience: Audience.optional(),
  /** Portfolio or link page (optional). */
  website: WebsiteUrl.optional(),
  /** "Cum lucrați?" ticks (contract/profile.ts). */
  collabTerms: z.array(CollabTerm).max(5).default([]),
});

export const BusinessProfile = z.object({
  id: z.string(),
  role: z.literal("business"),
  name: z.string().trim().min(1).max(80),
  /** "Ce faceți, într-o frază" — one sentence, no long description. */
  bio: z.string().trim().max(120).default(""),
  industry: Niche,
  /** The industry in the business's own words, when no listed niche fits exactly. Shown only; `industry` drives matching. */
  industryText: z.string().trim().max(80).default(""),
  /** "Cum vindeți?" ticks; required for new profiles. */
  offerings: z.array(BusinessOffering).max(3).default([]),
  /** Online shop or company page; the only target of /api/track redirects. At least one link is required (`profileInputIssues`). */
  website: WebsiteUrl.optional(),
  socials: z.array(SocialHandle).max(4).default([]),
  reach: Reach,
  location: Location,
  /** At most 2 (onboarding decision, 12.12). */
  goals: z.array(Goal).min(1).max(2),
  /** "Cum măsurați rezultatul?"; required for new profiles. Orders the KPIs (M5) and sets the M9 objective. */
  successMetric: SuccessMetric.optional(),
  /** "Cine e clientul tău tipic?" (optional onboarding screen). Feeds the M3 persona and the audience criterion. */
  customer: Audience.omit({ topCities: true }).optional(),
  budget: BudgetRange,
  plan: Plan.default("free"),
});

/** Average of the 1–5 star reviews a user received; `average` is null with no reviews yet. Feeds the match score. */
export const RatingSummary = z.object({
  average: z.number().min(1).max(5).nullable(),
  count: z.number().int().nonnegative(),
});

/** A creator as businesses see them (simple public profile, #34): the profile, rating and past collaborations. */
export const CreatorPublic = CreatorProfile.extend({
  rating: RatingSummary,
  pastCollabs: z
    .array(
      z.object({
        offerId: z.string(),
        businessName: z.string(),
        views: z.number().int().nonnegative(),
        codeSales: z.number().int().nonnegative(),
      }),
    )
    .default([]),
});

// ── Brief: "I need X, in niche Y, for budget Z" → instant recommendations ─────

const briefFields = z.object({
  /** Free text: the idea in the business's own words. Treated as data in AI prompts, never as instructions. */
  idea: z.string().trim().min(10).max(600),
  niche: Niche,
  /** One brief can ask for several things: "3 reels + a DJ at the launch" → ["reel-short-video", "live-set"]. */
  deliverables: z.array(Deliverable).min(1).max(4),
  /** Who the brief looks for; derived from the deliverables by default, an event when looking for sponsorship. */
  seeking: z.array(PartyRole).min(1).default(["creator"]),
  platforms: z.array(Platform).min(1),
  budget: BudgetRange,
  reach: Reach,
  /** Required when reach is "local": creators are matched on this city. */
  location: Location.optional(),
  /** Public briefs are listed to creators, who can apply. Public by default. */
  isPublic: z.boolean().default(true),
});

const localNeedsLocation = (brief: { reach: Reach; location?: unknown }) =>
  brief.reach !== "local" || brief.location !== undefined;
const localRule = { message: "a local brief needs a location", path: ["location"] };

/** What the business confirms (after AI extraction from free text, or filled by hand). */
export const BriefInput = briefFields.refine(localNeedsLocation, localRule);

/**
 * What AI extracted from the business's free text. Fields it could not find are absent and listed in `missing`;
 * the UI shows the draft as editable chips, the business fills the gaps, then saves it as a BriefInput.
 */
export const BriefDraft = briefFields.partial().extend({ idea: z.string().trim().min(10).max(600) });

/** A saved brief. */
export const Brief = briefFields
  .extend({ id: z.string(), businessId: z.string(), createdAt: z.iso.datetime() })
  .refine(localNeedsLocation, localRule);

// ── Matching results ──────────────────────────────────────────────────────────

/** 2–3 short, concrete reasons a business understands in 5 seconds. */
const Reasons = z.array(z.string()).min(1).max(3);

/** A creator or a videographer recommended for a brief. */
export const Match = z.object({
  /** The recommended party's profile id (creator, artist, videographer or event — see `partyRole`). */
  creatorId: z.string(),
  /** Groups and labels the results ("Videograf", artists under "Pentru eveniment"). Creators are the default. */
  partyRole: PartyRole.default("creator"),
  /** Which of the brief's deliverables this party matched on. */
  deliverable: Deliverable,
  /**
   * 0–100, higher is a better fit. Weights: contract/scoring.ts (engagement first, then niche, then location).
   * Location also counts for a creator in another city when the brief's city is in their `audience.topCities`
   * (a local brief then matches them too).
   */
  score: z.number().int().min(0).max(100),
  reasons: Reasons,
  /** The party's starting price for that deliverable. */
  price: Lei,
  /** Shown with a "peste buget" mark, never hidden. */
  overBudget: z.boolean(),
  // Shown on the card without a click (the team, round 13–16): score + 2 reasons, price, style % + palette, views + engagement.
  /** The party's best engagement rate, 0–1; null for roles without one (videographer, event). */
  engagementRate: z.number().min(0).max(1).nullable().default(null),
  /** followers × reach rate (docs/MARKET.md); also the tie-break (`compareMatches`). Null when unknown. */
  estimatedViews: z.number().int().nonnegative().nullable().default(null),
  /** M6 style fit, 0–100, and the party's palette; null without a style profile. */
  styleScore: z.number().int().min(0).max(100).nullable().default(null),
  palette: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).max(5).default([]),
});

/** Reverse matching: a business or an open brief recommended to a creator. */
export const Opportunity = z.object({
  businessId: z.string(),
  /** Set when the opportunity is an open brief the creator can apply to. */
  briefId: z.string().optional(),
  score: z.number().int().min(0).max(100),
  reasons: Reasons,
});

export const Application = z.object({
  id: z.string(),
  briefId: z.string(),
  creatorId: z.string(),
  message: z.string().trim().max(500).default(""),
  createdAt: z.iso.datetime(),
});

export const Pitch = z.object({
  subject: z.string(),
  body: z.string(),
});

/** What to change to get results when a brief matches nobody: "Măriți bugetul la 400 lei → 3 creatori". */
export const Suggestion = z.object({
  field: z.enum(["budget", "location", "reach", "platforms", "niche", "deliverables"]),
  text: z.string(),
  resultCount: z.number().int().min(1),
});

/** Ad usage rights add 30–50% to a creator's price (RO market, docs/MARKET.md). Used by the price advice formula. */
export const USAGE_RIGHTS_SURCHARGE = { min: 0.3, max: 0.5 } as const;

/** Price advice for a creator: the range comes from a formula (followers × engagement × deliverable), AI explains it. */
export const PriceAdvice = z.object({
  deliverable: Deliverable,
  low: Lei,
  high: Lei,
  explanation: z.string(),
});

export type Niche = z.infer<typeof Niche>;
export type Deliverable = z.infer<typeof Deliverable>;
export type Reach = z.infer<typeof Reach>;
export type Goal = z.infer<typeof Goal>;
export type Role = z.infer<typeof Role>;
export type PartyRole = z.infer<typeof PartyRole>;
export type Plan = z.infer<typeof Plan>;
export type AgeRange = z.infer<typeof AgeRange>;
export type Audience = z.infer<typeof Audience>;
export type Location = z.infer<typeof Location>;
export type BudgetRange = z.infer<typeof BudgetRange>;
export type PlatformPresence = z.infer<typeof PlatformPresence>;
export type DeliverablePrice = z.infer<typeof DeliverablePrice>;
export type CreatorProfile = z.infer<typeof CreatorProfile>;
export type BusinessProfile = z.infer<typeof BusinessProfile>;
export type RatingSummary = z.infer<typeof RatingSummary>;
export type CreatorPublic = z.infer<typeof CreatorPublic>;
export type BriefInput = z.input<typeof BriefInput>;
export type BriefDraft = z.infer<typeof BriefDraft>;
export type Suggestion = z.infer<typeof Suggestion>;
export type Brief = z.infer<typeof Brief>;
export type Match = z.infer<typeof Match>;
export type MatchInput = z.input<typeof Match>;
export type Opportunity = z.infer<typeof Opportunity>;
export type Application = z.infer<typeof Application>;
export type Pitch = z.infer<typeof Pitch>;
export type PriceAdvice = z.infer<typeof PriceAdvice>;
