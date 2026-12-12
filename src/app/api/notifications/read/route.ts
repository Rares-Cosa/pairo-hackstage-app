import { MarkReadRequest } from "@contract/api";
import { requireUser } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route } from "@/api/http";
import { markRead } from "@/api/notifications";

export const runtime = "nodejs";

/** POST /api/notifications/read — marks the given notifications read → 204. */
export const POST = route(async (request: Request) => {
  const db = getDb();
  const me = requireUser(db, request);
  const { ids } = await readJson(request, MarkReadRequest);
  markRead(db, me.userId, ids);
  return new Response(null, { status: 204 });
});
