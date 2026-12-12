import type { DatabaseSync } from "node:sqlite";
import { CreatorProfile } from "@contract/domain";
import { nowIso } from "../ids";

type Row = Record<string, unknown>;

/** Saves a creator profile and its lists (niches, platforms, prices). Caller wraps it in a transaction. */
export function insertCreator(db: DatabaseSync, userId: string, profile: CreatorProfile): void {
  const now = nowIso();
  const a = profile.audience;
  db.prepare(
    `INSERT INTO creators (id, user_id, display_name, city, country, bio, audience_age_range, audience_women_share,
       audience_city_1, audience_city_2, audience_city_3, website, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    profile.id, userId, profile.displayName, profile.location.city, profile.location.country, profile.bio,
    a?.ageRange ?? null, a?.womenShare ?? null, a?.topCities[0] ?? null, a?.topCities[1] ?? null,
    a?.topCities[2] ?? null, profile.website ?? null, now, now,
  );
  const niche = db.prepare("INSERT INTO creator_niches (creator_id, niche, position) VALUES (?, ?, ?)");
  profile.niches.forEach((n, i) => niche.run(profile.id, n, i + 1));
  const platform = db.prepare(
    "INSERT INTO platform_presences (creator_id, platform, followers, engagement_rate, handle) VALUES (?, ?, ?, ?, ?)",
  );
  for (const p of profile.platforms) platform.run(profile.id, p.platform, p.followers, p.engagementRate, p.handle ?? null);
  const term = db.prepare("INSERT INTO creator_collab_terms (creator_id, term) VALUES (?, ?)");
  for (const t of profile.collabTerms) term.run(profile.id, t);
  const price = db.prepare("INSERT INTO creator_prices (creator_id, deliverable, price_from) VALUES (?, ?, ?)");
  for (const d of profile.deliverables) price.run(profile.id, d.deliverable, d.priceFrom);
}

function groupBy(rows: Row[]): Map<string, Row[]> {
  const map = new Map<string, Row[]>();
  for (const row of rows) {
    const key = String(row.creator_id);
    map.set(key, [...(map.get(key) ?? []), row]);
  }
  return map;
}

function toProfile(row: Row, niches: Row[], platforms: Row[], prices: Row[], terms: Row[]): CreatorProfile {
  const cities = [row.audience_city_1, row.audience_city_2, row.audience_city_3].filter((c) => c != null);
  return CreatorProfile.parse({
    id: row.id,
    role: "creator",
    displayName: row.display_name,
    location: { city: row.city, country: row.country },
    platforms: platforms.map((p) => ({ platform: p.platform, handle: p.handle ?? undefined, followers: p.followers, engagementRate: p.engagement_rate })),
    niches: niches.map((n) => n.niche),
    deliverables: prices.map((p) => ({ deliverable: p.deliverable, priceFrom: p.price_from })),
    bio: row.bio,
    audience: row.audience_age_range
      ? { ageRange: row.audience_age_range, womenShare: row.audience_women_share, topCities: cities }
      : undefined,
    website: row.website ?? undefined,
    collabTerms: terms.map((t) => t.term),
  });
}

/** All creators (or the given ids) with their lists, in 4 queries. ~30 rows in the demo. */
export function listCreators(db: DatabaseSync, ids?: string[]): CreatorProfile[] {
  const filter = ids ? `WHERE ${ids.length ? `id IN (${ids.map(() => "?").join(",")})` : "0"}` : "";
  const rows = db.prepare(`SELECT * FROM creators ${filter} ORDER BY created_at, id`).all(...(ids ?? [])) as Row[];
  const niches = groupBy(db.prepare("SELECT * FROM creator_niches ORDER BY position").all() as Row[]);
  const platforms = groupBy(db.prepare("SELECT * FROM platform_presences ORDER BY followers DESC").all() as Row[]);
  const prices = groupBy(db.prepare("SELECT * FROM creator_prices ORDER BY price_from").all() as Row[]);
  const terms = groupBy(db.prepare("SELECT * FROM creator_collab_terms ORDER BY term").all() as Row[]);
  return rows.map((row) => {
    const id = String(row.id);
    return toProfile(row, niches.get(id) ?? [], platforms.get(id) ?? [], prices.get(id) ?? [], terms.get(id) ?? []);
  });
}

export function getCreator(db: DatabaseSync, id: string): CreatorProfile | undefined {
  return listCreators(db, [id])[0];
}
