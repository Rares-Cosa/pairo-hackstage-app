import { CreateReviewRequest } from "@contract/api";
import { requireProfile } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route, type Params } from "@/api/http";
import { reviewOffer } from "@/api/offers/service";

export const runtime = "nodejs";

/** POST /api/offers/[id]/review — either side, once, after release → Review. */
export const POST = route(async (request: Request, { params }: Params<"id">) => {
  const { id } = await params;
  const db = getDb();
  const me = requireProfile(db, request);
  const { rating, text } = await readJson(request, CreateReviewRequest);
  return Response.json(reviewOffer(db, me.profileId, id, rating, text), { status: 201 });
});
