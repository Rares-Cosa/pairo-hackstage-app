import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import { Brief, BusinessProfile, CreatorProfile } from "@contract/domain";
import { ArtistProfile } from "@contract/artist";
import { EventProfile } from "@contract/event";
import { VideographerProfile } from "@contract/videographer";
import { Offer, ReviewInput } from "@contract/offers";
import { CollabMetrics } from "@contract/collabs";
import { StyleProfile } from "@contract/style";
import { BusinessInsight } from "@contract/insight";
import { transaction } from "./db";
import { nowIso } from "./ids";
import { insertProfile, profileOwner, type NewProfile } from "./profiles";
import { insertBrief } from "./briefs/repo";
import { insertOffer } from "./offers/repo";
import { insertReview } from "./offers/reviews";
import { saveMetrics } from "./collabs/metrics";
import { saveStyle } from "./style/repo";
import { saveStoredInsight } from "./insight/repo";

const email = { email: z.email().optional() };

/**
 * What the loader accepts: contract shapes with the seed's fixed ids. Fictional data only (hackathon rule).
 * A missing email becomes `<profile id>@demo.collably.test` (the reserved `.test` domain never reaches anyone).
 */
export const SeedData = z.object({
  creators: z.array(CreatorProfile.extend(email)).default([]),
  artists: z.array(ArtistProfile.extend(email)).default([]),
  videographers: z.array(VideographerProfile.extend(email)).default([]),
  businesses: z.array(BusinessProfile.extend({ ...email, website: z.url().optional() })).default([]),
  events: z.array(EventProfile.extend(email)).default([]),
  briefs: z.array(Brief).default([]),
  offers: z.array(Offer).default([]),
  /** A review on a released offer, by the paying ("business") or the delivering ("creator") side. */
  reviews: z.array(ReviewInput.extend({ offerId: z.string(), from: z.enum(["business", "creator"]) })).default([]),
  metrics: z.array(CollabMetrics.extend({ offerId: z.string() })).default([]),
  /** M6 style profiles (business and parties). */
  styles: z.array(StyleProfile).default([]),
  /** M3 reports generated beforehand (static in the demo). */
  insights: z.array(BusinessInsight).default([]),
});
export type SeedData = z.input<typeof SeedData>;

export const seedUserId = (profileId: string) => `user-${profileId}`;

function insertSeedProfile(db: DatabaseSync, profile: NewProfile & { email?: string; website?: string }): void {
  const now = nowIso();
  db.prepare("INSERT INTO users (id, email, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(
    seedUserId(profile.id), profile.email ?? `${profile.id}@demo.collably.test`, profile.role, now, now,
  );
  insertProfile(db, seedUserId(profile.id), profile, profile.website);
}

function insertSeedReviews(db: DatabaseSync, data: z.infer<typeof SeedData>): void {
  for (const review of data.reviews) {
    const offer = data.offers.find((o) => o.id === review.offerId);
    if (!offer) throw new Error(`seed review: unknown offer ${review.offerId}`);
    const [fromId, toId] = review.from === "business" ? [offer.businessId, offer.creatorId] : [offer.creatorId, offer.businessId];
    const from = profileOwner(db, fromId);
    const to = profileOwner(db, toId);
    if (!from || !to) throw new Error(`seed review: unknown party on offer ${offer.id}`);
    insertReview(db, { offerId: offer.id, fromUserId: from.userId, toUserId: to.userId, rating: review.rating, text: review.text });
  }
}

/** Loads the seed into an empty database, all or nothing. */
export function loadSeed(db: DatabaseSync, input: SeedData): void {
  const data = SeedData.parse(input);
  transaction(db, () => {
    const profiles = [...data.businesses, ...data.events, ...data.creators, ...data.artists, ...data.videographers];
    for (const profile of profiles) insertSeedProfile(db, profile);
    for (const brief of data.briefs) insertBrief(db, brief);
    for (const offer of data.offers) insertOffer(db, offer);
    insertSeedReviews(db, data);
    for (const { offerId, ...metrics } of data.metrics) saveMetrics(db, offerId, metrics);
    for (const style of data.styles) saveStyle(db, style);
    for (const insight of data.insights) saveStoredInsight(db, insight);
  });
}

/** Empties every table (schema kept). Foreign keys are checked at commit, so the order does not matter. */
export function wipe(db: DatabaseSync): void {
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations'")
    .all()
    .map((r) => String(r.name));
  transaction(db, () => {
    db.exec("PRAGMA defer_foreign_keys = ON");
    for (const table of tables) db.exec(`DELETE FROM "${table}"`);
  });
}

/** Idempotent demo reset: same seed in, same database out. */
export function resetDemo(db: DatabaseSync, input: SeedData): void {
  wipe(db);
  loadSeed(db, input);
}
