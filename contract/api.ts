/**
 * Shared API contract: request/response shapes for every route under /api.
 * Only the `main/` chat edits this file. `ui` and `api` import from it, never redefine it.
 * Every route validates its input with these schemas and answers errors as `ApiError`.
 */
import { z } from "zod";
import {
  Application,
  Brief,
  BriefInput,
  BusinessProfile,
  CreatorProfile,
  Match,
  Opportunity,
  Pitch,
  PriceAdvice,
  Role,
} from "./domain";
import { Offer, OfferInput, OfferStatus } from "./offers";

/** GET /api/health */
export type HealthResponse = { ok: true; migrations: number };

/** Every error response: `{ error: { code, message } }` with a non-2xx status. `message` is Romanian, shown to the user. */
export const ApiError = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

// ── Auth (demo: passwordless, email + role, httpOnly session cookie) ──────────

/** POST /api/auth/login — creates the account if the email is new. */
export const LoginRequest = z.object({ email: z.email(), role: Role });
/** GET /api/me (and the login response). `profileId` is null until the questionnaire is done. */
export const Me = z.object({
  userId: z.string(),
  email: z.email(),
  role: Role,
  profileId: z.string().nullable(),
});
// POST /api/auth/logout → 204

// ── Profiles ──────────────────────────────────────────────────────────────────

/** POST /api/profiles — save the questionnaire answers for the logged-in user. */
export const CreateProfileRequest = z.discriminatedUnion("role", [
  CreatorProfile.omit({ id: true }),
  BusinessProfile.omit({ id: true }),
]);
export const CreateProfileResponse = z.object({ id: z.string() });
/** GET /api/creators/[id] → CreatorProfile */

// ── Briefs and applications ───────────────────────────────────────────────────

/** POST /api/briefs → Brief. GET /api/briefs?scope=mine|open → BriefList. */
export const CreateBriefRequest = BriefInput;
export const BriefListQuery = z.object({ scope: z.enum(["mine", "open"]).default("mine") });
export const BriefList = z.object({ briefs: z.array(Brief) });

/** POST /api/briefs/[id]/applications — a creator applies to an open brief → Application. */
export const ApplyRequest = z.object({ message: z.string().trim().max(500).default("") });
/** GET /api/briefs/[id]/applications — the business sees who applied. */
export const ApplicationList = z.object({ applications: z.array(Application) });

// ── Matching ──────────────────────────────────────────────────────────────────

/** POST /api/matches — instant ranked creators for a saved brief. No AI: must answer in milliseconds. */
export const MatchRequest = z.object({ briefId: z.string(), limit: z.number().int().min(1).max(20).default(5) });
export const MatchResponse = z.object({ matches: z.array(Match) });

/** POST /api/matches/explain — AI "why it fits" for the top matches; falls back to the rule-based reasons. */
export const ExplainRequest = z.object({ briefId: z.string(), creatorIds: z.array(z.string()).min(1).max(5) });
export const ExplainResponse = z.object({
  explanations: z.array(z.object({ creatorId: z.string(), reasons: z.array(z.string()).min(1).max(3) })),
});

/** GET /api/matches/for-creator — reverse matching for the logged-in creator. */
export const OpportunityResponse = z.object({ opportunities: z.array(Opportunity) });

// ── AI ────────────────────────────────────────────────────────────────────────

/** POST /api/pitch — draft a pitch for one creator and brief (cached per pair). */
export const PitchRequest = z.object({ briefId: z.string(), creatorId: z.string() });
export const PitchResponse = z.object({ pitch: Pitch });

/** POST /api/price-advice — what the logged-in creator should charge for a deliverable. */
export const PriceAdviceRequest = z.object({ deliverable: PriceAdvice.shape.deliverable });
export const PriceAdviceResponse = z.object({ advice: PriceAdvice });

// ── Offers (simulated payment) ────────────────────────────────────────────────

/** POST /api/offers — the business sends an offer → Offer. GET /api/offers → OfferList (mine, either role). */
export const CreateOfferRequest = OfferInput;
export const OfferList = z.object({ offers: z.array(Offer) });

/** POST /api/offers/[id]/status — move to the next status; rejected unless `canTransition` allows it → Offer. */
export const OfferStatusRequest = z.object({ to: OfferStatus });

export type ApiError = z.infer<typeof ApiError>;
export type LoginRequest = z.infer<typeof LoginRequest>;
export type Me = z.infer<typeof Me>;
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
export type PriceAdviceRequest = z.infer<typeof PriceAdviceRequest>;
export type PriceAdviceResponse = z.infer<typeof PriceAdviceResponse>;
export type CreateOfferRequest = z.input<typeof CreateOfferRequest>;
export type OfferList = z.infer<typeof OfferList>;
export type OfferStatusRequest = z.infer<typeof OfferStatusRequest>;
