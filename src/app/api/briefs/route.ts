import { BriefList, BriefListQuery, CreateBriefRequest } from "@contract/api";
import { requireProfile, requireUser } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, readQuery, route } from "@/api/http";
import { listBriefs } from "@/api/briefs/repo";
import { createBrief } from "@/api/briefs/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/briefs → Brief (business or event). */
export const POST = route(async (request: Request) => {
  const db = getDb();
  const me = requireProfile(db, request, ["business", "event"]);
  const input = await readJson(request, CreateBriefRequest);
  return Response.json(createBrief(db, me.profileId, input), { status: 201 });
});

/** GET /api/briefs?scope=mine|open → BriefList. */
export const GET = route((request: Request) => {
  const db = getDb();
  const me = requireUser(db, request);
  const { scope } = readQuery(request, BriefListQuery);
  return Response.json(BriefList.parse({ briefs: listBriefs(db, scope, me.profileId) }));
});
