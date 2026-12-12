/**
 * M10 — what the connectors' data says, by rules only (no AI, so every line is checkable).
 * Works the same on the demo fixtures and on real responses of the same shape.
 * The AI summary of reviews stays in M3 (`contract/insight.ts`); this only counts.
 */
import type { AdLibraryResponse, GbpReviewsResponse, IgResponse, MetaInsightsResponse, StarRating } from "./fixtures";

const STARS: Record<StarRating, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const round2 = (n: number) => Math.round(n * 100) / 100;

// ── Reviews ─────────────────────────────────────────────────────────────────────
/** Fixed Romanian lexicon: theme → word stems, matched at the START of a word on lowercase text without diacritics. */
export const REVIEW_THEMES = {
  "Mărimi și stoc": ["marim", "stoc"],
  "Personal": ["personal", "amabil", "ajutat"],
  "Prețuri": ["pret"],
  "Calitate": ["calitat"],
  "Livrare": ["livrar"],
  "Retur": ["retur", "banii"],
} as const;
export type ReviewTheme = keyof typeof REVIEW_THEMES;

const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export type ThemeCount = { theme: ReviewTheme; positive: number; negative: number };
export type ReviewStats = { average: number; count: number; replied: number; byStars: Record<1 | 2 | 3 | 4 | 5, number>; themes: ThemeCount[] };

/** Words that turn a clause into a complaint even in a 4–5 star review ("calitate bună, dar livrarea a durat"). */
const COMPLAINT_CUES = ["nu ", "n-", "durat", "complicat", "asteptat", "mi-ar placea", "lipsa", "prea "];

/**
 * Per review and theme: a complaint when 1–2 stars or when the clause naming the theme has a complaint cue;
 * praise when 4–5 stars and no cue; 3 stars without a cue = neither. Themes sorted by mentions.
 */
export function reviewStats(res: GbpReviewsResponse): ReviewStats {
  const byStars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const themes = new Map<ReviewTheme, ThemeCount>();
  for (const r of res.reviews) {
    const stars = STARS[r.starRating] as 1 | 2 | 3 | 4 | 5;
    byStars[stars] += 1;
    const clauses = plain(r.comment ?? "").split(/[.,;!?]| dar /);
    for (const [theme, stems] of Object.entries(REVIEW_THEMES) as [ReviewTheme, readonly string[]][]) {
      const hits = clauses.filter((c) => c.split(/[^a-z-]+/).some((word) => stems.some((s) => word.startsWith(s))));
      if (hits.length === 0) continue;
      const complaint = stars <= 2 || hits.some((c) => COMPLAINT_CUES.some((cue) => ` ${c}`.includes(cue)));
      const t = themes.get(theme) ?? { theme, positive: 0, negative: 0 };
      if (complaint) t.negative += 1;
      else if (stars >= 4) t.positive += 1;
      themes.set(theme, t);
    }
  }
  const count = res.reviews.length;
  const average = count === 0 ? 0 : round2(res.reviews.reduce((t, r) => t + STARS[r.starRating], 0) / count);
  return {
    average,
    count,
    replied: res.reviews.filter((r) => r.reviewReply).length,
    byStars,
    themes: [...themes.values()].sort((a, b) => b.positive + b.negative - (a.positive + a.negative) || a.theme.localeCompare(b.theme)),
  };
}

// ── Paid ads by region ──────────────────────────────────────────────────────────
export type RegionSpend = { region: string; spendLei: number; impressions: number; purchases: number; costPerPurchaseLei: number | null; spendShare: number; purchaseShare: number };

const action = (row: MetaInsightsResponse["data"][number], type: string) => Number(row.actions?.find((a) => a.action_type === type)?.value ?? 0);

export function adsByRegion(res: MetaInsightsResponse): RegionSpend[] {
  const rows = res.data.map((r) => ({ region: r.region, spendLei: Number(r.spend), impressions: Number(r.impressions), purchases: action(r, "purchase") }));
  const spend = rows.reduce((t, r) => t + r.spendLei, 0) || 1;
  const purchases = rows.reduce((t, r) => t + r.purchases, 0) || 1;
  return rows
    .map((r) => ({
      ...r,
      costPerPurchaseLei: r.purchases > 0 ? round2(r.spendLei / r.purchases) : null,
      spendShare: round2(r.spendLei / spend),
      purchaseShare: round2(r.purchases / purchases),
    }))
    .sort((a, b) => b.spendLei - a.spendLei);
}

/**
 * "Buget pus prost": regions whose cost per purchase is above `factor` × the account average (or with spend and
 * no purchase at all). Advice for the business, never an automatic change.
 */
export function misplacedBudget(regions: RegionSpend[], factor = 1.5): RegionSpend[] {
  const spend = regions.reduce((t, r) => t + r.spendLei, 0);
  const purchases = regions.reduce((t, r) => t + r.purchases, 0);
  if (purchases === 0) return regions.filter((r) => r.spendLei > 0);
  const average = spend / purchases;
  return regions.filter((r) => r.spendLei > 0 && (r.costPerPurchaseLei === null || r.costPerPurchaseLei > factor * average));
}

// ── Ads running now ─────────────────────────────────────────────────────────────
export type ActiveAd = { id: string; text: string; platforms: string[]; reach: number; locations: string[]; since: string };

export function activeAds(res: AdLibraryResponse, today: string): ActiveAd[] {
  return res.data
    .filter((a) => !a.ad_delivery_stop_time || a.ad_delivery_stop_time >= today)
    .map((a) => ({
      id: a.id,
      text: a.ad_creative_bodies[0] ?? "",
      platforms: a.publisher_platforms,
      reach: a.eu_total_reach,
      locations: a.target_locations.filter((l) => !l.excluded).map((l) => l.name),
      since: a.ad_delivery_start_time,
    }))
    .sort((a, b) => b.reach - a.reach);
}

// ── Zone potential: where the audience is vs creators available there ───────────
export type ZonePotential = { city: string; followerShare: number; creators: number; signal: "covered" | "opportunity" | "no-creators" };

/** "Botoșani, Botoșani County" → "Botoșani". */
export const cityName = (dimension: string) => dimension.split(",")[0]?.trim() ?? dimension;

/**
 * For each follower city: its share of the audience and how many matching creators live there or count it among
 * their top cities. ≥ 10 % of followers and 1–2 creators = opportunity; 0 creators = nobody to send yet.
 */
export function zonePotential(ig: IgResponse, creators: { city: string; topCities: string[] }[]): ZonePotential[] {
  const demo = ig.insights.data.find((d) => d.name === "follower_demographics");
  const results = demo && demo.name === "follower_demographics" ? (demo.total_value.breakdowns[0]?.results ?? []) : [];
  const total = results.reduce((t, r) => t + r.value, 0) || 1;
  const norm = (s: string) => plain(s);
  return results
    .map((r) => {
      const city = cityName(r.dimension_values[0]);
      const n = creators.filter((c) => norm(c.city) === norm(city) || c.topCities.some((t) => norm(t) === norm(city))).length;
      const followerShare = round2(r.value / total);
      const signal: ZonePotential["signal"] = n === 0 ? "no-creators" : followerShare >= 0.1 && n <= 2 ? "opportunity" : "covered";
      return { city, followerShare, creators: n, signal };
    })
    .sort((a, b) => b.followerShare - a.followerShare);
}
