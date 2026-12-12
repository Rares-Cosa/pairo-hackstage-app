/**
 * Match score weights and the one rule that combines them. `api` computes each part (0–1); this file adds them up.
 * Only the `main/` chat edits this file. Vote: docs/DECISIONS.md (M2/M3/M6 weights).
 */

/** Creators: engagement stays first (binding), then niche, then location. Sums to 100. */
export const CREATOR_WEIGHTS = {
  engagement: 30,
  niche: 20,
  style: 15, // M6 StyleFit
  location: 15,
  audience: 10, // M3 audience ↔ persona
  rating: 5,
  platform: 5,
} as const;

/** Videographers: no engagement; they must reach the place. Sums to 100. */
export const VIDEOGRAPHER_WEIGHTS = {
  location: 30,
  specialty: 25,
  price: 15,
  rating: 15,
  adResults: 15, // CPM/CTR reported by businesses (M5)
} as const;

/** Artists (DJ, band): they must reach the venue and be free on the date. Proposed, tunable by `api`. Sums to 100. */
export const ARTIST_WEIGHTS = {
  location: 25,
  genre: 25, // genre ↔ the brief's niche / event type
  availability: 15, // free on the event date
  price: 15,
  rating: 10,
  audience: 10, // followers in the city
} as const;

/** Events, for a business looking for sponsorship. Proposed, tunable by `api`. Sums to 100. */
export const EVENT_WEIGHTS = {
  audience: 30, // expected audience ↔ business personas (M3)
  location: 25,
  niche: 20,
  price: 15, // cheapest sponsorship package vs budget
  rating: 10,
} as const;

/** Result order: score (high first), then price (low first), then estimated views (high first). */
export function compareMatches(
  a: { score: number; price: number; estimatedViews: number | null },
  b: { score: number; price: number; estimatedViews: number | null },
): number {
  return b.score - a.score || a.price - b.price || (b.estimatedViews ?? 0) - (a.estimatedViews ?? 0);
}

/**
 * 0–100 from parts in 0–1. A criterion with no data (`undefined`, e.g. no style profile, no reviews yet)
 * is left out and the rest is rescaled, so missing data neither rewards nor punishes.
 */
export function weightedScore<K extends string>(
  parts: Partial<Record<K, number>>,
  weights: Readonly<Record<K, number>>,
): number {
  let total = 0;
  let used = 0;
  for (const key of Object.keys(weights) as K[]) {
    const part = parts[key];
    if (part === undefined) continue;
    total += weights[key] * Math.min(1, Math.max(0, part));
    used += weights[key];
  }
  return used === 0 ? 0 : Math.round((total / used) * 100);
}
