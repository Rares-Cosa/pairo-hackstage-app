/**
 * FICTIONAL test data (hackathon rule): no real people, shops or brands. Used by tests and by the demo reset
 * until `demo/seed.ts` lands in main. Prices stay inside the RO grid in docs/MARKET.md.
 */
import type { SeedData } from "./seed";

const RO = (city: string) => ({ city, country: "RO" });
const ig = (followers: number, engagementRate: number) => ({ platform: "instagram" as const, followers, engagementRate });
const tt = (followers: number, engagementRate: number) => ({ platform: "tiktok" as const, followers, engagementRate });

export const FIXTURE_SEED: SeedData = {
  businesses: [
    {
      id: "bz-01", role: "business", name: "Atelier Talpa (fictiv)", industry: "sneakers-streetwear", reach: "local",
      location: RO("Botoșani"), goals: ["sales", "product-launch"], budget: { min: 300, max: 900 }, plan: "free",
      email: "demo-firma@demo.collably.test", website: "https://atelier-talpa.example",
    },
  ],
  events: [
    {
      id: "ev-01", role: "event", name: "Lansare de iarnă (fictiv)", kind: "launch", date: "2026-12-20",
      location: RO("Botoșani"), expectedAudience: 150, niches: ["sneakers-streetwear"], seeking: ["artist", "creator"],
      sponsorPackages: [{ name: "Partener", priceLei: 1200, includes: ["Logo pe afiș", "Stand la intrare"] }],
    },
  ],
  creators: [
    {
      id: "cr-01", role: "creator", displayName: "Ana Pași", location: RO("Botoșani"), niches: ["sneakers-streetwear", "fashion"],
      platforms: [ig(15000, 0.045), tt(9000, 0.08)],
      deliverables: [{ deliverable: "reel-short-video", priceFrom: 650 }, { deliverable: "post", priceFrom: 500 }],
      audience: { ageRange: "18-24", womenShare: 0.55, topCities: ["Botoșani", "Iași"] },
      email: "demo-creator@demo.collably.test",
    },
    {
      id: "cr-02", role: "creator", displayName: "Radu Străzi", location: RO("Botoșani"), niches: ["sneakers-streetwear"],
      platforms: [ig(8000, 0.02)], deliverables: [{ deliverable: "reel-short-video", priceFrom: 400 }],
    },
    {
      id: "cr-03", role: "creator", displayName: "Ioana Look", location: RO("Botoșani"), niches: ["fashion", "beauty"],
      platforms: [ig(42000, 0.045)], deliverables: [{ deliverable: "reel-short-video", priceFrom: 1400 }],
    },
    {
      id: "cr-04", role: "creator", displayName: "Mihai Run", location: RO("Iași"), niches: ["sneakers-streetwear", "fitness"],
      platforms: [ig(22000, 0.08)], deliverables: [{ deliverable: "reel-short-video", priceFrom: 800 }],
    },
    {
      id: "cr-05", role: "creator", displayName: "Elena Glow", location: RO("București"), niches: ["beauty"],
      platforms: [tt(30000, 0.045)], deliverables: [{ deliverable: "post", priceFrom: 900 }],
    },
  ],
  artists: [
    {
      id: "ar-01", role: "artist", displayName: "DJ Nord (fictiv)", kind: "dj", genres: ["house", "hip-hop"],
      location: RO("Botoșani"), travelRadiusKm: 150, deliverables: [{ deliverable: "live-set", priceFrom: 700 }],
      bookedDates: ["2026-12-31"], platforms: [{ platform: "instagram", followers: 6000 }],
    },
    {
      id: "ar-02", role: "artist", displayName: "DJ Vest (fictiv)", kind: "dj", genres: ["techno"],
      location: RO("Cluj-Napoca"), travelRadiusKm: 100, deliverables: [{ deliverable: "live-set", priceFrom: 1500 }],
    },
  ],
  videographers: [
    {
      id: "vg-01", role: "videographer", displayName: "Cadru Bun (fictiv)", location: RO("Botoșani"), travelRadiusKm: 80,
      specialties: ["product", "ad-clips"], equipment: "camera", prices: { perClip: 600, halfDay: 900, fullDay: 1600 },
      deliveryDays: 5, niches: ["sneakers-streetwear"],
    },
  ],
  briefs: [
    {
      id: "br-01", businessId: "bz-01", idea: "Lansăm colecția de iarnă și vrem reels în Botoșani plus un DJ la lansare.",
      niche: "sneakers-streetwear", deliverables: ["reel-short-video", "live-set"], seeking: ["creator", "artist"],
      platforms: ["instagram", "tiktok"], budget: { min: 300, max: 900 }, reach: "local", location: RO("Botoșani"),
      isPublic: true, createdAt: "2026-12-01T09:00:00.000Z",
    },
  ],
  offers: [
    {
      id: "of-01", briefId: "br-01", businessId: "bz-01", creatorId: "cr-02", deliverable: "reel-short-video",
      amount: 400, commission: 40, businessTotal: 440, deadline: "2026-12-05", usageRights: true, message: "",
      status: "released", campaignId: null, discountCode: "TALPA-RADU10", trackingSlug: "radu-k3p9",
      history: [
        { status: "sent", at: "2026-12-01T10:00:00.000Z", by: "business" },
        { status: "accepted", at: "2026-12-01T12:00:00.000Z", by: "creator" },
        { status: "paid_held", at: "2026-12-01T12:10:00.000Z", by: "business" },
        { status: "delivered", at: "2026-12-03T15:00:00.000Z", by: "creator" },
        { status: "released", at: "2026-12-04T09:00:00.000Z", by: "business" },
      ],
    },
  ],
  reviews: [
    { offerId: "of-01", from: "business", rating: 5, text: "Livrat la timp." },
    { offerId: "of-01", from: "creator", rating: 4, text: "" },
  ],
  metrics: [
    { offerId: "of-01", at: "24h", views: 1800, reach: 1500, likes: 140, comments: 12, shares: 6, saves: 9, linkClicks: 30, codeSales: 2 },
    { offerId: "of-01", at: "7d", views: 3100, reach: 2600, likes: 230, comments: 19, shares: 11, saves: 17, linkClicks: 52, codeSales: 5 },
  ],
};
