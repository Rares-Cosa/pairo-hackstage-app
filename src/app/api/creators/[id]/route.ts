import { getDb } from "@/api/db";
import { route, type Params } from "@/api/http";
import { creatorPublic } from "@/api/profiles/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/creators/[id] → CreatorPublic (profile + rating). */
export const GET = route(async (_request: Request, { params }: Params<"id">) => {
  const { id } = await params;
  return Response.json(creatorPublic(getDb(), id));
});
