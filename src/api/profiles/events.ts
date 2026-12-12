import type { DatabaseSync } from "node:sqlite";
import { EventProfile } from "@contract/event";
import { nowIso } from "../ids";

type Row = Record<string, unknown>;

/** Saves an event profile (club, festival, launch) with its niches, needs and sponsor packages. */
export function insertEvent(db: DatabaseSync, userId: string, p: EventProfile): void {
  const now = nowIso();
  db.prepare(
    `INSERT INTO events (id, user_id, name, kind, day, city, country, expected_audience, bio, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(p.id, userId, p.name, p.kind, p.date, p.location.city, p.location.country, p.expectedAudience, p.bio, now, now);
  const niche = db.prepare("INSERT INTO event_niches (event_id, niche, position) VALUES (?, ?, ?)");
  p.niches.forEach((n, i) => niche.run(p.id, n, i + 1));
  const seeking = db.prepare("INSERT INTO event_seeking (event_id, role) VALUES (?, ?)");
  for (const role of p.seeking) seeking.run(p.id, role);
  const pkg = db.prepare("INSERT INTO sponsor_packages (event_id, position, name, price_lei) VALUES (?, ?, ?, ?)");
  const item = db.prepare(
    "INSERT INTO sponsor_package_items (event_id, package_position, position, text) VALUES (?, ?, ?, ?)",
  );
  p.sponsorPackages.forEach((sp, i) => {
    pkg.run(p.id, i + 1, sp.name, sp.priceLei);
    sp.includes.forEach((text, j) => item.run(p.id, i + 1, j + 1, text));
  });
}

function toProfile(db: DatabaseSync, row: Row): EventProfile {
  const id = String(row.id);
  const packages = db.prepare("SELECT * FROM sponsor_packages WHERE event_id = ? ORDER BY position").all(id);
  const items = db.prepare("SELECT * FROM sponsor_package_items WHERE event_id = ? ORDER BY position").all(id);
  return EventProfile.parse({
    id,
    role: "event",
    name: row.name,
    kind: row.kind,
    date: row.day,
    location: { city: row.city, country: row.country },
    expectedAudience: row.expected_audience,
    niches: db.prepare("SELECT niche FROM event_niches WHERE event_id = ? ORDER BY position").all(id).map((r) => r.niche),
    seeking: db.prepare("SELECT role FROM event_seeking WHERE event_id = ?").all(id).map((r) => r.role),
    sponsorPackages: packages.map((pk) => ({
      name: pk.name,
      priceLei: pk.price_lei,
      includes: items.filter((it) => it.package_position === pk.position).map((it) => it.text),
    })),
    bio: row.bio,
  });
}

export function listEvents(db: DatabaseSync): EventProfile[] {
  const rows = db.prepare("SELECT * FROM events ORDER BY created_at, id").all() as Row[];
  return rows.map((row) => toProfile(db, row));
}

export function getEvent(db: DatabaseSync, id: string): EventProfile | undefined {
  const row = db.prepare("SELECT * FROM events WHERE id = ?").get(id) as Row | undefined;
  return row ? toProfile(db, row) : undefined;
}
