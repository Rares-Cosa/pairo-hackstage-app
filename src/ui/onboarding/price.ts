/**
 * Price prefilled on the last creator screen, before the profile exists (POST /api/price-advice needs a saved profile).
 * Inside the RO grid (docs/MARKET.md): nano 300–750 lei, micro 750–2.250 lei per post, a reel slightly above.
 * The creator always has the last word: this only fills the field.
 * TODO(merge): when `src/api` exposes the price-advice formula as a pure function, use it here instead.
 */
import type { Deliverable } from "@contract/domain";

const PER_DELIVERABLE: Record<Deliverable, number> = {
  post: 1,
  story: 0.4,
  "reel-short-video": 1.3,
  "long-video": 2.2,
  "video-shoot": 2.5,
  ugc: 0.8,
  "live-set": 2.5,
  "product-placement": 1.2,
  "jingle-license": 1.5,
  appearance: 1.4,
};

/** Price of one Instagram post from the follower count, on the RO grid. */
function postBase(followers: number): number {
  if (followers < 10_000) return 300 + (Math.max(0, followers) / 10_000) * 450;
  if (followers < 100_000) return 750 + ((followers - 10_000) / 90_000) * 1_500;
  return Math.min(5_000, 2_250 + ((followers - 100_000) / 400_000) * 2_750);
}

function engagementFactor(rate: number): number {
  if (rate >= 0.06) return 1.3;
  if (rate >= 0.03) return 1.15;
  if (rate >= 0.01) return 1;
  return 0.85;
}

const round10 = (value: number) => Math.round(value / 10) * 10;

/** Suggested range in whole lei; `low` prefills "de la". */
export function suggestPrice(followers: number, rate: number, deliverable: Deliverable): { low: number; high: number } {
  const mid = postBase(followers) * engagementFactor(rate) * PER_DELIVERABLE[deliverable];
  return { low: round10(mid * 0.88), high: round10(mid * 1.12) };
}
