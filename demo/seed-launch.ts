/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 * Part of the seed (import from `demo/seed.ts`): artists, events and the winter-launch campaign of bz-01.
 */
import { z } from "zod";
import { RatingSummary } from "../contract/domain";
import { ArtistProfile } from "../contract/artist";
import { EventProfile } from "../contract/event";
import { Allocation, Campaign } from "../contract/offers";
import { PrecheckRequest, PrecheckResult } from "../contract/style";

const botosani = { city: "Botoșani", country: "RO" };

export const ARTISTS = z.array(ArtistProfile).parse([
  {
    id: "ar-01", role: "artist", displayName: "DJ Albastru", kind: "dj", genres: ["house", "electronic"], location: botosani, travelRadiusKm: 100,
    deliverables: [{ deliverable: "live-set", priceFrom: 1_500 }, { deliverable: "appearance", priceFrom: 800 }, { deliverable: "product-placement", priceFrom: 600 }],
    bookedDates: ["2026-12-31"], platforms: [{ platform: "instagram", followers: 6_800 }, { platform: "tiktok", followers: 4_200 }],
    samples: ["https://example.com/ar-01/set-iarna", "https://example.com/ar-01/lansare-magazin"],
    bio: "DJ house din Botoșani. Seturi de club, lansări în magazine și petreceri private.",
  },
  {
    id: "ar-02", role: "artist", displayName: "Trupa Fereastra", kind: "band", genres: ["rock", "pop"], location: { city: "Iași", country: "RO" }, travelRadiusKm: 200,
    deliverables: [{ deliverable: "live-set", priceFrom: 2_500 }, { deliverable: "jingle-license", priceFrom: 1_200 }],
    bookedDates: ["2026-12-19"], platforms: [{ platform: "youtube", followers: 3_900 }, { platform: "instagram", followers: 5_100 }],
    samples: ["https://example.com/ar-02/live"],
    bio: "Patru prieteni din Iași, pop-rock cântat live la evenimente și festivaluri mici.",
  },
  {
    id: "ar-03", role: "artist", displayName: "Ilona Crăciun", kind: "solo", genres: ["jazz", "pop"], location: { city: "Cluj-Napoca", country: "RO" }, travelRadiusKm: 300,
    deliverables: [{ deliverable: "live-set", priceFrom: 1_800 }, { deliverable: "jingle-license", priceFrom: 900 }, { deliverable: "appearance", priceFrom: 700 }],
    platforms: [{ platform: "instagram", followers: 11_200 }], samples: ["https://example.com/ar-03/acustic"],
    bio: "Voce și pian, seturi acustice pentru lansări și seri liniștite.",
  },
]);

export const ARTIST_RATINGS = z.record(z.string(), RatingSummary).parse({
  "ar-01": { average: 4.8, count: 11 }, "ar-02": { average: 4.6, count: 7 }, "ar-03": { average: null, count: 0 },
});

/** The demo launch itself is bz-01's brief (br-01), not an event profile. Events are clubs/festivals selling sponsorship. */
export const DEMO_LAUNCH_DATE = "2026-12-19";

export const EVENTS = z.array(EventProfile).parse([
  {
    id: "ev-01", role: "event", name: "Noaptea House din Centrul Vechi", kind: "club", date: "2027-01-23", location: botosani,
    expectedAudience: 350, niches: ["music", "local-life"], seeking: ["artist", "videographer"],
    sponsorPackages: [
      { name: "Partener principal", priceLei: 1_500, includes: ["Logo pe scenă și pe bilete", "5 invitații", "Mențiune în clipul de după eveniment"] },
      { name: "Partener de bar", priceLei: 700, includes: ["Produsul la bar toată seara", "Mențiune în postarea evenimentului"] },
    ],
    bio: "Seară de club cu DJ locali, într-un spațiu de din Centrul Vechi.",
  },
]);

/**
 * The live demo: 3 creators + the DJ for br-01, budget 3,000 lei (free plan, 10% commission on top).
 * 700 + 650 + 500 + 900 = 2,750 lei + 275 commission = 3,025 lei → over budget.
 */
export const DEMO_CAMPAIGN = Campaign.parse({
  id: "cp-01", briefId: "br-01", businessId: "bz-01", name: "Lansare colecția de iarnă", budgetLei: 3_000,
  allocations: [
    { creatorId: "cr-02", deliverable: "reel-short-video", amountLei: 700, source: "ai" },
    { creatorId: "cr-08", deliverable: "reel-short-video", amountLei: 650, source: "ai" },
    { creatorId: "cr-09", deliverable: "reel-short-video", amountLei: 500, source: "ai" },
    { creatorId: "ar-01", deliverable: "live-set", amountLei: 900, source: "ai" },
  ],
  offerIds: [],
  createdAt: "2026-12-12T09:05:00Z",
});

/**
 * The fix the app proposes: 470 lei for the third creator → 2,730 + 273 = 2,992 lei, within 3,000.
 * (480 lei would still cost 3,003 lei: commission is rounded per offer. 477 lei is the highest amount that fits.)
 * 470 is inside cr-09's agent limits: 500 × (1 − 0.15) = 425 lei floor.
 */
export const DEMO_CAMPAIGN_FIX = Allocation.parse({ creatorId: "cr-09", deliverable: "reel-short-video", amountLei: 470, source: "manual" });

export const DEMO_CAMPAIGN_FIXED = Campaign.parse({
  ...DEMO_CAMPAIGN,
  allocations: DEMO_CAMPAIGN.allocations.map((a) => (a.creatorId === DEMO_CAMPAIGN_FIX.creatorId ? DEMO_CAMPAIGN_FIX : a)),
});

/**
 * M6 pre-post check in the demo: cr-02 uploads her caption before delivering (cover image added live in the app).
 * `failing` misses the ad mark; `fixed` passes. The results are the rule-based answers against bz-01's style profile
 * (fallback when the AI is offline).
 */
const failingCaption =
  "Colecția de iarnă a ajuns la Pasul Sneakers! Perechi originale, direct din magazinul din Botoșani. Cu codul PASUL-BIANCA10 aveți 10% reducere la lansare, sâmbătă, 19 decembrie.";

const checks = (adMarkOk: boolean) => [
  { kind: "mustSay" as const, label: "Mesaje obligatorii: produse originale, Botoșani, codul de reducere", ok: true },
  { kind: "neverSay" as const, label: "Fără „cel mai ieftin din oraș”, „replică” sau „stoc nelimitat”", ok: true },
  adMarkOk
    ? { kind: "adMark" as const, label: "Marcaj de reclamă: „colaborare plătită” / #reclamă", ok: true }
    : { kind: "adMark" as const, label: "Marcaj de reclamă: „colaborare plătită” / #reclamă", ok: false, fix: "Adăugați „Colaborare plătită” la început și #reclamă la final." },
  { kind: "tone" as const, label: "Ton relaxat, ca între prieteni", ok: true },
  { kind: "colors" as const, label: "Culorile copertei: negru, alb cald, accent portocaliu", ok: true },
];

export const DEMO_PRECHECK = {
  creatorId: "cr-02",
  failing: PrecheckRequest.parse({ caption: failingCaption }),
  failingResult: PrecheckResult.parse({ ok: false, checks: checks(false), aiRunId: "seed" }),
  fixed: PrecheckRequest.parse({ caption: `Colaborare plătită cu Pasul Sneakers. ${failingCaption} #reclamă` }),
  fixedResult: PrecheckResult.parse({ ok: true, checks: checks(true), aiRunId: "seed" }),
};
