/**
 * Artist role (DJ, band, solo musician): booked for live sets, product placement, jingles, appearances.
 * Only the `main/` chat edits this file. The team, round 12: a separate role with its own questionnaire and score.
 */
import { z } from "zod";
import { DeliverablePrice, Location, Platform } from "./domain";

export const ARTIST_KINDS = ["dj", "band", "solo"] as const;
export const MUSIC_GENRES = ["house", "techno", "pop", "rock", "hip-hop", "folk", "jazz", "electronic", "other"] as const;

export const ArtistProfile = z.object({
  id: z.string(),
  role: z.literal("artist"),
  displayName: z.string().trim().min(1).max(60),
  kind: z.enum(ARTIST_KINDS),
  genres: z.array(z.enum(MUSIC_GENRES)).min(1).max(3),
  location: Location,
  travelRadiusKm: z.number().int().min(0).max(2000),
  /** live-set, product-placement, jingle-license, appearance — each with a starting price. */
  deliverables: z.array(DeliverablePrice).min(1),
  /** Calendar days already booked (YYYY-MM-DD): the artist is unavailable then. */
  bookedDates: z.array(z.iso.date()).default([]),
  /** Optional social reach, declared. */
  platforms: z
    .array(z.object({ platform: Platform, followers: z.number().int().nonnegative() }))
    .default([]),
  /** Up to 3 sample links (fictional in the demo). */
  samples: z.array(z.url()).max(3).default([]),
  bio: z.string().trim().max(280).default(""),
});

export type ArtistProfile = z.infer<typeof ArtistProfile>;
