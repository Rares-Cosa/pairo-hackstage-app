/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 * Part of the seed (import from `demo/seed.ts`): finished offers, reviews and the M5 numbers of of-01.
 */
import { z } from "zod";
import { Offer, Review } from "../contract/offers";
import { CollabMetrics, CpmBenchmark } from "../contract/collabs";

/** Two finished collaborations. of-01 is the demo one (M5): bz-01 (free plan, 10%) × cr-01, released by hand by the business (the auto-release date is only shown as text). */
export const OFFERS = z.array(Offer).parse([
  {
    id: "of-01", businessId: "bz-01", creatorId: "cr-01", briefId: "br-05", deliverable: "reel-short-video",
    amount: 950, commission: 95, businessTotal: 1_045, deadline: "2026-11-08", usageRights: true,
    message: "Reel de 30–45 de secunde în magazin, cu codul de reducere în descriere și marcajul «colaborare plătită».",
    status: "released", discountCode: "PASUL-VLAD10", trackingSlug: "vlad-pasul-k4m9",
    history: [
      { status: "sent", at: "2026-11-02T09:15:00Z", by: "business" },
      { status: "accepted", at: "2026-11-02T14:40:00Z", by: "creator" },
      { status: "paid_held", at: "2026-11-03T10:05:00Z", by: "business" },
      { status: "delivered", at: "2026-11-07T17:30:00Z", by: "creator" },
      { status: "released", at: "2026-11-09T11:20:00Z", by: "business" },
    ],
  },
  {
    id: "of-02", businessId: "bz-03", creatorId: "cr-10", briefId: "br-03", deliverable: "post",
    amount: 1_800, commission: 126, businessTotal: 1_926, deadline: "2026-11-20", usageRights: false,
    message: "O postare cu rutina de dimineață și crema nouă, fără afirmații medicale.",
    status: "released", discountCode: "LUMINA-IRINA", trackingSlug: "irina-lumina-p2x7",
    history: [
      { status: "sent", at: "2026-11-05T11:00:00Z", by: "business" },
      { status: "accepted", at: "2026-11-05T16:20:00Z", by: "creator" },
      { status: "paid_held", at: "2026-11-06T09:00:00Z", by: "business" },
      { status: "delivered", at: "2026-11-18T19:00:00Z", by: "creator" },
      { status: "released", at: "2026-11-19T08:45:00Z", by: "business" },
    ],
  },
]);

export const REVIEWS = z.array(Review).parse([
  { id: "rv-01", offerId: "of-01", fromUserId: "bz-01", toUserId: "cr-01", rating: 5, text: "A filmat exact ce am cerut, a livrat cu o zi înainte, iar codul a adus clienți noi în magazin.", createdAt: "2026-11-15T10:00:00Z" },
  { id: "rv-02", offerId: "of-01", fromUserId: "cr-01", toUserId: "bz-01", rating: 5, text: "Brief clar, plată sigură și oameni care știu ce vând.", createdAt: "2026-11-15T12:30:00Z" },
  { id: "rv-03", offerId: "of-02", fromUserId: "bz-03", toUserId: "cr-10", rating: 4, text: "Postare frumoasă și sinceră; ne-am fi dorit și o poveste în aceeași zi.", createdAt: "2026-11-20T09:00:00Z" },
  { id: "rv-04", offerId: "of-02", fromUserId: "cr-10", toUserId: "bz-03", rating: 5, text: "Produs bun și reguli clare despre ce nu avem voie să promitem.", createdAt: "2026-11-20T11:15:00Z" },
]);

/**
 * of-01: a reel on Instagram by cr-01 (15,400 followers). Reach ≈ 5.5–6.4% of followers and ~2,500–3,000 views,
 * per docs/MARKET.md (Socialinsider reach rate 10–50k = 5.50%; ~2,460 views per Reel at 10–50k).
 * 30d via computeKpi(950, …): cost per sale 67.86 lei · cost per interaction 2.78 lei · CPM 318.79 lei.
 */
export const DEMO_COLLAB_METRICS = z.array(CollabMetrics).parse([
  { at: "24h", views: 1_180, reach: 610, likes: 98, comments: 19, shares: 9, saves: 14, linkClicks: 37, codeSales: 3 },
  { at: "7d", views: 2_540, reach: 850, likes: 201, comments: 34, shares: 22, saves: 31, linkClicks: 96, codeSales: 10 },
  { at: "30d", views: 2_980, reach: 960, likes: 236, comments: 41, shares: 27, saves: 38, linkClicks: 118, codeSales: 14 },
]);

/** Daily views for the 7-day chart (demo-only shape). Day 1 = the 24h checkpoint; the sum = the 7d checkpoint. */
export type DailyViews = { date: string; views: number };

export const DEMO_COLLAB_DAILY_VIEWS: DailyViews[] = [
  { date: "2026-11-07", views: 1_180 },
  { date: "2026-11-08", views: 520 },
  { date: "2026-11-09", views: 290 },
  { date: "2026-11-10", views: 190 },
  { date: "2026-11-11", views: 150 },
  { date: "2026-11-12", views: 120 },
  { date: "2026-11-13", views: 90 },
];

/** Paid-ads CPM in Romania, from docs/MARKET.md (sourced). TikTok left out: its source is marked weak there. */
export const CPM_BENCHMARKS = z.array(CpmBenchmark).parse([
  { platform: "instagram", cpmLei: 27, sourceUrl: "https://lebesgue.io/facebook-ads/facebook-cpm-by-country", retrievedAt: "2026-12-12" },
  { platform: "facebook", cpmLei: 27, sourceUrl: "https://lebesgue.io/facebook-ads/facebook-cpm-by-country", retrievedAt: "2026-12-12" },
  { platform: "youtube", cpmLei: 17, sourceUrl: "https://megadigital.ai/en/blog/youtube-ad-benchmarks/", retrievedAt: "2026-12-12" },
]);
