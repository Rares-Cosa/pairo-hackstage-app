import { MatchRequest } from "@contract/api";
import { requireUser } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route } from "@/api/http";
import { matchBrief } from "@/api/matching/match";

export const runtime = "nodejs";

/** POST /api/matches — instant ranked parties for a saved brief (rules only, no AI) → MatchResponse. */
export const POST = route(async (request: Request) => {
  const db = getDb();
  requireUser(db, request);
  const { briefId, limit } = await readJson(request, MatchRequest);
  return Response.json(matchBrief(db, briefId, limit));
});
