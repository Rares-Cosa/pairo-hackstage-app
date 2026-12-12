/**
 * Sourced market figures used in formulas. Source: docs/MARKET.md → "CPM and reach" (Socialinsider, 72.5 m posts)
 * and the MOCAPP + HypeAuditor RO report. Change them only together with docs/MARKET.md.
 */

/** Reach rate per post by follower tier (docs/MARKET.md: 1–5k 6.65% · 10–50k 5.50% · 50–100k 4.50%; Reels 4.1%). */
export const REACH_RATES = {
  /** Up to 10k followers (the sourced 1–5k figure, also used for 5–10k). */
  nano: 0.0665,
  /** 10k–50k (also used up to the 50k boundary). */
  micro: 0.055,
  /** 50k and above (the sourced 50–100k figure, the lowest we have). */
  mid: 0.045,
  /** Reels format, any tier. */
  reels: 0.041,
} as const;

/** Average engagement of brand accounts in Romania (docs/MARKET.md: brands 0.57%, creators 1.71%). */
export const BRAND_ENGAGEMENT_RO = 0.0057;

const SHORT_VIDEO = new Set(["reel-short-video", "ugc"]);

export function reachRate(followers: number, deliverable?: string): number {
  if (deliverable && SHORT_VIDEO.has(deliverable)) return REACH_RATES.reels;
  if (followers < 10_000) return REACH_RATES.nano;
  return followers < 50_000 ? REACH_RATES.micro : REACH_RATES.mid;
}

/** followers × reach rate, rounded. Null when there is no audience to reach. */
export function estimateViews(followers: number, deliverable?: string): number | null {
  return followers > 0 ? Math.round(followers * reachRate(followers, deliverable)) : null;
}
