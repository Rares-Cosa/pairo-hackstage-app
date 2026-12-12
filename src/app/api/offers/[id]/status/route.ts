import { OfferStatusRequest } from "@contract/api";
import { requireProfile } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route, type Params } from "@/api/http";
import { changeStatus } from "@/api/offers/service";

export const runtime = "nodejs";

/** POST /api/offers/[id]/status — next status if `canTransition` allows it for my side → Offer. */
export const POST = route(async (request: Request, { params }: Params<"id">) => {
  const { id } = await params;
  const db = getDb();
  const me = requireProfile(db, request);
  const { to } = await readJson(request, OfferStatusRequest);
  return Response.json(changeStatus(db, me.profileId, id, to));
});
