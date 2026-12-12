/**
 * Onboarding choices (the team, 12.12 — one question per screen, clicks only, < 60 s) and the labels shown at the end.
 * Only the `main/` chat edits this file. The screens: docs/PRODUCT.md → "Onboarding".
 */

/**
 * Onboarding (the team, 12.12): the creator types likes + comments on a usual post; the RATE is stored
 * (`engagementRateFrom`), the band is only a label shown at the end ("comunitate foarte activă").
 */
export const ENGAGEMENT_BANDS = [
  { id: "under-1", min: 0, label: "comunitate în creștere" },
  { id: "1-3", min: 0.01, label: "comunitate activă" },
  { id: "3-6", min: 0.03, label: "comunitate foarte activă" },
  { id: "over-6", min: 0.06, label: "comunitate excepțională" },
] as const;

/** Follower choices in onboarding (one click); the upper bound of the chosen band is not stored, the typed number is. */
export const FOLLOWER_BANDS = [
  { id: "under-5k", min: 0, max: 4_999 },
  { id: "5-15k", min: 5_000, max: 14_999 },
  { id: "15-50k", min: 15_000, max: 49_999 },
  { id: "50-150k", min: 50_000, max: 149_999 },
  { id: "over-150k", min: 150_000, max: null },
] as const;

/** The creator category shown at the end of onboarding and on cards. */
export const CREATOR_TIERS = [
  { id: "nano", min: 0 },
  { id: "micro", min: 10_000 },
  { id: "mid", min: 100_000 },
  { id: "macro", min: 500_000 },
] as const;

/** Business budget choices, aligned with the RO price grid (docs/MARKET.md). "5000+" is stored as 5,000–20,000. */
export const BUDGET_BANDS = [
  { id: "under-300", min: 0, max: 300 },
  { id: "300-750", min: 300, max: 750 },
  { id: "750-2250", min: 750, max: 2_250 },
  { id: "2250-5000", min: 2_250, max: 5_000 },
  { id: "over-5000", min: 5_000, max: 20_000 },
] as const;

/** (likes + comments) ÷ followers, 0–1, rounded to 4 decimals; 0 followers → 0. */
export function engagementRateFrom(interactions: number, followers: number): number {
  if (followers <= 0 || interactions <= 0) return 0;
  return Math.min(1, Math.round((interactions / followers) * 10_000) / 10_000);
}

function lastAtOrBelow<T extends { min: number }>(bands: readonly T[], value: number): T {
  return bands.reduce((found, band) => (value >= band.min ? band : found), bands[0] as T);
}

export const engagementBand = (rate: number) => lastAtOrBelow(ENGAGEMENT_BANDS, rate);
export const creatorTier = (followers: number) => lastAtOrBelow(CREATOR_TIERS, followers).id;
