/**
 * FICTIONAL demo fixtures for the UI mock mode (hackathon rule: no real people, companies or brands).
 * Names, prices and ids follow demo/seed.ts where it already has them (bz-01, cr-0x, vg-01, of-01);
 * artists (ar-0x) and the event (ev-01) are placeholders until the seed adds them.
 * Every fixture is parsed with its contract schema before the UI sees it (src/ui/mock-server.ts).
 */
import type { z } from "zod";
import type { BusinessProfile, CreatorPublic, Match } from "@contract/domain";
import type { ArtistProfile } from "@contract/artist";
import type { BusinessInsight } from "@contract/insight";
import type { StyleFit, StyleProfile } from "@contract/style";
import type { VideographerProfile } from "@contract/videographer";
import type { Offer } from "@contract/offers";
import type { CollabMetrics, CpmBenchmark } from "@contract/collabs";

type In<T extends z.ZodType> = z.input<T>;

const bacau = { city: "Bacău", country: "RO" };
const R = "reel-short-video";

export const BUSINESS: In<typeof BusinessProfile> = {
  id: "bz-01",
  role: "business",
  name: "Șiret Lab",
  industry: "sneakers-streetwear",
  reach: "local",
  location: bacau,
  goals: ["sales", "awareness"],
  budget: { min: 500, max: 1200 },
  plan: "free",
};

function creator(
  id: string,
  displayName: string,
  platforms: [In<typeof CreatorPublic>["platforms"][number]["platform"], number, number][],
  reel: number,
  rating: number | null,
  bio: string,
): In<typeof CreatorPublic> {
  return {
    id,
    role: "creator",
    displayName,
    location: bacau,
    platforms: platforms.map(([platform, followers, engagementRate]) => ({ platform, followers, engagementRate })),
    niches: ["sneakers-streetwear", "local-life"],
    deliverables: [
      { deliverable: R, priceFrom: reel },
      { deliverable: "story", priceFrom: Math.round(reel * 0.4) },
      { deliverable: "post", priceFrom: Math.round(reel * 0.85) },
    ],
    bio,
    audience: { ageRange: "18-24", womenShare: 0.4, topCities: ["Bacău", "Onești", "Iași"] },
    rating: { average: rating, count: rating === null ? 0 : 8 },
  };
}

export const CREATORS: In<typeof CreatorPublic>[] = [
  creator("cr-01", "Vlad Mocanu", [["instagram", 15400, 0.052], ["tiktok", 9800, 0.071]], 1000, 4.9, "Sneakers, ținute și locuri din Bacău."),
  creator("cr-02", "Bianca Toma", [["tiktok", 12600, 0.083], ["instagram", 8200, 0.074]], 950, 4.7, "Streetwear pentru fete, combinații simple."),
  creator("cr-03", "Cosmin Avram", [["tiktok", 22300, 0.061], ["instagram", 6100, 0.044]], 1250, 4.6, "Clipuri scurte din oraș, cu muzică."),
  creator("cr-09", "Paul Enache", [["tiktok", 5600, 0.081]], 480, null, "Unboxing-uri de sneakers și curățat perechi vechi."),
  creator("cr-05", "Matei Botezatu", [["instagram", 31500, 0.034], ["tiktok", 18000, 0.047]], 1900, 4.4, "Alergare, sală și sneakers de performanță."),
];

export const VIDEOGRAPHERS: In<typeof VideographerProfile>[] = [
  {
    id: "vg-01",
    role: "videographer",
    displayName: "Lucian Dumitrașcu",
    location: bacau,
    travelRadiusKm: 60,
    specialties: ["product", "ad-clips"],
    equipment: "camera",
    prices: { perClip: 450, halfDay: 900, fullDay: 1600 },
    deliveryDays: 4,
    niches: ["sneakers-streetwear", "fashion"],
    bio: "Filmez produse și clipuri scurte pentru magazine din Moldova.",
  },
];

export const ARTISTS: In<typeof ArtistProfile>[] = [
  {
    id: "ar-01",
    role: "artist",
    displayName: "DJ Alin Pricop",
    kind: "dj",
    genres: ["house", "hip-hop"],
    location: bacau,
    travelRadiusKm: 120,
    deliverables: [{ deliverable: "live-set", priceFrom: 1200 }, { deliverable: "appearance", priceFrom: 600 }],
    platforms: [{ platform: "instagram", followers: 7300 }],
    bio: "Seturi house și hip-hop pentru cluburi și lansări.",
  },
  {
    id: "ar-02",
    role: "artist",
    displayName: "Strada 9",
    kind: "band",
    genres: ["rock", "pop"],
    location: { city: "Iași", country: "RO" },
    travelRadiusKm: 200,
    deliverables: [{ deliverable: "live-set", priceFrom: 2500 }],
    bio: "Trupă de cover-uri pop-rock pentru evenimente.",
  },
];

const match = (m: In<typeof Match>) => m;

/** Ranked matches for the demo brief "3 reels + un DJ la lansare". */
export const MATCHES: In<typeof Match>[] = [
  match({ creatorId: "cr-01", deliverable: R, score: 92, reasons: ["Engagement 5,2 % pe Instagram, 7,1 % pe TikTok", "Sneakers și streetwear, ca magazinul", "Tot în Bacău"], price: 1000, overBudget: false, engagementRate: 0.071, estimatedViews: 847, styleScore: 87, palette: ["#1C1C1E", "#F2F2F2", "#E4572E"] }),
  match({ creatorId: "cr-02", deliverable: R, score: 89, reasons: ["Engagement 8,3 % pe TikTok", "Public de 18–24 de ani, ca persona «Andrei»", "Tot în Bacău"], price: 950, overBudget: false, engagementRate: 0.083, estimatedViews: 693, styleScore: 82, palette: ["#2B2B2B", "#F7D6E0", "#3A6EA5"] }),
  match({ creatorId: "cr-09", deliverable: R, score: 84, reasons: ["Unboxing-uri de sneakers", "Engagement 8,1 %", "Cel mai mic preț din listă"], price: 480, overBudget: false, engagementRate: 0.081, estimatedViews: 308, styleScore: 76, palette: ["#3B3B3B", "#E9E4DA", "#7A9E7E"] }),
  match({ creatorId: "cr-03", deliverable: R, score: 81, reasons: ["22.300 de urmăritori pe TikTok", "Clipuri cu muzică, potrivite pentru lansare"], price: 1250, overBudget: false, engagementRate: 0.061, estimatedViews: 1227, styleScore: 74, palette: ["#14213D", "#FCA311", "#E5E5E5"] }),
  match({ creatorId: "cr-05", deliverable: R, score: 72, reasons: ["31.500 de urmăritori pe Instagram", "Engagement mai mic: 3,4 %"], price: 1900, overBudget: true, engagementRate: 0.047, estimatedViews: 1733, styleScore: 61, palette: ["#0B132B", "#5BC0BE", "#FFFFFF"] }),
  match({ creatorId: "vg-01", partyRole: "videographer", deliverable: R, score: 80, reasons: ["Clipuri de produs pentru magazine", "Livrează în 4 zile", "Lucrează în Bacău"], price: 450, overBudget: false, styleScore: 80, palette: ["#111111", "#F5F5F5", "#D9480F"] }),
  match({ creatorId: "ar-01", partyRole: "artist", deliverable: "live-set", score: 88, reasons: ["DJ house și hip-hop", "Liber pe 20 decembrie", "Din Bacău"], price: 1200, overBudget: false, estimatedViews: 402 }),
  match({ creatorId: "ar-02", partyRole: "artist", deliverable: "live-set", score: 66, reasons: ["Trupă pentru evenimente", "Din Iași, la 130 km"], price: 2500, overBudget: true }),
];

export const STYLE_FITS: Record<string, In<typeof StyleFit>> = {
  "cr-01": { score: 87, reasons: ["Ton relaxat și modern, ca brandul", "Paletă apropiată: negru, alb, accente calde"], risk: "Folosește muzică de trend: verificați drepturile pentru reclame" },
  "cr-02": { score: 82, reasons: ["Ritm rapid, text pe ecran", "Ton jucăuș, ca al brandului"] },
  "cr-09": { score: 76, reasons: ["Cadre de aproape pe produs"], risk: "Fără față în cadru" },
  "cr-03": { score: 74, reasons: ["Ritm energic, muzică"], risk: "Paletă mai rece decât a brandului" },
  "cr-05": { score: 61, reasons: ["Estetică sportivă îngrijită"], risk: "Ton mai serios decât al brandului" },
  "vg-01": { score: 80, reasons: ["Stil curat de produs", "Text pe ecran, ca în postările brandului"] },
};

export const INSIGHT: In<typeof BusinessInsight> = {
  businessId: "bz-01",
  summary:
    "Magazin mic de sneakers din Bacău, apreciat pentru perechi originale și sfaturi bune de mărime. Clienții vin din recomandări, nu din online. Prezența pe rețele e slabă: postări rare și stoc neactualizat.",
  strengths: ["Produse originale, verificate", "Sfaturi bune de mărime și îngrijire", "Clienți care revin"],
  weaknesses: ["Instagram actualizat rar", "Mărimi mari (45+) epuizate des", "Prețuri percepute ca mari de studenți"],
  onlinePresenceScore: 38,
  ownEngagementRate: 0.0062,
  segments: ["Studenți 18–24 din Bacău", "Liceeni 16–18 cu părinții", "Colecționari din zona Bacău–Onești"],
  personas: [
    { name: "Andrei, student", ageRange: "18-24", city: "Bacău", platforms: ["instagram", "tiktok"], interests: ["sneakers", "baschet 3x3", "muzică urbană"], convincedBy: ["un creator local în care are încredere", "cod de reducere pentru studenți"], blockers: ["prețul fără reducere", "nu știe dacă are mărimea în stoc"] },
    { name: "Cristina, părinte", ageRange: "35-44", city: "Bacău", platforms: ["facebook", "instagram"], interests: ["cadouri pentru copii", "calitate", "magazine din oraș"], convincedBy: ["garanția că perechea e originală", "schimb ușor de mărime"], blockers: ["teama de produse false", "drumul până în centru"] },
  ],
  recommendation: { niches: ["sneakers-streetwear", "local-life", "fashion"], audience: "18–24, Bacău și Onești, interesați de streetwear", city: "Bacău", campaignTypes: ["local-collab-discount-code", "unboxing-review", "in-store-event"] },
  createdAt: "2026-12-01T09:00:00Z",
  aiRunId: "seed",
};

export const BRAND_STYLE: In<typeof StyleProfile> = {
  ownerType: "business",
  ownerId: "bz-01",
  palette: ["#1C1C1E", "#F4F1EC", "#E4572E", "#3A6EA5"],
  temperature: "warm",
  saturation: "vivid",
  tone: { formalRelaxed: 4, seriousPlayful: 4, minimalRich: 2, premiumAccessible: 4, calmEnergetic: 4, traditionalModern: 5 },
  description: "Un magazin de cartier pentru pasionați: direct, prietenos, fără pretenții.",
  fieldSources: { palette: "ai", tone: "confirmed" },
  confidence: { palette: 0.82 },
};

/** The finished collaboration of the demo (M5), as in demo/seed.ts. */
export const FINISHED_OFFER: In<typeof Offer> = {
  id: "of-01",
  businessId: "bz-01",
  creatorId: "cr-01",
  briefId: "br-05",
  deliverable: R,
  amount: 950,
  commission: 95,
  businessTotal: 1045,
  deadline: "2026-11-08",
  usageRights: true,
  message: "Reel de 30–45 de secunde în magazin, cu codul de reducere în descriere și marcajul «colaborare plătită».",
  status: "released",
  discountCode: "SIRET-VLAD10",
  trackingSlug: "vlad-siret-k4m9",
  history: [
    { status: "sent", at: "2026-11-02T09:15:00Z", by: "business" },
    { status: "accepted", at: "2026-11-02T14:40:00Z", by: "creator" },
    { status: "paid_held", at: "2026-11-03T10:05:00Z", by: "business" },
    { status: "delivered", at: "2026-11-07T17:30:00Z", by: "creator" },
    { status: "released", at: "2026-11-14T17:30:00Z", by: "system" },
  ],
};

export const FINISHED_METRICS: In<typeof CollabMetrics>[] = [
  { at: "24h", views: 1180, reach: 610, likes: 98, comments: 19, shares: 9, saves: 14, linkClicks: 37, codeSales: 3 },
  { at: "7d", views: 2540, reach: 850, likes: 201, comments: 34, shares: 22, saves: 31, linkClicks: 96, codeSales: 10 },
  { at: "30d", views: 2980, reach: 960, likes: 236, comments: 41, shares: 27, saves: 38, linkClicks: 118, codeSales: 14 },
];

/** Daily views for the 7-day chart (demo-only shape in demo/seed.ts; not in contract/ yet). */
export const FINISHED_DAILY_VIEWS = [1180, 520, 290, 190, 150, 120, 90];

/** Sourced in docs/MARKET.md (CPM and reach). */
export const BENCHMARKS: In<typeof CpmBenchmark>[] = [
  { platform: "instagram", cpmLei: 27, sourceUrl: "https://lebesgue.io/facebook-ads/facebook-cpm-by-country", retrievedAt: "2026-12-12" },
];
