import { CreateOfferRequest, OfferList } from "@contract/api";
import { requireProfile } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route } from "@/api/http";
import { listOffersFor } from "@/api/offers/repo";
import { createOffer } from "@/api/offers/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/offers — the paying side sends an offer → Offer (commission on top, unique code + link). */
export const POST = route(async (request: Request) => {
  const db = getDb();
  const me = requireProfile(db, request);
  const input = await readJson(request, CreateOfferRequest);
  return Response.json(createOffer(db, me.profileId, input), { status: 201 });
});

/** GET /api/offers → OfferList (offers where I am either side). */
export const GET = route((request: Request) => {
  const db = getDb();
  const me = requireProfile(db, request);
  return Response.json(OfferList.parse({ offers: listOffersFor(db, me.profileId) }));
});
