import { getDb } from "@/api/db";
import { notFound } from "@/api/errors";
import { route, type Params } from "@/api/http";
import { getBusiness } from "@/api/profiles/businesses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/businesses/[id] → BusinessProfile (asked by `ui`; not yet in contract/api.ts). */
export const GET = route(async (_request: Request, { params }: Params<"id">) => {
  const { id } = await params;
  const business = getBusiness(getDb(), id);
  if (!business) throw notFound("afacerea");
  return Response.json(business);
});
