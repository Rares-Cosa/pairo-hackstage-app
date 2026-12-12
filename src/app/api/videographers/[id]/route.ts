import { getDb } from "@/api/db";
import { notFound } from "@/api/errors";
import { route, type Params } from "@/api/http";
import { getVideographer } from "@/api/profiles/videographers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/videographers/[id] → VideographerProfile. */
export const GET = route(async (_request: Request, { params }: Params<"id">) => {
  const { id } = await params;
  const profile = getVideographer(getDb(), id);
  if (!profile) throw notFound("videograful");
  return Response.json(profile);
});
