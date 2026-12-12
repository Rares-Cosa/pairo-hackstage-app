import type { DatabaseSync } from "node:sqlite";
import { VideographerProfile } from "@contract/videographer";
import { nowIso } from "../ids";

type Row = Record<string, unknown>;

/** Saves a videographer profile (M2) and its lists. Caller wraps it in a transaction. */
export function insertVideographer(db: DatabaseSync, userId: string, p: VideographerProfile): void {
  const now = nowIso();
  db.prepare(
    `INSERT INTO videographers (id, user_id, display_name, city, country, travel_radius_km, equipment, price_per_clip,
       price_half_day, price_full_day, delivery_days, bio, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    p.id, userId, p.displayName, p.location.city, p.location.country, p.travelRadiusKm, p.equipment,
    p.prices.perClip, p.prices.halfDay, p.prices.fullDay, p.deliveryDays, p.bio, now, now,
  );
  const specialty = db.prepare("INSERT INTO videographer_specialties (videographer_id, specialty) VALUES (?, ?)");
  for (const s of p.specialties) specialty.run(p.id, s);
  const niche = db.prepare("INSERT INTO videographer_niches (videographer_id, niche) VALUES (?, ?)");
  for (const n of p.niches) niche.run(p.id, n);
  const clip = db.prepare("INSERT INTO portfolio_clips (videographer_id, position, title, url) VALUES (?, ?, ?, ?)");
  p.portfolio.forEach((c, i) => clip.run(p.id, i + 1, c.title, c.url));
}

function column(db: DatabaseSync, sql: string, id: string, name: string): unknown[] {
  return db.prepare(sql).all(id).map((r) => r[name]);
}

function toProfile(db: DatabaseSync, row: Row): VideographerProfile {
  const id = String(row.id);
  const clips = db
    .prepare("SELECT title, url FROM portfolio_clips WHERE videographer_id = ? ORDER BY position")
    .all(id);
  return VideographerProfile.parse({
    id,
    role: "videographer",
    displayName: row.display_name,
    location: { city: row.city, country: row.country },
    travelRadiusKm: row.travel_radius_km,
    specialties: column(db, "SELECT specialty FROM videographer_specialties WHERE videographer_id = ?", id, "specialty"),
    equipment: row.equipment,
    portfolio: clips.map((c) => ({ title: c.title, url: c.url })),
    prices: { perClip: row.price_per_clip, halfDay: row.price_half_day, fullDay: row.price_full_day },
    deliveryDays: row.delivery_days,
    niches: column(db, "SELECT niche FROM videographer_niches WHERE videographer_id = ?", id, "niche"),
    bio: row.bio,
  });
}

/** All videographers (3–4 in the demo). */
export function listVideographers(db: DatabaseSync): VideographerProfile[] {
  const rows = db.prepare("SELECT * FROM videographers ORDER BY created_at, id").all() as Row[];
  return rows.map((row) => toProfile(db, row));
}

export function getVideographer(db: DatabaseSync, id: string): VideographerProfile | undefined {
  const row = db.prepare("SELECT * FROM videographers WHERE id = ?").get(id) as Row | undefined;
  return row ? toProfile(db, row) : undefined;
}
