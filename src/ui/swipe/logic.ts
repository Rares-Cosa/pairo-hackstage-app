/**
 * Pure logic for the swipe screens: who fits whom, and what each creator brought relative to what they cost.
 * FICTIONAL data from demo/ (mock mode). KPI ratios come from contract/collabs.ts, the "best value" set from the engine.
 */
import { computeKpi } from "@contract/collabs";
import { METRIC_FOCUS } from "@contract/profile";
import { OVER_BUDGET_MAX_RATIO, type Brief, type BusinessProfile, type Deliverable, type Niche, type Platform } from "@contract/domain";
import { paretoFrontier } from "@/engine/math";
import { ARTISTS, BRIEFS, BUSINESSES, CREATORS, VIDEOGRAPHERS } from "../../../demo/seed";
import { AVERAGE_BASKET, EXTRA_BRIEFS, PAST_COLLABS, type PastCollab } from "../../../demo/seed-swipe";

export type SellerRole = "creator" | "artist" | "videographer";

/** One shape for every seller, so matching does not care which role it is. */
export type Seller = {
  id: string;
  role: SellerRole;
  name: string;
  city: string;
  niches: Niche[];
  /** Empty for a videographer: they film, the business posts. */
  platforms: Platform[];
  prices: Partial<Record<Deliverable, number>>;
  /** Cities where the audience lives (creators) — a local brief there fits too. */
  audienceCities: string[];
  travelKm: number;
  followers: number;
  engagementRate: number | null;
};

const prices = (list: { deliverable: Deliverable; priceFrom: number }[]) => Object.fromEntries(list.map((d) => [d.deliverable, d.priceFrom]));

export function sellerFor(role: SellerRole, profileId: string | null): Seller & { isDemo: boolean } {
  if (role === "artist") {
    const a = ARTISTS.find((x) => x.id === profileId) ?? ARTISTS[0]!;
    return {
      isDemo: a.id !== profileId, id: a.id, role, name: a.displayName, city: a.location.city, niches: ["music"],
      platforms: a.platforms.map((p) => p.platform), prices: prices(a.deliverables), audienceCities: [], travelKm: a.travelRadiusKm,
      followers: a.platforms.reduce((t, p) => t + p.followers, 0), engagementRate: null,
    };
  }
  if (role === "videographer") {
    const v = VIDEOGRAPHERS.find((x) => x.id === profileId) ?? VIDEOGRAPHERS[0]!;
    return {
      isDemo: v.id !== profileId, id: v.id, role, name: v.displayName, city: v.location.city, niches: v.niches,
      platforms: [], prices: { "video-shoot": v.prices.halfDay }, audienceCities: [], travelKm: v.travelRadiusKm, followers: 0, engagementRate: null,
    };
  }
  const c = CREATORS.find((x) => x.id === profileId) ?? CREATORS.find((x) => x.id === "cr-02")!;
  return {
    isDemo: c.id !== profileId, id: c.id, role, name: c.displayName, city: c.location.city, niches: c.niches,
    platforms: c.platforms.map((p) => p.platform), prices: prices(c.deliverables), audienceCities: c.audience?.topCities ?? [], travelKm: 0,
    followers: c.platforms.reduce((t, p) => t + p.followers, 0), engagementRate: Math.max(...c.platforms.map((p) => p.engagementRate)),
  };
}

/** Any seller by id, whatever the role (a request can come from a creator, an artist or a videographer). */
export function sellerById(id: string): Seller {
  const role: SellerRole = ARTISTS.some((a) => a.id === id) ? "artist" : VIDEOGRAPHERS.some((v) => v.id === id) ? "videographer" : "creator";
  return sellerFor(role, id);
}

export const OPEN_BRIEFS: Brief[] = [...BRIEFS, ...EXTRA_BRIEFS].filter((b) => b.isPublic);

export const businessById = (id: string): BusinessProfile | undefined => BUSINESSES.find((b) => b.id === id);
export const briefById = (id: string): Brief | undefined => [...BRIEFS, ...EXTRA_BRIEFS].find((b) => b.id === id);

export type Opportunity = { brief: Brief; business: BusinessProfile; deliverable: Deliverable; priceLei: number; score: number };

/** Travel radius from which an artist or a videographer counts as reaching another city (no distance table in mock mode). */
const FAR_TRAVEL_KM = 150;

function locationPart(s: Seller, brief: Brief): number | null {
  const city = brief.location?.city;
  if (brief.reach !== "local" || !city || s.city === city) return 10;
  if (s.audienceCities.includes(city) || s.travelKm >= FAR_TRAVEL_KM) return 7;
  return null;
}

/** Score 0–100: niche 40, deliverable 25, platforms 15, location 10, price within budget 10. Null = not a fit. */
export function fit(s: Seller, brief: Brief): Omit<Opportunity, "brief" | "business"> | null {
  if (!brief.seeking.includes(s.role)) return null;
  const offered = brief.deliverables.filter((d) => s.prices[d] !== undefined);
  const deliverable = offered.sort((a, b) => (s.prices[a] ?? 0) - (s.prices[b] ?? 0))[0];
  if (!deliverable) return null;
  const priceLei = s.prices[deliverable] ?? 0;
  if (priceLei > brief.budget.max * (1 + OVER_BUDGET_MAX_RATIO)) return null;
  const location = locationPart(s, brief);
  if (location === null) return null;
  const shared = brief.platforms.filter((p) => s.platforms.includes(p)).length;
  const platform = s.role === "videographer" ? 15 : Math.round((15 * shared) / brief.platforms.length);
  const niche = s.niches.includes(brief.niche) ? 40 : 0;
  const budget = priceLei <= brief.budget.max ? 10 : 4;
  return { deliverable, priceLei, score: niche + 25 + platform + location + budget };
}

/** Every open brief that fits the seller, best first (then the bigger budget). */
export function opportunitiesFor(s: Seller, briefs: Brief[] = OPEN_BRIEFS): Opportunity[] {
  return briefs
    .flatMap((brief) => {
      const business = businessById(brief.businessId);
      const f = fit(s, brief);
      return business && f ? [{ brief, business, ...f }] : [];
    })
    .sort((a, b) => b.score - a.score || b.brief.budget.max - a.brief.budget.max);
}

// ── Results relative to cost ────────────────────────────────────────────────────

export type CollabResult = PastCollab & { revenueLei: number; roas: number | null };

export type Results = {
  collabs: number;
  costLei: number;
  revenueLei: number;
  profitLei: number;
  sales: number;
  views: number;
  /** Revenue from code sales ÷ what the business paid the creator (commission excluded). */
  roas: number | null;
  costPerSale: number | null;
  cpm: number | null;
};

const round1 = (v: number) => Math.round(v * 10) / 10;

export function collabResult(c: PastCollab): CollabResult {
  const revenueLei = c.codeSales * (AVERAGE_BASKET[c.businessName] ?? 0);
  return { ...c, revenueLei, roas: c.costLei > 0 ? round1(revenueLei / c.costLei) : null };
}

const metrics = (views: number, codeSales: number) => ({ at: "30d" as const, views, reach: 0, likes: 0, comments: 0, shares: 0, saves: 0, linkClicks: 0, codeSales });

export function totals(list: CollabResult[]): Results {
  const costLei = list.reduce((t, c) => t + c.costLei, 0);
  const revenueLei = list.reduce((t, c) => t + c.revenueLei, 0);
  const sales = list.reduce((t, c) => t + c.codeSales, 0);
  const views = list.reduce((t, c) => t + c.views, 0);
  const kpi = computeKpi(costLei, metrics(views, sales), 0);
  return {
    collabs: list.length, costLei, revenueLei, profitLei: revenueLei - costLei, sales, views,
    roas: costLei > 0 ? round1(revenueLei / costLei) : null, costPerSale: kpi.costPerSale, cpm: kpi.cpm,
  };
}

/** A creator's past collaborations, newest first, with the totals. */
export function trackRecord(creatorId: string): { collabs: CollabResult[]; results: Results } {
  const collabs = PAST_COLLABS.filter((c) => c.creatorId === creatorId).map(collabResult).sort((a, b) => b.date.localeCompare(a.date));
  return { collabs, results: totals(collabs) };
}

/** `handles`: one per platform, biggest audience first (demo handles end in `_demo`: shown as text, never as links). */
export type CreatorRow = { id: string; name: string; city: string; niches: Niche[]; followers: number; engagementRate: number; handles: { platform: Platform; handle: string }[]; results: Results; collabs: CollabResult[]; bestValue: boolean };
export const CREATOR_SORTS = ["roas", "revenue", "sales", "costPerSale", "followers"] as const;
export type CreatorSort = (typeof CREATOR_SORTS)[number];

const SORT_KEY: Record<CreatorSort, (r: Results) => number> = {
  roas: (r) => r.roas ?? 0,
  revenue: (r) => r.revenueLei,
  sales: (r) => r.sales,
  costPerSale: (r) => -(r.costPerSale ?? Number.POSITIVE_INFINITY),
  followers: () => 0,
};

/**
 * Creators sorted by results relative to cost. `withoutResults` adds the ones with no collaboration yet, after the others.
 * `bestValue` = on the engine's Pareto frontier of ROAS against the average price per collaboration:
 * nobody brings more per leu for less money.
 */
export function creatorRows(sort: CreatorSort = "roas", niche?: Niche, withoutResults = false): CreatorRow[] {
  const rows = CREATORS.filter((c) => !niche || c.niches.includes(niche)).flatMap((c) => {
    const { collabs, results } = trackRecord(c.id);
    if (collabs.length === 0 && !withoutResults) return [];
    const followers = c.platforms.reduce((t, p) => t + p.followers, 0);
    const engagementRate = Math.max(...c.platforms.map((p) => p.engagementRate));
    const handles = [...c.platforms].sort((a, b) => b.followers - a.followers).flatMap((p) => (p.handle ? [{ platform: p.platform, handle: p.handle }] : []));
    return [{ id: c.id, name: c.displayName, city: c.location.city, niches: c.niches, followers, engagementRate, handles, results, collabs, bestValue: false }];
  });
  const proven = rows.filter((r) => r.results.collabs > 0);
  const frontier = new Set(paretoFrontier(proven.map((r) => ({ id: r.id, score: r.results.roas ?? 0, priceLei: r.results.costLei / r.results.collabs }))));
  const key = (r: CreatorRow) => (sort === "followers" ? r.followers : SORT_KEY[sort](r.results));
  return rows
    .map((r) => ({ ...r, bestValue: frontier.has(r.id) }))
    .sort((a, b) => Number(b.results.collabs > 0) - Number(a.results.collabs > 0) || key(b) - key(a));
}

/** One creator's row (results, handles, engagement), or undefined for an unknown id. */
export const creatorRowById = (id: string): CreatorRow | undefined => creatorRows("roas", undefined, true).find((r) => r.id === id);

/** Creators a business would see first: its niche, best value and ROAS first. */
export function recommendedCreators(businessId: string, limit = 3): CreatorRow[] {
  const niche = businessById(businessId)?.industry;
  const rows = creatorRows("roas", niche);
  return [...rows.filter((r) => r.bestValue), ...rows.filter((r) => !r.bestValue)].slice(0, limit);
}

export const creatorName = (id: string) => CREATORS.find((c) => c.id === id)?.displayName ?? ARTISTS.find((a) => a.id === id)?.displayName ?? VIDEOGRAPHERS.find((v) => v.id === id)?.displayName ?? id;

export type ResultFocus = "views" | "engagement" | "roas";

/** What the business counts as a result (its `successMetric`, M5 order): views, engagement (new followers), or money back per leu. */
export function resultFocus(businessId: string): ResultFocus {
  const metric = businessById(businessId)?.successMetric;
  const focus = metric ? METRIC_FOCUS[metric] : undefined;
  return focus === "views" ? "views" : focus === "engagements" ? "engagement" : "roas";
}
