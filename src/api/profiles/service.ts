import type { DatabaseSync } from "node:sqlite";
import type { z } from "zod";
import type { CreateProfileRequest, Me } from "@contract/api";
import { CreatorPublic } from "@contract/domain";
import { transaction } from "../db";
import { AppError, notFound } from "../errors";
import { newId } from "../ids";
import { ratingsByUser } from "../offers/reviews";
import { getCreator } from "./creators";
import { insertProfile, profileOwner } from "./index";

/** POST /api/profiles: saves the questionnaire for the logged-in user (one profile per account, same role). */
export function createProfile(db: DatabaseSync, me: Me, input: z.infer<typeof CreateProfileRequest>): { id: string } {
  if (input.role !== me.role) throw new AppError(400, "role_mismatch", "Profilul nu corespunde rolului contului.");
  if (me.profileId) throw new AppError(409, "profile_exists", "Profilul este deja completat.");
  const id = newId();
  transaction(db, () => insertProfile(db, me.userId, { ...input, id }));
  return { id };
}

/** GET /api/creators/[id]: the profile as businesses see it, with its rating. */
export function creatorPublic(db: DatabaseSync, id: string): CreatorPublic {
  const profile = getCreator(db, id);
  const owner = profileOwner(db, id);
  if (!profile || !owner) throw notFound("creatorul");
  const rating = ratingsByUser(db).get(owner.userId) ?? { average: null, count: 0 };
  return CreatorPublic.parse({ ...profile, rating });
}
