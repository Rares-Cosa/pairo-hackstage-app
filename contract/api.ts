/**
 * Shared API contract: request/response shapes for every route under /api.
 * Only the `main/` chat edits this file. `ui` and `api` import from it, never redefine it.
 */
import { z } from "zod";
import { Brief, BusinessProfile, CreatorProfile, Match, Pitch } from "./domain";

/** GET /api/health */
export type HealthResponse = {
  ok: true;
  migrations: number;
};

/** Every error response: `{ error: { code, message } }` with a non-2xx status. */
export const ApiError = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

/** POST /api/profiles — save the questionnaire answers. The server assigns the id. */
export const CreateProfileRequest = z.discriminatedUnion("role", [
  CreatorProfile.omit({ id: true }),
  BusinessProfile.omit({ id: true }),
]);
export const CreateProfileResponse = z.object({ id: z.string() });

/** POST /api/matches — instant recommendations for a brief, best first. */
export const MatchRequest = z.object({ brief: Brief, limit: z.number().int().min(1).max(20).default(5) });
export const MatchResponse = z.object({ matches: z.array(Match) });

/** POST /api/pitch — draft a partnership pitch for one match. */
export const PitchRequest = z.object({ brief: Brief, creatorId: z.string() });
export const PitchResponse = z.object({ pitch: Pitch });

export type ApiError = z.infer<typeof ApiError>;
export type CreateProfileRequest = z.infer<typeof CreateProfileRequest>;
export type CreateProfileResponse = z.infer<typeof CreateProfileResponse>;
export type MatchRequest = z.input<typeof MatchRequest>;
export type MatchResponse = z.infer<typeof MatchResponse>;
export type PitchRequest = z.infer<typeof PitchRequest>;
export type PitchResponse = z.infer<typeof PitchResponse>;
