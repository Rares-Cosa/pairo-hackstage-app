import { ParseBriefRequest } from "@contract/api";
import { requireUser } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route } from "@/api/http";
import { parseBrief } from "@/api/briefs/parse";

export const runtime = "nodejs";

/** POST /api/briefs/parse — free text → AI-extracted draft + missing fields (rule-based offline). */
export const POST = route(async (request: Request) => {
  const db = getDb();
  requireUser(db, request);
  const { text } = await readJson(request, ParseBriefRequest);
  return Response.json(await parseBrief(db, text));
});
