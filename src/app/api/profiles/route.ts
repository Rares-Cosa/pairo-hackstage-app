import { CreateProfileRequest, CreateProfileResponse } from "@contract/api";
import { requireUser } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route } from "@/api/http";
import { createProfile } from "@/api/profiles/service";

export const runtime = "nodejs";

/** POST /api/profiles — save the questionnaire answers for the logged-in user → { id }. */
export const POST = route(async (request: Request) => {
  const db = getDb();
  const me = requireUser(db, request);
  const input = await readJson(request, CreateProfileRequest);
  return Response.json(CreateProfileResponse.parse(createProfile(db, me, input)), { status: 201 });
});
