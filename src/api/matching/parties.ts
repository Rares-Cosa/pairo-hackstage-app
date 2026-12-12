import type { DatabaseSync } from "node:sqlite";
import type { AgeRange, Deliverable, Niche, PartyRole, Platform, RatingSummary } from "@contract/domain";
import type { StyleProfile } from "@contract/style";
import type { VideoSpecialty } from "@contract/videographer";
import type { ArtistProfile } from "@contract/artist";
import { listCreators } from "../profiles/creators";
import { listArtists } from "../profiles/artists";
import { listVideographers } from "../profiles/videographers";
import { listEvents } from "../profiles/events";
import { ratingsByUser } from "../offers/reviews";
import { stylesByOwner } from "../style/repo";

/** One shape for every role that can be recommended, so the filters and scores read the same fields. */
export type Party = {
  id: string;
  role: PartyRole;
  name: string;
  city: string;
  prices: Partial<Record<Deliverable, number>>;
  platforms: { platform: Platform; followers: number; engagementRate: number | null }[];
  niches: Niche[];
  /** Cities where their audience lives (creators); empty → only their own city counts. */
  topCities: string[];
  audienceAge: AgeRange | null;
  travelRadiusKm: number | null;
  bookedDates: string[];
  specialties: VideoSpecialty[];
  genres: ArtistProfile["genres"];
  expectedAudience: number | null;
  rating: RatingSummary | undefined;
  style: StyleProfile | undefined;
};

const base = { topCities: [], audienceAge: null, travelRadiusKm: null, bookedDates: [], specialties: [], genres: [], expectedAudience: null };

/** Loads every recommendable party (~40 in the demo) with ratings and styles, in a handful of queries. */
export function loadParties(db: DatabaseSync): Party[] {
  const users = new Map(db.prepare(
    "SELECT id, user_id FROM creators UNION ALL SELECT id, user_id FROM artists UNION ALL SELECT id, user_id FROM videographers UNION ALL SELECT id, user_id FROM events",
  ).all().map((r) => [String(r.id), String(r.user_id)]));
  const ratings = ratingsByUser(db);
  const styles = stylesByOwner(db);
  const extra = (id: string) => ({ rating: ratings.get(users.get(id) ?? ""), style: styles.get(id) });
  const creators: Party[] = listCreators(db).map((c) => ({
    ...base, ...extra(c.id), id: c.id, role: "creator", name: c.displayName, city: c.location.city,
    prices: Object.fromEntries(c.deliverables.map((d) => [d.deliverable, d.priceFrom])),
    platforms: c.platforms, niches: c.niches, topCities: c.audience?.topCities ?? [], audienceAge: c.audience?.ageRange ?? null,
  }));
  const artists: Party[] = listArtists(db).map((a) => ({
    ...base, ...extra(a.id), id: a.id, role: "artist", name: a.displayName, city: a.location.city,
    prices: Object.fromEntries(a.deliverables.map((d) => [d.deliverable, d.priceFrom])),
    platforms: a.platforms.map((p) => ({ ...p, engagementRate: null })), niches: ["music"],
    travelRadiusKm: a.travelRadiusKm, bookedDates: a.bookedDates, genres: a.genres,
  }));
  const videographers: Party[] = listVideographers(db).map((v) => ({
    ...base, ...extra(v.id), id: v.id, role: "videographer", name: v.displayName, city: v.location.city,
    prices: { "video-shoot": v.prices.halfDay, ugc: v.prices.perClip },
    platforms: [], niches: v.niches, travelRadiusKm: v.travelRadiusKm, specialties: v.specialties,
  }));
  const events: Party[] = listEvents(db).map((e) => ({
    ...base, ...extra(e.id), id: e.id, role: "event", name: e.name, city: e.location.city,
    prices: e.sponsorPackages.length ? { "product-placement": Math.min(...e.sponsorPackages.map((p) => p.priceLei)) } : {},
    platforms: [], niches: e.niches, expectedAudience: e.expectedAudience,
  }));
  return [...creators, ...artists, ...videographers, ...events];
}
