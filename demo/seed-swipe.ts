/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 * Part of the seed for the "Afaceri / Cereri / Creatori" screens (src/ui/swipe/):
 * more open briefs, each business's average basket and every creator's past collaborations with results.
 * Revenue is never typed in: it is code sales × the business's average basket (src/ui/swipe/logic.ts).
 */
import { z } from "zod";
import { Brief, type Deliverable, type Platform } from "../contract/domain";

const botosani = { city: "Botoșani", country: "RO" };

/** Open briefs besides demo/seed.ts → BRIEFS, so a creator sees a real list. */
export const EXTRA_BRIEFS = z.array(Brief).parse([
  { id: "bx-01", businessId: "bz-02", createdAt: "2026-12-11T08:00:00Z", idea: "Clipuri UGC cu băuturile de iarnă, filmate dimineața în cafenea, pentru reclame pe Instagram.", niche: "food-drinks", deliverables: ["ugc", "story"], seeking: ["creator"], platforms: ["instagram"], budget: { min: 400, max: 900 }, reach: "local", location: botosani, isPublic: true },
  { id: "bx-02", businessId: "bz-09", createdAt: "2026-12-11T10:30:00Z", idea: "Turneu de fotbal pe consolă vineri seara: un reel cu atmosfera și premiile, ca să vină lume din oraș.", niche: "gaming", deliverables: ["reel-short-video"], seeking: ["creator"], platforms: ["tiktok", "instagram"], budget: { min: 300, max: 800 }, reach: "local", location: botosani, isPublic: true },
  { id: "bx-03", businessId: "bz-05", createdAt: "2026-12-09T09:15:00Z", idea: "Clipuri UGC cu păturile și pernele noi în casa ta, lumină naturală, fără regie.", niche: "home-living", deliverables: ["ugc"], seeking: ["creator"], platforms: ["instagram"], budget: { min: 500, max: 1_200 }, reach: "national", isPublic: true },
  { id: "bx-04", businessId: "bz-03", createdAt: "2026-12-10T14:00:00Z", idea: "Rutina de seară cu serul nou: un reel sincer, fără promisiuni medicale.", niche: "beauty", deliverables: ["reel-short-video"], seeking: ["creator"], platforms: ["tiktok", "instagram"], budget: { min: 800, max: 2_000 }, reach: "national", isPublic: true },
  { id: "bx-05", businessId: "bz-08", createdAt: "2026-12-07T11:00:00Z", idea: "City break de 3 zile în Brașov: reel cu traseul și cazarea, cu linkul de rezervare.", niche: "travel", deliverables: ["reel-short-video", "post"], seeking: ["creator"], platforms: ["instagram", "tiktok"], budget: { min: 1_000, max: 2_500 }, reach: "national", isPublic: true },
  { id: "bx-06", businessId: "bz-06", createdAt: "2026-12-06T16:00:00Z", idea: "Recenzie lungă a căștilor noi după două săptămâni de folosit, plus un clip scurt.", niche: "tech", deliverables: ["long-video", "reel-short-video"], seeking: ["creator"], platforms: ["youtube", "tiktok"], budget: { min: 1_500, max: 4_000 }, reach: "national", isPublic: true },
  { id: "bx-07", businessId: "bz-07", createdAt: "2026-12-08T18:00:00Z", idea: "Seară de house în club, sâmbătă: căutăm un DJ pentru 3 ore și un clip cu atmosfera.", niche: "music", deliverables: ["live-set"], seeking: ["artist"], platforms: ["instagram"], budget: { min: 1_000, max: 2_500 }, reach: "local", location: { city: "Timișoara", country: "RO" }, isPublic: true },
  { id: "bx-08", businessId: "bz-10", createdAt: "2026-12-05T09:00:00Z", idea: "Jucării din lemn în joaca de zi cu zi: postări și UGC cu copiii, natural.", niche: "parenting", deliverables: ["post", "ugc"], seeking: ["creator"], platforms: ["instagram"], budget: { min: 600, max: 1_800 }, reach: "international", isPublic: true },
  { id: "bx-09", businessId: "bz-01", createdAt: "2026-12-11T15:00:00Z", idea: "UGC cu perechile de alergare, purtate în oraș, pentru reclamele din ianuarie.", niche: "sneakers-streetwear", deliverables: ["ugc"], seeking: ["creator"], platforms: ["instagram", "tiktok"], budget: { min: 400, max: 1_000 }, reach: "local", location: botosani, isPublic: true },
  { id: "bx-10", businessId: "bz-02", createdAt: "2026-12-11T12:00:00Z", idea: "O zi de filmare pentru meniul de iarnă: 5 clipuri scurte pentru reclame.", niche: "food-drinks", deliverables: ["video-shoot"], seeking: ["videographer"], platforms: ["instagram", "facebook"], budget: { min: 700, max: 1_500 }, reach: "local", location: botosani, isPublic: true },
]);

/** Average order value per business, in lei, as the business declares it. Turns code sales into revenue. */
export const AVERAGE_BASKET: Record<string, number> = {
  "Pasul Sneakers": 420,
  "Cafeneaua din Centrul Vechi": 28,
  "Lumina Skin": 140,
  "Atlas Fit Studio": 180,
  "Cuib Living": 260,
  "Pixel Nord": 900,
  "Ritm pe Bega": 60,
  "Hoinar Travel": 1_500,
  "Arena Joc": 45,
  "Mica Pădure": 120,
  // Fictional businesses outside the demo list.
  "Talpa Albă Iași": 380,
  "Atelier Stradal": 220,
  "Alergăm prin Moldova": 300,
  "Bistroul Verde": 55,
  "Salonul Mărgăritar": 160,
  "Bol Proteic": 110,
};

export type PastCollab = {
  id: string;
  creatorId: string;
  businessName: string;
  deliverable: Deliverable;
  platform: Platform;
  date: string;
  /** What the business paid the creator, in lei (commission excluded). */
  costLei: number;
  views: number;
  /** Sales made with the collaboration's discount code or tracking link. */
  codeSales: number;
};

type Row = [string, string, Deliverable, Platform, string, number, number, number];

/** [creator, business, deliverable, platform, date, cost, views, code sales]. pc-01 = of-01, pc-19 = of-02. */
const ROWS: Row[] = [
  ["cr-01", "Pasul Sneakers", "reel-short-video", "instagram", "2026-11-08", 950, 2_980, 14],
  ["cr-01", "Talpa Albă Iași", "post", "instagram", "2026-09-20", 850, 2_100, 6],
  ["cr-01", "Cafeneaua din Centrul Vechi", "reel-short-video", "tiktok", "2026-10-12", 900, 6_400, 41],
  ["cr-02", "Atelier Stradal", "reel-short-video", "tiktok", "2026-10-03", 700, 5_200, 11],
  ["cr-02", "Talpa Albă Iași", "ugc", "instagram", "2026-11-21", 620, 1_800, 5],
  ["cr-03", "Arena Joc", "reel-short-video", "tiktok", "2026-10-25", 1_250, 14_800, 38],
  ["cr-03", "Pasul Sneakers", "post", "instagram", "2026-09-14", 900, 1_900, 4],
  ["cr-03", "Ritm pe Bega", "reel-short-video", "tiktok", "2026-08-30", 1_250, 11_200, 27],
  ["cr-05", "Atlas Fit Studio", "reel-short-video", "instagram", "2026-10-18", 1_900, 9_100, 9],
  ["cr-05", "Pasul Sneakers", "post", "instagram", "2026-07-12", 1_500, 7_400, 7],
  ["cr-05", "Alergăm prin Moldova", "reel-short-video", "tiktok", "2026-11-02", 1_900, 12_800, 12],
  ["cr-08", "Atelier Stradal", "story", "instagram", "2026-11-10", 400, 2_300, 6],
  ["cr-08", "Lumina Skin", "post", "instagram", "2026-10-05", 520, 2_600, 9],
  ["cr-08", "Pasul Sneakers", "reel-short-video", "tiktok", "2026-11-28", 650, 4_100, 8],
  ["cr-22", "Talpa Albă Iași", "reel-short-video", "instagram", "2026-10-22", 1_100, 3_600, 7],
  ["cr-22", "Pasul Sneakers", "post", "instagram", "2026-08-19", 900, 2_400, 3],
  ["cr-04", "Cafeneaua din Centrul Vechi", "post", "instagram", "2026-11-15", 350, 1_700, 34],
  ["cr-04", "Bistroul Verde", "reel-short-video", "instagram", "2026-10-09", 420, 2_300, 19],
  ["cr-10", "Lumina Skin", "post", "instagram", "2026-11-18", 1_800, 7_900, 21],
  ["cr-10", "Salonul Mărgăritar", "reel-short-video", "instagram", "2026-09-27", 2_200, 11_800, 18],
  ["cr-11", "Atlas Fit Studio", "ugc", "tiktok", "2026-11-06", 1_100, 9_800, 14],
  ["cr-11", "Bol Proteic", "reel-short-video", "tiktok", "2026-10-11", 1_500, 16_400, 29],
  ["cr-12", "Pixel Nord", "long-video", "youtube", "2026-10-30", 2_000, 18_500, 6],
  ["cr-14", "Hoinar Travel", "reel-short-video", "instagram", "2026-09-08", 1_200, 6_100, 2],
  ["cr-16", "Ritm pe Bega", "reel-short-video", "tiktok", "2026-11-01", 2_400, 31_000, 44],
  ["cr-18", "Cuib Living", "ugc", "instagram", "2026-11-12", 1_200, 5_400, 11],
  ["cr-21", "Lumina Skin", "reel-short-video", "instagram", "2026-11-25", 1_950, 10_400, 16],
  ["cr-26", "Hoinar Travel", "reel-short-video", "instagram", "2026-10-02", 2_100, 14_200, 3],
  ["cr-29", "Mica Pădure", "post", "instagram", "2026-10-20", 780, 3_900, 15],
];

export const PAST_COLLABS: PastCollab[] = ROWS.map(([creatorId, businessName, deliverable, platform, date, costLei, views, codeSales], i) => ({
  id: `pc-${String(i + 1).padStart(2, "0")}`,
  creatorId,
  businessName,
  deliverable,
  platform,
  date,
  costLei,
  views,
  codeSales,
}));

export type SwipeStatus = "pending" | "accepted" | "declined";

/** Requests already waiting when the demo starts: Pasul Sneakers (bz-01) has 4 new ones for the winter launch. */
export const SEED_REQUESTS: { id: string; briefId: string; creatorId: string; deliverable: Deliverable; priceLei: number; status: SwipeStatus; createdAt: string }[] = [
  { id: "rq-01", briefId: "br-01", creatorId: "cr-08", deliverable: "reel-short-video", priceLei: 650, status: "pending", createdAt: "2026-12-12T10:20:00Z" },
  { id: "rq-02", briefId: "br-01", creatorId: "cr-03", deliverable: "reel-short-video", priceLei: 1_250, status: "pending", createdAt: "2026-12-12T09:55:00Z" },
  { id: "rq-03", briefId: "br-01", creatorId: "cr-22", deliverable: "reel-short-video", priceLei: 1_100, status: "pending", createdAt: "2026-12-12T09:40:00Z" },
  { id: "rq-04", briefId: "br-01", creatorId: "cr-09", deliverable: "reel-short-video", priceLei: 500, status: "pending", createdAt: "2026-12-12T09:31:00Z" },
  { id: "rq-05", briefId: "br-01", creatorId: "cr-01", deliverable: "reel-short-video", priceLei: 1_000, status: "accepted", createdAt: "2026-12-12T09:10:00Z" },
  { id: "rq-06", briefId: "br-01", creatorId: "cr-05", deliverable: "reel-short-video", priceLei: 1_900, status: "declined", createdAt: "2026-12-12T09:05:00Z" },
  { id: "rq-07", briefId: "bx-03", creatorId: "cr-02", deliverable: "ugc", priceLei: 620, status: "pending", createdAt: "2026-12-11T18:00:00Z" },
];
