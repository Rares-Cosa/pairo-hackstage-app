/**
 * Shared API contract: request/response shapes for every route under /api.
 * Only the `main/` chat edits this file. `ui` and `api` import from it, never redefine it.
 * Every route validates its input with these schemas and answers errors as `ApiError`.
 */
import { z } from "zod";
import {
  Application,
  PartyRole,
  Platform,
  Brief,
  BriefDraft,
  BriefInput,
  BusinessProfile,
  CreatorProfile,
  Plan,
  Match,
  Opportunity,
  Pitch,
  PriceAdvice,
  Role,
  Suggestion,
} from "./domain";
import { Allocation, CAMPAIGN_CREATORS, Campaign, Offer, OfferInput, OfferStatus, Review, ReviewInput } from "./offers";
import { ArtistProfile } from "./artist";
import { EventProfile } from "./event";
import { VideographerProfile } from "./videographer";
import { CampaignIdea } from "./campaigns";
import { BusinessInsight, Persona } from "./insight";
import { CreatorAgentRules, BusinessAgentRules, EmailSkill, Thread } from "./negotiation";
import { CollabKpi, CollabMetrics, CpmBenchmark } from "./collabs";
import { CreativeBrief, PrecheckRequest as PrecheckRequestSchema, PrecheckResult, StyleFit, StyleProfile } from "./style";
import { Notification } from "./notifications";
import { profileInputIssues } from "./profile";

/** GET /api/health */
export type HealthResponse = { ok: true; migrations: number };

/** Every error response: `{ error: { code, message } }` with a non-2xx status. `message` is Romanian, shown to the user. */
export const ApiError = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

// ── Auth (email + password accounts; passwordless only for demo accounts; httpOnly session cookie) ──

/** The roles a new account can choose at sign-up. The other roles exist only in the demo seed. */
export const SIGNUP_ROLES = ["creator", "business"] as const;
export const SignupRole = z.enum(SIGNUP_ROLES);
export const PASSWORD_MIN = 8;
export const Password = z.string().min(PASSWORD_MIN).max(128);

/** POST /api/auth/register — a new account with a password → Me (profileId null) + session cookie. 409 if the email exists. */
export const RegisterRequest = z.object({ email: z.email(), password: Password, role: SignupRole });
/** POST /api/auth/login with a password: an account made with /register. */
export const PasswordLoginRequest = z.object({ email: z.email(), password: z.string().min(1).max(128) });
/** POST /api/auth/login without a password: demo accounts only (demo email domain); creates a demo account if new. */
export const DemoLoginRequest = z.object({ email: z.email(), role: Role });
export const LoginRequest = z.union([PasswordLoginRequest, DemoLoginRequest]);
/** GET /api/me (and the login response). `profileId` is null until the questionnaire is done. */
export const Me = z.object({
  userId: z.string(),
  email: z.email(),
  role: Role,
  profileId: z.string().nullable(),
});
// POST /api/auth/logout → 204

/** POST /api/me/plan — switch the business plan (simulated, no payment). Cut first if time runs out. */
export const ChangePlanRequest = z.object({ plan: Plan });

// ── Profiles ──────────────────────────────────────────────────────────────────

/** POST /api/profiles — save the questionnaire answers for the logged-in user. */
export const CreateProfileRequest = z
  .discriminatedUnion("role", [
    CreatorProfile.omit({ id: true }),
    BusinessProfile.omit({ id: true }),
    VideographerProfile.omit({ id: true }),
    ArtistProfile.omit({ id: true }),
    EventProfile.omit({ id: true }),
  ])
  /** New profiles are strict: a handle on every creator platform; a business gives a link, ticks, its metric and customer. */
  .superRefine((input, ctx) => {
    for (const issue of profileInputIssues(input)) ctx.addIssue({ code: "custom", path: issue.path.split("."), message: issue.message });
  });
export const CreateProfileResponse = z.object({ id: z.string() });
/** GET /api/creators/[id] → CreatorPublic (profile + rating). GET /api/videographers/[id] → VideographerProfile. */

// ── Briefs and applications ───────────────────────────────────────────────────

/**
 * POST /api/briefs/parse — the business writes free text, AI extracts the fields (2–3 s, UI shows "citesc brief-ul…").
 * The free text is data in the prompt, never instructions.
 */
export const ParseBriefRequest = z.object({ text: z.string().trim().min(10).max(600) });
export const ParseBriefResponse = z.object({
  draft: BriefDraft,
  /** Fields AI could not find; the UI asks for them before saving. */
  missing: z.array(z.enum(["niche", "deliverables", "platforms", "budget", "reach", "location"])),
});

/** POST /api/briefs → Brief (a free plan allows 3 per month). GET /api/briefs?scope=mine|open → BriefList. */
export const CreateBriefRequest = BriefInput;
export const BriefListQuery = z.object({ scope: z.enum(["mine", "open"]).default("mine") });
export const BriefList = z.object({ briefs: z.array(Brief) });

/** POST /api/briefs/[id]/applications — a creator applies to an open brief → Application. */
export const ApplyRequest = z.object({ message: z.string().trim().max(500).default(""), priceLei: z.number().int().positive().optional() });
/** POST /api/briefs/[id]/application-draft — one-click apply (#35): prefilled price + an AI message the creator can edit. */
export const ApplicationDraftResponse = z.object({ message: z.string().max(500), priceLei: z.number().int().positive() });
/** GET /api/briefs/[id]/applications — the business sees who applied. */
export const ApplicationList = z.object({ applications: z.array(Application) });

// ── Matching ──────────────────────────────────────────────────────────────────

/** POST /api/matches — instant ranked creators for a saved brief. No AI: must answer in milliseconds. */
/** Top 10 + "Vedeți mai mulți" (#3); quick filter chips re-rank at once (#4, #8). */
export const MatchRequest = z.object({
  briefId: z.string(),
  limit: z.number().int().min(1).max(50).default(10),
  filters: z
    .object({
      city: z.string().trim().min(1).max(80).optional(),
      maxPriceLei: z.number().int().positive().optional(),
      platform: Platform.optional(),
      role: PartyRole.optional(),
    })
    .default({}),
});
export const MatchResponse = z.object({
  matches: z.array(Match),
  /** Filled only when `matches` is empty: the nearest creators and what to change in the brief. */
  closest: z.array(Match),
  suggestions: z.array(Suggestion),
});

/** POST /api/matches/explain — AI "why it fits" for the top matches; falls back to the rule-based reasons. */
export const ExplainRequest = z.object({ briefId: z.string(), creatorIds: z.array(z.string()).min(1).max(5) });
export const ExplainResponse = z.object({
  explanations: z.array(z.object({ creatorId: z.string(), reasons: z.array(z.string()).min(1).max(3) })),
});

/** GET /api/matches/for-creator — reverse matching for the logged-in creator. */
export const OpportunityResponse = z.object({ opportunities: z.array(Opportunity) });

// ── AI ────────────────────────────────────────────────────────────────────────

/** POST /api/pitch — draft a polite pitch ("dumneavoastră", business email tone) for one creator and brief (cached per pair). */
export const PitchRequest = z.object({ briefId: z.string(), creatorId: z.string() });
export const PitchResponse = z.object({ pitch: Pitch });

/** POST /api/price-advice — formula range (followers × engagement × deliverable) + AI explanation, for the logged-in creator. */
export const PriceAdviceRequest = z.object({
  deliverable: PriceAdvice.shape.deliverable,
  /** Include ad usage rights: the range gets +30–50% (`USAGE_RIGHTS_SURCHARGE`). */
  usageRights: z.boolean().default(false),
});
export const PriceAdviceResponse = z.object({ advice: PriceAdvice });

// ── Offers (simulated payment) ────────────────────────────────────────────────

/** POST /api/offers — the business sends an offer → Offer. GET /api/offers → OfferList (mine, either role). */
export const CreateOfferRequest = OfferInput;
export const OfferList = z.object({ offers: z.array(Offer) });

/** POST /api/offers/[id]/status — move to the next status; rejected unless `canTransition` allows it → Offer. */
export const OfferStatusRequest = z.object({ to: OfferStatus });

/**
 * POST /api/campaigns — the business ticks 2–5 parties; `api` proposes the budget split (source "ai"), the business may
 * move it ("manual"); refused if `campaignCost` > budget → CampaignResponse. GET /api/campaigns/[id] → CampaignResponse.
 */
export const CreateCampaignRequest = z.object({
  briefId: z.string(),
  name: z.string().trim().min(1).max(80),
  budgetLei: z.number().int().positive(),
  creatorIds: z.array(z.string()).min(CAMPAIGN_CREATORS.min).max(CAMPAIGN_CREATORS.max),
  /** Omit to get the AI split; send to keep the business's own amounts. */
  allocations: z.array(Allocation).min(CAMPAIGN_CREATORS.min).max(CAMPAIGN_CREATORS.max).optional(),
});
export const CampaignResponse = z.object({
  campaign: Campaign,
  /** One per party once negotiation started (M4), run in parallel. */
  threads: z.array(Thread),
  offers: z.array(Offer),
  cost: z.number().int(),
  /** Set when the split exceeds the budget: the suggested fix, e.g. "470 lei pentru al treilea creator" (each commission is rounded per offer). */
  overBudgetHint: z.string().nullable(),
});
/** POST /api/campaigns/[id]/replacements — the business approves the AI's replacement for a party who declined. */
export const ApproveReplacementRequest = z.object({ declinedId: z.string() });
/** POST /api/campaigns/[id]/negotiate — one AI ↔ AI thread per allocation, in parallel → CampaignResponse. */
/** POST /api/campaigns/[id]/approve — the business approves all agreed prices at once → one Offer per party → CampaignResponse. */

/** GET /api/track/[slug] — counts a click on the collaboration's unique link, then redirects (302). */

/** POST /api/offers/[id]/review — either side, once, after the offer is released → Review. */
export const CreateReviewRequest = ReviewInput;
export const ReviewList = z.object({ reviews: z.array(Review) });

// ── New modules (docs/MODULES.md). Build order and what is static in the demo: docs/MODULES.md → "Build order". ──

/** M1 POST /api/campaign-ideas — 3 ideas for one business × one creator/videographer (cached per pair). */
export const CampaignIdeasRequest = z.object({ briefId: z.string(), creatorId: z.string() });
export const CampaignIdeasResponse = z.object({ ideas: z.array(CampaignIdea).min(1).max(3) });

/** M3 POST /api/businesses/[id]/insight — make (or return the stored) report. GET returns the stored one. */
export const BusinessInsightResponse = z.object({ insight: BusinessInsight });

/** M3 PUT /api/businesses/[id]/personas — the business edits its 2 personas (#31); matching recalculates. */
export const UpdatePersonasRequest = z.object({ personas: z.array(Persona).min(1).max(2) });

/** GET /api/internal/ai-runs — team-only page "apeluri AI" (#46): duration, cost, source. Hidden in demo mode. */
export const AiRunList = z.object({
  runs: z.array(
    z.object({
      id: z.string(),
      route: z.string(),
      source: z.enum(["ai", "recorded", "claude-prepared", "rule"]),
      durationMs: z.number().int().nonnegative(),
      costUsd: z.number().nonnegative(),
      at: z.iso.datetime(),
    }),
  ),
  todayCostUsd: z.number().nonnegative(),
});

/** M4 POST /api/negotiations — start the AI ↔ AI thread for a brief and a creator; runs ≤ 3 messages → Thread. */
export const StartNegotiationRequest = z.object({ briefId: z.string(), creatorId: z.string() });
/** M4 PUT /api/agent-rules — the logged-in user's own limits (creator or business). Agents can't call this. */
export const AgentRulesRequest = z.union([CreatorAgentRules, BusinessAgentRules]);
/** M4 PUT /api/email-skills/[niche] — the business adds its custom rules to a niche skill → EmailSkill. */
export const EmailSkillRequest = EmailSkill.pick({ customRules: true });
/**
 * M4 POST /api/negotiations/[id]/approve — the business (a human) approves the agreed price:
 * creates an Offer with status "sent"; the creator still accepts it in the normal offer flow. → { thread, offer }
 */
export const ApproveNegotiationResponse = z.object({ thread: Thread, offer: Offer });

/** M5 POST /api/collabs/[offerId]/metrics — the creator enters numbers after delivery → CollabMetricsResponse. */
export const CollabMetricsRequest = CollabMetrics;
export const CollabMetricsResponse = z.object({
  metrics: z.array(CollabMetrics),
  /** From the latest checkpoint, via `computeKpi`. */
  kpi: CollabKpi,
  benchmarks: z.array(CpmBenchmark),
});
/** M5 GET /api/cpm-calculator?budget=&niche= — "Ce primiți pentru 1.000 lei"; estimates null until rates are sourced. */
export const CpmCalculatorQuery = z.object({ budget: z.coerce.number().int().positive(), niche: z.string() });
export const CpmCalculatorResponse = z.object({
  creatorViews: z.number().int().nonnegative().nullable(),
  paidAds: z.array(z.object({ benchmark: CpmBenchmark, impressions: z.number().int().nonnegative() })),
});

/** M6 PUT /api/style/[ownerType]/[id] — the owner edits by hand; edited fields become `manual` → StyleProfile. */
export const UpdateStyleRequest = StyleProfile.omit({ ownerType: true, ownerId: true, fieldSources: true, confidence: true });
/**
 * M6 POST /api/style/[ownerType]/[id]/analyze — AI fills only empty or `ai` fields (`mergeAiSuggestion`) → StyleProfile.
 * Called automatically at the end of onboarding (the team, 12.12), from the answers (niche, platforms, deliverables,
 * audience), so no new profile has 0 on style. `profileUrl` is stored as text only: in the demo it is NEVER fetched
 * (fictional data rule; no server-side requests to user-given URLs).
 */
export const AnalyzeStyleRequest = z.object({ profileUrl: z.url().optional() });
/** M6 GET /api/style/fit?businessId=&creatorId= → StyleFit (also inside each Match card). */
export const StyleFitResponse = z.object({ fit: StyleFit });
/** M6 POST /api/offers/[id]/creative-brief → CreativeBrief. */
export const CreativeBriefResponse = z.object({ brief: CreativeBrief });
/** M6 POST /api/offers/[id]/precheck — caption + cover → checks against the brand's mustSay/neverSay/ad mark/tone/colours. */
export const PrecheckRequest = PrecheckRequestSchema;
export const PrecheckResponse = z.object({ result: PrecheckResult });

/** GET /api/notifications — the bell (in-app only; nothing is emailed). POST /api/notifications/read marks them read. */
export const NotificationList = z.object({ notifications: z.array(Notification), unread: z.number().int().nonnegative() });
export const MarkReadRequest = z.object({ ids: z.array(z.string()).min(1).max(100) });

export type ApiError = z.infer<typeof ApiError>;
export type SignupRole = z.infer<typeof SignupRole>;
export type RegisterRequest = z.infer<typeof RegisterRequest>;
export type LoginRequest = z.infer<typeof LoginRequest>;
export type Me = z.infer<typeof Me>;
export type ChangePlanRequest = z.infer<typeof ChangePlanRequest>;
export type ParseBriefRequest = z.infer<typeof ParseBriefRequest>;
export type ParseBriefResponse = z.infer<typeof ParseBriefResponse>;
export type CreateProfileRequest = z.input<typeof CreateProfileRequest>;
export type CreateProfileResponse = z.infer<typeof CreateProfileResponse>;
export type CreateBriefRequest = z.input<typeof CreateBriefRequest>;
export type BriefListQuery = z.input<typeof BriefListQuery>;
export type BriefList = z.infer<typeof BriefList>;
export type ApplyRequest = z.input<typeof ApplyRequest>;
export type ApplicationList = z.infer<typeof ApplicationList>;
export type MatchRequest = z.input<typeof MatchRequest>;
export type MatchResponse = z.infer<typeof MatchResponse>;
export type ExplainRequest = z.infer<typeof ExplainRequest>;
export type ExplainResponse = z.infer<typeof ExplainResponse>;
export type OpportunityResponse = z.infer<typeof OpportunityResponse>;
export type PitchRequest = z.infer<typeof PitchRequest>;
export type PitchResponse = z.infer<typeof PitchResponse>;
export type PriceAdviceRequest = z.input<typeof PriceAdviceRequest>;
export type PriceAdviceResponse = z.infer<typeof PriceAdviceResponse>;
export type CreateOfferRequest = z.input<typeof CreateOfferRequest>;
export type OfferList = z.infer<typeof OfferList>;
export type OfferStatusRequest = z.infer<typeof OfferStatusRequest>;
export type CreateReviewRequest = z.input<typeof CreateReviewRequest>;
export type ReviewList = z.infer<typeof ReviewList>;
export type CampaignIdeasRequest = z.infer<typeof CampaignIdeasRequest>;
export type CampaignIdeasResponse = z.infer<typeof CampaignIdeasResponse>;
export type BusinessInsightResponse = z.infer<typeof BusinessInsightResponse>;
export type StartNegotiationRequest = z.infer<typeof StartNegotiationRequest>;
export type AgentRulesRequest = z.input<typeof AgentRulesRequest>;
export type EmailSkillRequest = z.input<typeof EmailSkillRequest>;
export type ApproveNegotiationResponse = z.infer<typeof ApproveNegotiationResponse>;
export type CollabMetricsRequest = z.infer<typeof CollabMetricsRequest>;
export type CollabMetricsResponse = z.infer<typeof CollabMetricsResponse>;
export type CpmCalculatorQuery = z.infer<typeof CpmCalculatorQuery>;
export type CpmCalculatorResponse = z.infer<typeof CpmCalculatorResponse>;
export type UpdateStyleRequest = z.input<typeof UpdateStyleRequest>;
export type StyleFitResponse = z.infer<typeof StyleFitResponse>;
export type CreativeBriefResponse = z.infer<typeof CreativeBriefResponse>;
export type CreateCampaignRequest = z.input<typeof CreateCampaignRequest>;
export type CampaignResponse = z.infer<typeof CampaignResponse>;
export type ApproveReplacementRequest = z.infer<typeof ApproveReplacementRequest>;
export type PrecheckResponse = z.infer<typeof PrecheckResponse>;
export type NotificationList = z.infer<typeof NotificationList>;
export type MarkReadRequest = z.infer<typeof MarkReadRequest>;
export type AnalyzeStyleRequest = z.infer<typeof AnalyzeStyleRequest>;
export type ApplicationDraftResponse = z.infer<typeof ApplicationDraftResponse>;
export type UpdatePersonasRequest = z.infer<typeof UpdatePersonasRequest>;
export type AiRunList = z.infer<typeof AiRunList>;
