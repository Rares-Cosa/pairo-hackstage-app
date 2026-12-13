/**
 * The public profile of a creator or a business, as one view-model built ONLY from what already exists:
 * results and "best value" from src/ui/swipe/logic.ts, past collaborations + their reviews from demo/ (FICTIONAL),
 * the profile fields from the contract. Nothing here is invented: trust is a rule over these facts, shown on the page.
 */
import type { Audience, Brief, BudgetRange, Deliverable, Goal, Niche, Plan, Platform, Reach } from "@contract/domain";
import { commissionFor } from "@contract/offers";
import type { BusinessInsight } from "@contract/insight";
import { TONE_AXES, type StyleFit } from "@contract/style";
import { TONE_AXIS_LABEL } from "../labels";
import { STYLE_FITS } from "../mock";
import type { BusinessOffering, CollabTerm, SuccessMetric } from "@contract/profile";
import { BUSINESSES, BUSINESS_INSIGHTS, CREATORS, SHOP_REVIEWS, STYLE_PROFILES } from "../../../demo/seed";
import { COLLAB_REVIEWS } from "../../../demo/seed-reviews";
import { AVERAGE_BASKET, PAST_COLLABS } from "../../../demo/seed-swipe";
import { OPEN_BRIEFS, collabResult, creatorName, creatorRows, totals, type CollabResult, type Results } from "../swipe/logic";

export type Stars = 1 | 2 | 3 | 4 | 5;
export type ProfileReview = { stars: Stars; text: string; author: string };
export type ProfileCollab = CollabResult & { partnerName: string; partnerHref: string | null; review: ProfileReview | null };
export type ReviewSummary = { average: number | null; count: number; byStars: Record<Stars, number> };

export type TrustLevel = "proven" | "growing" | "new";
/** `pairo` = Pairo saw it happen; `declared` = typed in by the profile owner, not checked. */
export type TrustFact = { text: string; source: "pairo" | "declared" };
export type Trust = { level: TrustLevel; facts: TrustFact[] };

/**
 * One thing a business can buy from the creator: the final price (creator + Pairo commission, paid by the business)
 * and what the same deliverable brought on average in past collaborations. An average from the past, never a promise.
 */
export type ProfileOffer = {
  deliverable: Deliverable;
  priceLei: number;
  commissionLei: number;
  totalLei: number;
  past: { collabs: number; views: number; sales: number } | null;
};

export type CreatorStyle = { palette: string[]; toneWords: string[]; content: string[]; description: string | null };

const CONTENT_STYLE_WORDS = { "raw-ugc": "UGC natural", "cinematic-product": "produs filmat cinematic", tutorial: "tutorial", humor: "umor", story: "poveste", aesthetic: "estetic" } as const;
const MUSIC_WORDS = { trend: "muzică de trend", ambient: "muzică ambientală", none: "fără muzică" } as const;

/** Only the clear ends of each 1–5 tone axis become words (≤ 2 → first word, ≥ 4 → second); the middle says nothing. */
export function creatorStyle(ownerId: string): CreatorStyle | null {
  const s = STYLE_PROFILES.find((x) => x.ownerId === ownerId);
  if (!s) return null;
  const toneWords = TONE_AXES.flatMap((axis) => {
    const v = s.tone?.[axis];
    if (v === undefined || v === 3) return [];
    return [TONE_AXIS_LABEL[axis][v <= 2 ? 0 : 1]];
  });
  const c = s.content;
  const content = c
    ? [...c.styles.map((x) => CONTENT_STYLE_WORDS[x]), c.pace === "fast" ? "ritm rapid" : "ritm lent", ...(c.faceOnCamera ? ["apare în cadru"] : []), ...(c.onScreenText ? ["text pe ecran"] : []), MUSIC_WORDS[c.music]]
    : [];
  return { palette: s.palette ?? [], toneWords, content, description: s.description ?? null };
}

type Common = { id: string; name: string; city: string; results: Results; collabs: ProfileCollab[]; reviews: ReviewSummary; trust: Trust };

export type CreatorProfileView = Common & {
  kind: "creator";
  niches: Niche[];
  bio: string;
  accounts: { platform: Platform; handle: string | null; followers: number; engagementRate: number }[];
  website: string | null;
  audience: Audience | null;
  prices: { deliverable: Deliverable; priceFrom: number }[];
  offers: ProfileOffer[];
  /** Average views per collaboration over all deliverables; null without collaborations. */
  averageViews: number | null;
  /** Collaborations where the business got back more than it paid. */
  profitable: number;
  /** M6 content DNA in plain words; null when the creator has no style profile. */
  style: CreatorStyle | null;
  /** M6 style fit against the demo business (bz-01, src/ui/mock.ts); shown only to that business. */
  styleFit: StyleFit | null;
  terms: CollabTerm[];
  /** On the Pareto frontier of return per leu against price; rank by return per leu among creators with results. */
  bestValue: { onFrontier: boolean; rank: number | null; of: number };
};

export type BusinessProfileView = Common & {
  kind: "business";
  industry: Niche;
  industryText: string;
  bio: string;
  offerings: BusinessOffering[];
  reach: Reach;
  goals: Goal[];
  successMetric: SuccessMetric | null;
  budget: BudgetRange;
  website: string | null;
  socials: { platform: Platform; handle: string }[];
  customer: { ageRange: Audience["ageRange"]; womenShare: number } | null;
  basketLei: number | null;
  creatorsWorkedWith: number;
  /** Average paid to a creator per collaboration (commission excluded); null without collaborations. */
  averagePaidLei: number | null;
  bestCollab: ProfileCollab | null;
  openBriefs: Brief[];
  /** M3 analysis of the business (FICTIONAL reviews); shown only to the business itself. */
  insight: BusinessInsight | null;
  shopReviews: number;
};

/** The rule shown under the badge. Followers never count: they are declared. */
export const TRUST_RULE = "Calculat din colaborările încheiate prin Pairo și din notele primite după ele, nu din urmăritori.";
export const PROVEN_MIN_COLLABS = 3;
export const PROVEN_MIN_AVERAGE = 4.5;

export function trustLevel(collabs: number, average: number | null): TrustLevel {
  if (collabs >= PROVEN_MIN_COLLABS && average !== null && average >= PROVEN_MIN_AVERAGE) return "proven";
  return collabs > 0 ? "growing" : "new";
}

export function summarize(stars: Stars[]): ReviewSummary {
  const byStars: Record<Stars, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const s of stars) byStars[s] += 1;
  const average = stars.length ? Math.round((stars.reduce((t, s) => t + s, 0) / stars.length) * 10) / 10 : null;
  return { average, count: stars.length, byStars };
}

/** "În jur de 5.200": averages are rounded to the hundred, so they never look more exact than they are. */
const roundViews = (n: number) => Math.round(n / 100) * 100;
const average = (values: number[]) => values.reduce((t, v) => t + v, 0) / values.length;

/** Deliverables with past results first (the proof a business looks for), then the rest by price. */
export function offersFor(prices: { deliverable: Deliverable; priceFrom: number }[], collabs: CollabResult[], plan: Plan): ProfileOffer[] {
  const offers = prices.map(({ deliverable, priceFrom }): ProfileOffer => {
    const same = collabs.filter((c) => c.deliverable === deliverable);
    const commissionLei = commissionFor(priceFrom, plan);
    return {
      deliverable, priceLei: priceFrom, commissionLei, totalLei: priceFrom + commissionLei,
      past: same.length ? { collabs: same.length, views: roundViews(average(same.map((c) => c.views))), sales: Math.round(average(same.map((c) => c.codeSales))) } : null,
    };
  });
  return offers.sort((a, b) => Number(b.past !== null) - Number(a.past !== null) || a.priceLei - b.priceLei);
}

const businessIdByName = new Map(BUSINESSES.map((b) => [b.name, b.id]));
const newestFirst = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date);
const word = (n: number, one: string, many: string) => (n === 1 ? `o ${one}` : `${n} ${many}`);
const ratingText = (r: ReviewSummary, from: string) =>
  r.average === null ? null : `Nota ${r.average.toFixed(1).replace(".", ",")} din ${word(r.count, "recenzie", "recenzii")} lăsate de ${from} după colaborare`;

export function creatorProfileView(id: string, plan: Plan = "free"): CreatorProfileView | null {
  const c = CREATORS.find((x) => x.id === id);
  if (!c) return null;
  const collabs: ProfileCollab[] = PAST_COLLABS.filter((p) => p.creatorId === id).sort(newestFirst).map((p) => {
    const review = COLLAB_REVIEWS[p.id]?.aboutCreator;
    const businessId = businessIdByName.get(p.businessName);
    return {
      ...collabResult(p),
      partnerName: p.businessName,
      partnerHref: businessId ? `/afaceri/${businessId}` : null,
      review: review ? { stars: review[0], text: review[1], author: p.businessName } : null,
    };
  });
  const results = totals(collabs);
  const reviews = summarize(collabs.flatMap((x) => (x.review ? [x.review.stars] : [])));
  const prices = [...c.deliverables].sort((a, b) => a.priceFrom - b.priceFrom);
  const proven = creatorRows("roas");
  const rankIndex = proven.findIndex((r) => r.id === id);
  const repeat = new Set(collabs.map((x) => x.partnerName).filter((n, i, all) => all.indexOf(n) !== i)).size;
  const facts: TrustFact[] = [
    ...(collabs.length ? [{ text: `${word(collabs.length, "colaborare încheiată", "colaborări încheiate")} prin Pairo`, source: "pairo" as const }] : []),
    ...(ratingText(reviews, "firme") ? [{ text: ratingText(reviews, "firme")!, source: "pairo" as const }] : []),
    ...(repeat ? [{ text: `${word(repeat, "firmă a revenit", "firme au revenit")} pentru încă o colaborare`, source: "pairo" as const }] : []),
    ...(collabs.length ? [{ text: "Vânzările sunt numărate cu codul de reducere al fiecărei colaborări", source: "pairo" as const }] : []),
    { text: "Plata stă la Pairo până la livrare și se eliberează după verificare", source: "pairo" },
    { text: "Urmăritorii și engagementul sunt declarate de creator", source: "declared" },
  ];
  return {
    kind: "creator", id, name: c.displayName, city: c.location.city, niches: c.niches, bio: c.bio,
    accounts: [...c.platforms].sort((a, b) => b.followers - a.followers).map((p) => ({ platform: p.platform, handle: p.handle ?? null, followers: p.followers, engagementRate: p.engagementRate })),
    website: c.website ?? null, audience: c.audience ?? null,
    prices, terms: c.collabTerms, offers: offersFor(prices, collabs, plan),
    averageViews: collabs.length ? roundViews(average(collabs.map((x) => x.views))) : null,
    profitable: collabs.filter((x) => x.roas !== null && x.roas > 1).length,
    style: creatorStyle(id),
    styleFit: STYLE_FITS[id] ? { ...STYLE_FITS[id] } : null,
    results, collabs, reviews,
    trust: { level: trustLevel(collabs.length, reviews.average), facts },
    bestValue: { onFrontier: proven[rankIndex]?.bestValue ?? false, rank: rankIndex >= 0 ? rankIndex + 1 : null, of: proven.length },
  };
}

export function businessProfileView(id: string): BusinessProfileView | null {
  const b = BUSINESSES.find((x) => x.id === id);
  if (!b) return null;
  const collabs: ProfileCollab[] = PAST_COLLABS.filter((p) => p.businessName === b.name).sort(newestFirst).map((p) => {
    const review = COLLAB_REVIEWS[p.id]?.aboutBusiness;
    const author = creatorName(p.creatorId);
    return { ...collabResult(p), partnerName: author, partnerHref: `/creatori/${p.creatorId}`, review: review ? { stars: review[0], text: review[1], author } : null };
  });
  const results = totals(collabs);
  const reviews = summarize(collabs.flatMap((x) => (x.review ? [x.review.stars] : [])));
  const creators = new Set(collabs.map((x) => x.creatorId));
  const basketLei = AVERAGE_BASKET[b.name] ?? null;
  const bestCollab = collabs.reduce<ProfileCollab | null>((best, x) => ((x.roas ?? 0) > (best?.roas ?? 0) ? x : best), null);
  const facts: TrustFact[] = [
    ...(collabs.length ? [{ text: `${word(collabs.length, "colaborare plătită", "colaborări plătite")} prin Pairo, cu ${word(creators.size, "creator", "creatori")}`, source: "pairo" as const }] : []),
    ...(ratingText(reviews, "creatori") ? [{ text: ratingText(reviews, "creatori")!, source: "pairo" as const }] : []),
    { text: "Banii pentru fiecare colaborare stau la Pairo până la livrare: creatorul e plătit sigur", source: "pairo" },
    ...(basketLei ? [{ text: `Coșul mediu (${basketLei.toLocaleString("ro-RO")} lei), din care calculăm banii aduși, e declarat de firmă`, source: "declared" as const }] : []),
  ];
  return {
    kind: "business", id, name: b.name, city: b.location.city, industry: b.industry, industryText: b.industryText, bio: b.bio,
    offerings: b.offerings, reach: b.reach, goals: b.goals, successMetric: b.successMetric ?? null, budget: b.budget,
    website: b.website ?? null, socials: b.socials.map((s) => ({ platform: s.platform, handle: s.handle })), customer: b.customer ?? null,
    basketLei, results, collabs, reviews, creatorsWorkedWith: creators.size, bestCollab,
    averagePaidLei: collabs.length ? Math.round(results.costLei / collabs.length) : null,
    insight: BUSINESS_INSIGHTS.find((x) => x.businessId === id) ?? null,
    shopReviews: SHOP_REVIEWS.filter((x) => x.businessId === id).length,
    openBriefs: OPEN_BRIEFS.filter((x) => x.businessId === id).sort((x, y) => y.createdAt.localeCompare(x.createdAt)),
    trust: { level: trustLevel(collabs.length, reviews.average), facts },
  };
}
