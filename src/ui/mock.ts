/**
 * FICTIONAL demo data for the UI mock mode (hackathon rule: no real people, companies or brands).
 * Profiles, briefs, offers, KPI, insight, style and the demo campaign come from the real seed (demo/seed.ts);
 * only what the api computes (ranked matches, style fit reasons) is written here, from that seed.
 */
import type { z } from "zod";
import type { CreatorPublic, Match } from "@contract/domain";
import type { StyleFit } from "@contract/style";
import {
  ARTISTS,
  BRIEFS,
  BUSINESS_INSIGHTS,
  BUSINESSES,
  CPM_BENCHMARKS,
  CREATOR_RATINGS,
  CREATORS as SEED_CREATORS,
  DEMO_CAMPAIGN,
  DEMO_COLLAB_DAILY_VIEWS,
  DEMO_COLLAB_METRICS,
  DEMO_LAUNCH_DATE,
  DEMO_PRECHECK,
  OFFERS,
  STYLE_PROFILES,
  VIDEOGRAPHERS,
} from "../../demo/seed";

type In<T extends z.ZodType> = z.input<T>;

function pick<T>(item: T | undefined, what: string): T {
  if (item === undefined) throw new Error(`demo seed is missing ${what}`);
  return item;
}

export const BUSINESS = pick(BUSINESSES.find((b) => b.id === "bz-01"), "bz-01");
export const INSIGHT = pick(BUSINESS_INSIGHTS.find((i) => i.businessId === BUSINESS.id), "insight bz-01");
export const BRAND_STYLE = pick(STYLE_PROFILES.find((s) => s.ownerId === BUSINESS.id), "style bz-01");
export const SEED_BRIEFS = BRIEFS.filter((b) => b.businessId === BUSINESS.id);
export const FINISHED_OFFER = pick(OFFERS.find((o) => o.id === "of-01"), "of-01");
export const FINISHED_METRICS = DEMO_COLLAB_METRICS;
export const FINISHED_DAILY_VIEWS = DEMO_COLLAB_DAILY_VIEWS.map((d) => d.views);
export const BENCHMARKS = CPM_BENCHMARKS;
export { ARTISTS, DEMO_CAMPAIGN, DEMO_LAUNCH_DATE, DEMO_PRECHECK, VIDEOGRAPHERS };

export const CREATORS: In<typeof CreatorPublic>[] = SEED_CREATORS.map((c) => ({
  ...c,
  rating: CREATOR_RATINGS[c.id] ?? { average: null, count: 0 },
}));

export const STYLE_FITS: Record<string, In<typeof StyleFit>> = {
  "cr-02": { score: 86, reasons: ["Ton relaxat și jucăuș, ca al magazinului", "Accente calde în paletă"] },
  "cr-08": { score: 84, reasons: ["Aceleași culori: alb, bej, portocaliu", "Clipuri în magazin, cu text pe ecran"] },
  "cr-09": { score: 78, reasons: ["Cadre de aproape pe produs"], risk: "Mai puțină față în cadru" },
  "cr-01": { score: 88, reasons: ["Paletă aproape identică cu brandul", "Ton modern, direct"], risk: "Muzică de trend: verificați drepturile pentru reclame" },
  "cr-03": { score: 74, reasons: ["Ritm energic, cu muzică"], risk: "Paletă mai rece decât a brandului" },
  "cr-05": { score: 60, reasons: ["Estetică sportivă îngrijită"], risk: "Ton mai serios decât al brandului" },
  "vg-01": { score: 81, reasons: ["Stil curat de produs", "Text pe ecran, ca în postările brandului"] },
};

/** Socialinsider reach rate for 10–50k followers (docs/MARKET.md). */
const REACH_RATE = 0.055;

function creatorMatch(id: string, score: number, reasons: string[], overBudget = false): In<typeof Match> {
  const c = pick(SEED_CREATORS.find((item) => item.id === id), id);
  const reel = c.deliverables.find((d) => d.deliverable === "reel-short-video") ?? c.deliverables[0];
  return {
    creatorId: id,
    deliverable: reel?.deliverable ?? "reel-short-video",
    score,
    reasons,
    price: reel?.priceFrom ?? 0,
    overBudget,
    engagementRate: Math.max(...c.platforms.map((p) => p.engagementRate)),
    estimatedViews: Math.round(Math.max(...c.platforms.map((p) => p.followers)) * REACH_RATE),
    styleScore: STYLE_FITS[id]?.score ?? null,
    palette: STYLE_PROFILES.find((s) => s.ownerId === id)?.palette ?? [],
  };
}

/** Ranked matches for br-01 ("3 reeluri + un DJ house la lansare", 3.000 lei). */
export const MATCHES: In<typeof Match>[] = [
  creatorMatch("cr-02", 93, ["Engagement 8,3 % pe TikTok, cel mai mare din oraș", "Public de 18–24 de ani, ca persona «Andrei, student»", "Tot în Botoșani"]),
  creatorMatch("cr-08", 90, ["Engagement 6,9 % pe TikTok", "Modă și sneakers, ca magazinul", "Tot în Botoșani"]),
  creatorMatch("cr-09", 87, ["Engagement 8,1 %, unboxing-uri de sneakers", "Cel mai mic preț pentru un reel", "Tot în Botoșani"]),
  creatorMatch("cr-01", 85, ["Engagement 7,1 % pe TikTok", "Sneakers și streetwear", "A mai lucrat cu Pasul Sneakers"]),
  creatorMatch("cr-03", 81, ["22.300 de urmăritori pe TikTok, 6,1 % engagement", "Clipuri cu muzică, bune pentru lansare"]),
  creatorMatch("cr-05", 70, ["31.500 de urmăritori pe Instagram", "Engagement mai mic: 3,4 %"], true),
  {
    creatorId: "vg-01",
    partyRole: "videographer",
    deliverable: "video-shoot",
    score: 80,
    reasons: ["Clipuri de produs pentru magazine", "Livrează în 4 zile", "Lucrează în Botoșani"],
    price: 450,
    overBudget: false,
    styleScore: STYLE_FITS["vg-01"]?.score ?? null,
    palette: STYLE_PROFILES.find((s) => s.ownerId === "vg-01")?.palette ?? [],
  },
  { creatorId: "ar-01", partyRole: "artist", deliverable: "live-set", score: 89, reasons: ["DJ house din Botoșani", "Liber pe 19 decembrie", "Acceptă seturi scurte la lansări"], price: 1500, overBudget: false, estimatedViews: 374 },
  { creatorId: "ar-02", partyRole: "artist", deliverable: "live-set", score: 58, reasons: ["Trupă pop-rock din Iași", "Ocupată pe 19 decembrie"], price: 2500, overBudget: true },
];
