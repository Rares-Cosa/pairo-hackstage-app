import { getDb } from "@/api/db";
import { notFound } from "@/api/errors";
import { route, type Params } from "@/api/http";
import { getArtist } from "@/api/profiles/artists";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/artists/[id] → ArtistProfile (asked by `ui`; not yet in contract/api.ts). */
export const GET = route(async (_request: Request, { params }: Params<"id">) => {
  const { id } = await params;
  const artist = getArtist(getDb(), id);
  if (!artist) throw notFound("artistul");
  return Response.json(artist);
});
