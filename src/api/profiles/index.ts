import type { DatabaseSync } from "node:sqlite";
import type { Role } from "@contract/domain";
import type { z } from "zod";
import type { CreateProfileRequest } from "@contract/api";
import { insertArtist } from "./artists";
import { insertBusiness } from "./businesses";
import { insertCreator } from "./creators";
import { insertEvent } from "./events";
import { insertVideographer } from "./videographers";

/** One table per role; all profile ids share one id space. */
export const PROFILE_TABLES: Record<Role, string> = {
  creator: "creators",
  artist: "artists",
  videographer: "videographers",
  business: "businesses",
  event: "events",
};

const UNION = (Object.entries(PROFILE_TABLES) as [Role, string][])
  .map(([role, table]) => `SELECT '${role}' AS role, user_id FROM ${table} WHERE id = ?`)
  .join(" UNION ALL ");

/** Which role and user account a profile id belongs to. */
export function profileOwner(db: DatabaseSync, profileId: string): { role: Role; userId: string } | undefined {
  const row = db.prepare(UNION).get(...Object.keys(PROFILE_TABLES).map(() => profileId));
  return row ? { role: row.role as Role, userId: String(row.user_id) } : undefined;
}

/** The profile id of a user (null until the questionnaire is done). */
export function profileIdForUser(db: DatabaseSync, userId: string, role: Role): string | null {
  const row = db.prepare(`SELECT id FROM ${PROFILE_TABLES[role]} WHERE user_id = ?`).get(userId);
  return row ? String(row.id) : null;
}

/** A validated questionnaire answer plus its new (or fixed seed) id. */
export type NewProfile = z.infer<typeof CreateProfileRequest> & { id: string };

/** Saves any role's profile. Caller validates the input and wraps it in a transaction. */
export function insertProfile(db: DatabaseSync, userId: string, profile: NewProfile, website?: string): void {
  switch (profile.role) {
    case "creator":
      return insertCreator(db, userId, profile);
    case "business":
      return insertBusiness(db, userId, profile, website);
    case "videographer":
      return insertVideographer(db, userId, profile);
    case "artist":
      return insertArtist(db, userId, profile);
    case "event":
      return insertEvent(db, userId, profile);
  }
}
