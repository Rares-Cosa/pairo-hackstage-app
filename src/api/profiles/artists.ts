import type { DatabaseSync } from "node:sqlite";
import { ArtistProfile } from "@contract/artist";
import { nowIso } from "../ids";

type Row = Record<string, unknown>;

/** Saves an artist profile (DJ, band, solo) and its lists. Caller wraps it in a transaction. */
export function insertArtist(db: DatabaseSync, userId: string, p: ArtistProfile): void {
  const now = nowIso();
  db.prepare(
    `INSERT INTO artists (id, user_id, display_name, kind, city, country, travel_radius_km, bio, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(p.id, userId, p.displayName, p.kind, p.location.city, p.location.country, p.travelRadiusKm, p.bio, now, now);
  const genre = db.prepare("INSERT INTO artist_genres (artist_id, genre, position) VALUES (?, ?, ?)");
  p.genres.forEach((g, i) => genre.run(p.id, g, i + 1));
  const price = db.prepare("INSERT INTO artist_prices (artist_id, deliverable, price_from) VALUES (?, ?, ?)");
  for (const d of p.deliverables) price.run(p.id, d.deliverable, d.priceFrom);
  const booked = db.prepare("INSERT INTO artist_booked_dates (artist_id, day) VALUES (?, ?)");
  for (const day of p.bookedDates) booked.run(p.id, day);
  const platform = db.prepare("INSERT INTO artist_platforms (artist_id, platform, followers) VALUES (?, ?, ?)");
  for (const pl of p.platforms) platform.run(p.id, pl.platform, pl.followers);
  const sample = db.prepare("INSERT INTO artist_samples (artist_id, position, url) VALUES (?, ?, ?)");
  p.samples.forEach((url, i) => sample.run(p.id, i + 1, url));
}

function toProfile(db: DatabaseSync, row: Row): ArtistProfile {
  const id = String(row.id);
  const all = (sql: string) => db.prepare(sql).all(id);
  return ArtistProfile.parse({
    id,
    role: "artist",
    displayName: row.display_name,
    kind: row.kind,
    genres: all("SELECT genre FROM artist_genres WHERE artist_id = ? ORDER BY position").map((r) => r.genre),
    location: { city: row.city, country: row.country },
    travelRadiusKm: row.travel_radius_km,
    deliverables: all("SELECT * FROM artist_prices WHERE artist_id = ? ORDER BY price_from").map((r) => ({
      deliverable: r.deliverable,
      priceFrom: r.price_from,
    })),
    bookedDates: all("SELECT day FROM artist_booked_dates WHERE artist_id = ? ORDER BY day").map((r) => r.day),
    platforms: all("SELECT * FROM artist_platforms WHERE artist_id = ?").map((r) => ({
      platform: r.platform,
      followers: r.followers,
    })),
    samples: all("SELECT url FROM artist_samples WHERE artist_id = ? ORDER BY position").map((r) => r.url),
    bio: row.bio,
  });
}

export function listArtists(db: DatabaseSync): ArtistProfile[] {
  const rows = db.prepare("SELECT * FROM artists ORDER BY created_at, id").all() as Row[];
  return rows.map((row) => toProfile(db, row));
}

export function getArtist(db: DatabaseSync, id: string): ArtistProfile | undefined {
  const row = db.prepare("SELECT * FROM artists WHERE id = ?").get(id) as Row | undefined;
  return row ? toProfile(db, row) : undefined;
}
