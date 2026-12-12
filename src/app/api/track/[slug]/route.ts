import { getDb } from "@/api/db";
import { route, type Params } from "@/api/http";
import { trackClick } from "@/api/offers/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/track/[slug] — counts a click, then 302 to the business's own saved site (never a URL from the query). */
export const GET = route(async (request: Request, { params }: Params<"slug">) => {
  const { slug } = await params;
  const target = trackClick(getDb(), slug);
  return Response.redirect(new URL(target, request.url), 302);
});
