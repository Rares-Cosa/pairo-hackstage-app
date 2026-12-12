import { z } from "zod";
import { StyleFitResponse } from "@contract/api";
import { getDb } from "@/api/db";
import { notFound } from "@/api/errors";
import { readQuery, route } from "@/api/http";
import { profileOwner } from "@/api/profiles";
import { styleFit } from "@/api/style/fit";
import { getStyle } from "@/api/style/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const StyleFitQuery = z.object({ businessId: z.string().min(1), creatorId: z.string().min(1) });

/** GET /api/style/fit?businessId=&creatorId= → StyleFit (the same one used in the match score). */
export const GET = route((request: Request) => {
  const db = getDb();
  const { businessId, creatorId } = readQuery(request, StyleFitQuery);
  const role = profileOwner(db, creatorId)?.role;
  const ownerType = role === "videographer" ? "videographer" : "creator";
  const fit = styleFit(getStyle(db, "business", businessId), getStyle(db, ownerType, creatorId));
  if (!fit) throw notFound("profilul de stil al ambelor părți");
  return Response.json(StyleFitResponse.parse({ fit }));
});
