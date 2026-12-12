/**
 * Everything a profile page shows, FICTIONAL demo data from demo/: prices with the commission and the total,
 * KPIs with the formula filled in with the real numbers, the collaboration history.
 * Results come from src/ui/swipe/logic.ts (trackRecord, collabResult, totals): one calculation for the whole app.
 */
import { PLANS, type Deliverable, type Plan } from "@contract/domain";
import { commissionFor } from "@contract/offers";
import { creatorTier } from "@contract/onboarding";
import {
  BUSINESSES,
  CREATORS,
  CREATOR_RATINGS,
  priceRange,
} from "../../../demo/seed";
import { AVERAGE_BASKET, PAST_COLLABS } from "../../../demo/seed-swipe";
import {
  formatLei,
  formatLeiPrecise,
  formatNumber,
  formatPercent,
} from "../format";
import { DELIVERABLE_LABEL } from "../labels";
import {
  collabResult,
  OPEN_BRIEFS,
  totals,
  trackRecord,
  type CollabResult,
  type Results,
} from "../swipe/logic";
import type { KpiId } from "./kpi-dictionary";

export type PriceRow = {
  deliverable: Deliverable;
  label: string;
  priceLei: number;
  commissionLei: number;
  totalLei: number;
  market: { min: number; max: number } | null;
};

/** The creator's own price, Collably's commission on top (paid by the business) and what the business pays in total. */
export function priceRows(
  deliverables: { deliverable: Deliverable; priceFrom: number }[],
  followers: number,
  plan: Plan,
): PriceRow[] {
  const tier = creatorTier(followers);
  return deliverables.map(({ deliverable, priceFrom }) => {
    const commissionLei = commissionFor(priceFrom, plan);
    const market =
      tier === "nano" || tier === "micro"
        ? priceRange(tier, deliverable)
        : null;
    return {
      deliverable,
      label: DELIVERABLE_LABEL[deliverable],
      priceLei: priceFrom,
      commissionLei,
      totalLei: priceFrom + commissionLei,
      market,
    };
  });
}

/** `working` = the formula with this profile's numbers; `value` null = nothing to measure yet. */
export type ProfileKpi = { id: KpiId; value: string | null; working: string };

export function resultKpis(r: Results): ProfileKpi[] {
  const none = r.collabs === 0;
  return [
    {
      id: "roas",
      value: none || r.roas == null ? null : `${formatDecimal(r.roas)} lei`,
      working: `${formatLei(r.revenueLei)} aduși ÷ ${formatLei(r.costLei)} plătiți`,
    },
    {
      id: "costPerSale",
      value: r.costPerSale == null ? null : formatLeiPrecise(r.costPerSale),
      working: `${formatLei(r.costLei)} ÷ ${formatNumber(r.sales)} vânzări`,
    },
    {
      id: "cpm",
      value: r.cpm == null ? null : formatLeiPrecise(r.cpm),
      working: `${formatLei(r.costLei)} × 1.000 ÷ ${formatNumber(r.views)} vizualizări`,
    },
  ];
}

export const formatDecimal = (v: number) =>
  new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(v);

/** Engagement across platforms, weighted by followers (declared on the profile). */
function engagementKpi(
  platforms: { platform: string; followers: number; engagementRate: number }[],
): ProfileKpi {
  const followers = platforms.reduce((t, p) => t + p.followers, 0);
  const interactions = platforms.reduce(
    (t, p) => t + p.followers * p.engagementRate,
    0,
  );
  return {
    id: "engagement",
    value: followers > 0 ? formatPercent(interactions / followers) : null,
    working: `${formatNumber(Math.round(interactions))} interacțiuni medii ÷ ${formatNumber(followers)} urmăritori`,
  };
}

export function creatorProfile(id: string, plan: Plan) {
  const creator = CREATORS.find((c) => c.id === id);
  if (!creator) return null;
  const followers = creator.platforms.reduce((t, p) => t + p.followers, 0);
  const biggest = Math.max(...creator.platforms.map((p) => p.followers));
  const { collabs, results } = trackRecord(id);
  return {
    creator,
    followers,
    tier: creatorTier(biggest),
    rating: CREATOR_RATINGS[id] ?? { average: null, count: 0 },
    prices: priceRows(creator.deliverables, biggest, plan),
    kpis: [...resultKpis(results), engagementKpi(creator.platforms)],
    collabs,
    results,
  };
}

export type CreatorProfileView = NonNullable<ReturnType<typeof creatorProfile>>;

export const PLAN_TERMS = (plan: Plan) => ({
  ...PLANS[plan],
  name: plan === "pro" ? "Pro" : "Free",
});

export function businessProfile(id: string) {
  const business = BUSINESSES.find((b) => b.id === id);
  if (!business) return null;
  const collabs: CollabResult[] = PAST_COLLABS.filter(
    (c) => c.businessName === business.name,
  )
    .map(collabResult)
    .sort((a, b) => b.date.localeCompare(a.date));
  return {
    business,
    basketLei: AVERAGE_BASKET[business.name] ?? null,
    briefs: OPEN_BRIEFS.filter((b) => b.businessId === id),
    plan: PLAN_TERMS(business.plan ?? "free"),
    collabs,
    results: totals(collabs),
  };
}

export type BusinessProfileView = NonNullable<
  ReturnType<typeof businessProfile>
>;

export const profileHref = (role: "creator" | "business", id: string) =>
  role === "business" ? `/profil/afacere/${id}` : `/profil/creator/${id}`;

/** Seed ids say the side: bz-… = a business, anything else = a creator. */
export const profileHrefFor = (id: string) =>
  profileHref(id.startsWith("bz-") ? "business" : "creator", id);
