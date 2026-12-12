/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 *
 * The single entry point for the seed: import everything from here (`demo/seed.ts`).
 * The data is split into seed-*.ts files next to it only to keep each file under 300 lines (AGENTS.md §5).
 * Every record is parsed with its contract schema when the module loads, so a bad record fails fast (and in seed.test.ts).
 * Ids are fixed and readable (cr-01, bz-01, vg-01, ar-01, ev-01, br-01, of-01, cp-01) so `api` and `ui` can rely on them.
 * Seeded users: userId = profileId (reviews use profile ids).
 * Prices follow the RO grid in docs/MARKET.md; reach and views follow its "CPM and reach" section.
 */
import { z } from "zod";
import {
  Brief,
  BusinessProfile,
  CreatorProfile,
  RatingSummary,
  type AgeRange,
  type Deliverable,
  type Niche,
  type Platform,
} from "../contract/domain";
import { VideographerProfile } from "../contract/videographer";
import { BusinessAgentRules, CreatorAgentRules } from "../contract/negotiation";
import { LoginRequest } from "../contract/api";
import type { SeedData } from "../src/api/seed";
import { ARTISTS, EVENTS } from "./seed-launch";
import { OFFERS, REVIEWS, DEMO_COLLAB_METRICS } from "./seed-collab";
import { BUSINESS_EXTRAS, demoCollabTerms, demoHandle } from "./seed-profile-links";

export { EMAIL_SKILLS, SHARED_EMAIL_RULES } from "./seed-skills";
export { STYLE_PROFILES } from "./seed-style";
export { BUSINESS_INSIGHTS, SHOP_REVIEWS, type ShopReview } from "./seed-insight";
export { OFFERS, REVIEWS, DEMO_COLLAB_METRICS, DEMO_COLLAB_DAILY_VIEWS, CPM_BENCHMARKS, type DailyViews } from "./seed-collab";
export { ARTISTS, ARTIST_RATINGS, EVENTS, DEMO_LAUNCH_DATE, DEMO_CAMPAIGN, DEMO_CAMPAIGN_FIX, DEMO_CAMPAIGN_FIXED, DEMO_PRECHECK } from "./seed-launch";

export const DEMO_BUSINESS_ID = "bz-01";
export const DEMO_BRIEF_ID = "br-01";
export const DEMO_CREATOR_ID = "cr-01";
export const DEMO_ARTIST_ID = "ar-01";
export const DEMO_VIDEO_BRIEF_ID = "br-02";
export const DEMO_COLLAB_OFFER_ID = "of-01";
export const DEMO_CAMPAIGN_ID = "cp-01";

// ── Price grid (docs/MARKET.md → "Rules for the repo"); tier = `creatorTier` of the biggest platform ──

/** Lei per deliverable for nano (< 10k) and micro (10k–100k). Post/story/UGC = the sourced grid; reel and long video "slightly above" (+20% on the top). */
export const PRICE_GRID = {
  nano: { base: { min: 300, max: 750 }, video: { min: 300, max: 900 } },
  micro: { base: { min: 750, max: 2_250 }, video: { min: 750, max: 2_700 } },
} as const;

export function priceRange(tier: "nano" | "micro", deliverable: Deliverable): { min: number; max: number } {
  const video = deliverable === "reel-short-video" || deliverable === "long-video";
  return video ? PRICE_GRID[tier].video : PRICE_GRID[tier].base;
}

// ── Creators (30) ─────────────────────────────────────────────────────────────

type Presence = [Platform, number, number];
type Prices = Partial<Record<Deliverable, number>>;

function creator(
  id: string,
  displayName: string,
  city: string,
  platforms: Presence[],
  niches: Niche[],
  prices: Prices,
  audience: [AgeRange, number, string[]],
  bio: string,
) {
  return {
    id,
    role: "creator" as const,
    displayName,
    location: { city, country: "RO" },
    platforms: platforms.map(([platform, followers, engagementRate]) => ({ platform, handle: demoHandle(displayName), followers, engagementRate })),
    niches,
    deliverables: Object.entries(prices).map(([deliverable, priceFrom]) => ({ deliverable, priceFrom })),
    bio,
    audience: { ageRange: audience[0], womenShare: audience[1], topCities: audience[2] },
    collabTerms: demoCollabTerms(Object.keys(prices), city, Number(id.slice(3))),
  };
}

const R = "reel-short-video";
const L = "long-video";

export const CREATORS = z.array(CreatorProfile).parse([
  // Botoșani — the demo city: sneakers-streetwear and local-life well represented. cr-02, cr-08, cr-09 = the launch campaign.
  creator("cr-01", "Vlad Mocanu", "Botoșani", [["instagram", 15_400, 0.052], ["tiktok", 9_800, 0.071]], ["sneakers-streetwear", "fashion", "local-life"], { post: 850, [R]: 1_000, ugc: 900 }, ["18-24", 0.38, ["Botoșani", "Onești", "Iași"]], "Sneakers, ținute și locuri din Botoșani. Recenzii sincere, filmate pe străzile orașului."),
  creator("cr-02", "Bianca Toma", "Botoșani", [["instagram", 8_200, 0.074], ["tiktok", 9_400, 0.083]], ["sneakers-streetwear", "fashion"], { post: 600, [R]: 700, ugc: 620 }, ["18-24", 0.61, ["Botoșani", "Roman", "Iași"]], "Streetwear pentru fete, combinații simple și perechi noi în fiecare lună."),
  creator("cr-03", "Cosmin Avram", "Botoșani", [["tiktok", 22_300, 0.061], ["instagram", 6_100, 0.044]], ["sneakers-streetwear", "local-life", "music"], { post: 900, [R]: 1_250 }, ["18-24", 0.35, ["Botoșani", "Onești", "Piatra Neamț"]], "Clipuri scurte din oraș: sneakers, concerte mici și oameni faini din Botoșani."),
  creator("cr-04", "Ilinca Pavel", "Botoșani", [["instagram", 4_300, 0.089]], ["local-life", "food-drinks"], { post: 350, story: 300, [R]: 420 }, ["25-34", 0.66, ["Botoșani", "Onești", "Comănești"]], "Unde mâncăm și ce facem în weekend prin Botoșani."),
  creator("cr-05", "Matei Botezatu", "Botoșani", [["instagram", 31_500, 0.034], ["tiktok", 18_000, 0.047]], ["sneakers-streetwear", "fitness"], { post: 1_500, [R]: 1_900 }, ["18-24", 0.29, ["Botoșani", "Iași", "București"]], "Alergare, sală și sneakers de performanță. Testez tot ce port."),
  creator("cr-06", "Daria Neculai", "Botoșani", [["instagram", 2_900, 0.093], ["tiktok", 3_400, 0.098]], ["beauty", "local-life"], { post: 320, story: 300, [R]: 380 }, ["25-34", 0.82, ["Botoșani", "Moinești", "Roman"]], "Machiaj de zi cu zi și saloane din Botoșani, fără filtre."),
  creator("cr-07", "Sebastian Grigoraș", "Botoșani", [["youtube", 7_800, 0.051], ["instagram", 3_200, 0.06]], ["gaming", "tech"], { [L]: 700, [R]: 450 }, ["18-24", 0.18, ["Botoșani", "Iași", "Suceava"]], "Jocuri, periferice și setup-uri cu buget mic."),
  creator("cr-08", "Alexia Murariu", "Botoșani", [["instagram", 9_100, 0.064], ["tiktok", 7_400, 0.069]], ["fashion", "sneakers-streetwear", "beauty"], { post: 520, story: 400, [R]: 650 }, ["18-24", 0.72, ["Botoșani", "Iași", "Onești"]], "Ținute de facultate, sneakers albi și sfaturi de stil pentru buget de student."),
  creator("cr-09", "Paul Enache", "Botoșani", [["tiktok", 5_600, 0.081]], ["sneakers-streetwear", "local-life"], { [R]: 500, ugc: 400 }, ["18-24", 0.41, ["Botoșani", "Onești", "Buhuși"]], "Unboxing-uri de sneakers și curățat perechi vechi."),
  // Other cities (cr-22, cr-20, cr-29 have Botoșani in their audience's top cities: a local Botoșani brief matches them too)
  creator("cr-10", "Irina Stoica", "București", [["instagram", 42_000, 0.031]], ["beauty", "fashion"], { post: 1_800, story: 900, [R]: 2_200 }, ["25-34", 0.88, ["București", "Ploiești", "Constanța"]], "Rutine de îngrijire și machiaj pentru piele sensibilă."),
  creator("cr-11", "Andreea Lazăr", "Cluj-Napoca", [["instagram", 18_700, 0.047], ["tiktok", 26_400, 0.055]], ["fitness", "food-drinks"], { post: 1_200, [R]: 1_500, ugc: 1_100 }, ["25-34", 0.74, ["Cluj-Napoca", "Oradea", "București"]], "Antrenamente acasă și rețete rapide cu multe proteine."),
  creator("cr-12", "Mihnea Dobre", "Iași", [["youtube", 24_000, 0.042]], ["tech", "gaming"], { [L]: 2_000, [R]: 1_100 }, ["25-34", 0.15, ["Iași", "București", "Cluj-Napoca"]], "Recenzii lungi de telefoane și laptopuri, testate o lună."),
  creator("cr-13", "Carla Munteanu", "Timișoara", [["instagram", 9_300, 0.066]], ["travel", "local-life"], { post: 650, story: 400, [R]: 780 }, ["25-34", 0.63, ["Timișoara", "Arad", "București"]], "City break-uri și locuri ascunse din Banat."),
  creator("cr-14", "Ștefan Oprea", "Brașov", [["instagram", 13_800, 0.049], ["tiktok", 9_100, 0.062]], ["travel", "fitness"], { post: 950, [R]: 1_200 }, ["25-34", 0.44, ["Brașov", "București", "Sibiu"]], "Trasee montane, alergare pe munte și echipament testat."),
  creator("cr-15", "Roxana Ilie", "Iași", [["instagram", 6_700, 0.072]], ["parenting", "home-living"], { post: 520, story: 350, ugc: 550 }, ["25-34", 0.91, ["Iași", "Botoșani", "Suceava"]], "Mamă de doi, casă mică, idei practice."),
  creator("cr-16", "Luca Marin", "Cluj-Napoca", [["tiktok", 47_800, 0.039]], ["music", "local-life"], { post: 1_700, [R]: 2_400 }, ["18-24", 0.52, ["Cluj-Napoca", "Timișoara", "București"]], "Concerte, studiouri și artiști locali la început de drum."),
  creator("cr-17", "Elena Văduva", "Constanța", [["instagram", 3_800, 0.085]], ["food-drinks", "local-life"], { post: 380, [R]: 450 }, ["25-34", 0.68, ["Constanța", "Mangalia", "București"]], "Bistrouri de pe litoral și ce merită gustat în afara sezonului."),
  creator("cr-18", "Teodora Sima", "Sibiu", [["instagram", 21_500, 0.043]], ["art-design", "home-living"], { post: 1_300, [R]: 1_600, ugc: 1_200 }, ["25-34", 0.79, ["Sibiu", "Cluj-Napoca", "București"]], "Ilustrație, ceramică și interioare calde."),
  creator("cr-19", "Gabriel Nistor", "București", [["tiktok", 16_200, 0.058]], ["gaming", "tech"], { [R]: 1_150, ugc: 900 }, ["18-24", 0.22, ["București", "Ploiești", "Pitești"]], "Jocuri indie și accesorii testate pe stream."),
  creator("cr-20", "Maria Achim", "Piatra Neamț", [["instagram", 7_900, 0.068]], ["parenting", "food-drinks"], { post: 600, [R]: 700 }, ["25-34", 0.86, ["Piatra Neamț", "Botoșani", "Roman"]], "Gătit cu copiii și ieșiri de familie prin Moldova."),
  creator("cr-21", "Rebeca Florea", "Oradea", [["instagram", 28_600, 0.036]], ["beauty"], { post: 1_600, story: 800, [R]: 1_950 }, ["25-34", 0.93, ["Oradea", "Cluj-Napoca", "Arad"]], "Unghii, păr și produse de îngrijire testate pe termen lung."),
  creator("cr-22", "Dragoș Petcu", "Iași", [["instagram", 12_400, 0.054]], ["sneakers-streetwear", "fashion"], { post: 900, [R]: 1_100 }, ["18-24", 0.33, ["Iași", "Botoșani", "Vaslui"]], "Colecționar de sneakers, drop-uri și curățare."),
  creator("cr-23", "Anca Iordache", "Brașov", [["youtube", 9_600, 0.054], ["instagram", 4_100, 0.067]], ["home-living", "art-design"], { [L]: 850, post: 500 }, ["35-44", 0.81, ["Brașov", "București", "Sibiu"]], "Renovări mici și mobilă recondiționată."),
  creator("cr-24", "Victor Manole", "Galați", [["instagram", 5_200, 0.077]], ["fitness", "local-life"], { post: 420, [R]: 520 }, ["25-34", 0.39, ["Galați", "Brăila", "Tecuci"]], "Antrenor personal, exerciții de 15 minute."),
  creator("cr-25", "Sonia Bălan", "Suceava", [["tiktok", 3_100, 0.094]], ["art-design", "music"], { [R]: 360, ugc: 330 }, ["18-24", 0.67, ["Suceava", "Iași", "Rădăuți"]], "Desen digital în timp real, pe muzică."),
  creator("cr-26", "Horia Cazacu", "Cluj-Napoca", [["instagram", 36_000, 0.033]], ["travel", "food-drinks"], { post: 1_700, [R]: 2_100 }, ["25-34", 0.48, ["Cluj-Napoca", "București", "Brașov"]], "Drumuri prin Transilvania și mâncare de casă."),
  creator("cr-27", "Bogdana Rădoi", "București", [["instagram", 1_900, 0.091]], ["fashion", "sneakers-streetwear"], { post: 300, [R]: 350, ugc: 320 }, ["18-24", 0.7, ["București", "Ploiești", "Botoșani"]], "Ținute din second-hand și o pereche de sneakers pentru orice."),
  creator("cr-28", "Emil Costache", "Ploiești", [["facebook", 14_000, 0.028], ["instagram", 5_000, 0.049]], ["local-life", "food-drinks"], { post: 800, [R]: 950 }, ["35-44", 0.55, ["Ploiești", "București", "Câmpina"]], "Ce se mai deschide în Ploiești și împrejurimi."),
  creator("cr-29", "Natalia Ursu", "Roman", [["instagram", 10_800, 0.061]], ["parenting", "beauty"], { post: 780, story: 750, [R]: 900 }, ["25-34", 0.89, ["Roman", "Botoșani", "Iași"]], "Îngrijire rapidă pentru mame ocupate."),
  creator("cr-30", "Ovidiu Pârvu", "Craiova", [["youtube", 41_000, 0.036], ["tiktok", 12_000, 0.05]], ["music", "gaming"], { [L]: 2_500, [R]: 1_600 }, ["18-24", 0.31, ["Craiova", "București", "Timișoara"]], "Producție muzicală pentru jocuri și cover-uri."),
]);

/** Average of the 1–5 star reviews per creator. Null average = no reviews yet (left out of the score). */
export const CREATOR_RATINGS = z.record(z.string(), RatingSummary).parse({
  "cr-01": { average: 4.9, count: 14 }, "cr-02": { average: 4.7, count: 9 }, "cr-03": { average: 4.6, count: 11 },
  "cr-04": { average: 4.8, count: 5 }, "cr-05": { average: 4.4, count: 18 }, "cr-06": { average: null, count: 0 },
  "cr-07": { average: 4.5, count: 3 }, "cr-08": { average: 4.8, count: 7 }, "cr-09": { average: null, count: 0 },
  "cr-10": { average: 4.6, count: 22 }, "cr-11": { average: 4.9, count: 16 }, "cr-12": { average: 4.3, count: 12 },
  "cr-13": { average: 4.7, count: 6 }, "cr-14": { average: 4.5, count: 8 }, "cr-15": { average: 5, count: 4 },
  "cr-16": { average: 4.2, count: 10 }, "cr-17": { average: 4.8, count: 2 }, "cr-18": { average: 4.9, count: 13 },
  "cr-19": { average: 4.1, count: 5 }, "cr-20": { average: 4.6, count: 3 }, "cr-21": { average: 4.7, count: 19 },
  "cr-22": { average: 4.4, count: 6 }, "cr-23": { average: 4.8, count: 4 }, "cr-24": { average: null, count: 0 },
  "cr-25": { average: null, count: 0 }, "cr-26": { average: 4.5, count: 15 }, "cr-27": { average: null, count: 0 },
  "cr-28": { average: 3.9, count: 7 }, "cr-29": { average: 4.7, count: 8 }, "cr-30": { average: 4.3, count: 9 },
});

// ── Businesses (10) ───────────────────────────────────────────────────────────

function business(id: string, name: string, industry: Niche, reach: "local" | "national" | "international", city: string, goals: string[], budget: [number, number], plan: "free" | "pro") {
  return { id, role: "business" as const, name, industry, reach, location: { city, country: "RO" }, goals, budget: { min: budget[0], max: budget[1] }, plan, ...BUSINESS_EXTRAS[id] };
}

export const BUSINESSES = z.array(BusinessProfile).parse([
  business("bz-01", "Pasul Sneakers", "sneakers-streetwear", "local", "Botoșani", ["product-launch", "sales"], [500, 3_000], "free"),
  business("bz-02", "Cafeneaua din Centrul Vechi", "food-drinks", "local", "Botoșani", ["content-production", "awareness"], [400, 1_800], "pro"),
  business("bz-03", "Lumina Skin", "beauty", "national", "București", ["product-launch", "sales"], [1_500, 4_000], "pro"),
  business("bz-04", "Atlas Fit Studio", "fitness", "local", "Cluj-Napoca", ["awareness", "sales"], [800, 2_000], "free"),
  business("bz-05", "Cuib Living", "home-living", "national", "Iași", ["sales"], [1_000, 3_000], "pro"),
  business("bz-06", "Pixel Nord", "tech", "national", "Cluj-Napoca", ["product-launch"], [1_500, 5_000], "free"),
  business("bz-07", "Ritm pe Bega", "music", "local", "Timișoara", ["event-promotion"], [700, 2_500], "free"),
  business("bz-08", "Hoinar Travel", "travel", "national", "Brașov", ["sales", "awareness"], [1_200, 3_500], "pro"),
  business("bz-09", "Arena Joc", "gaming", "local", "Botoșani", ["event-promotion", "awareness"], [300, 900], "free"),
  business("bz-10", "Mica Pădure", "parenting", "international", "Sibiu", ["sales", "content-production"], [800, 2_500], "free"),
]);

// ── Videographers (4): vg-01 in Botoșani, vg-02 reaches Botoșani from Iași (~130 km) ──

export const VIDEOGRAPHERS = z.array(VideographerProfile).parse([
  { id: "vg-01", role: "videographer", displayName: "Lucian Dumitrașcu", location: { city: "Botoșani", country: "RO" }, travelRadiusKm: 60, specialties: ["product", "ad-clips"], equipment: "camera", portfolio: [{ title: "Sneakers pe asfalt ud", url: "https://example.com/vg-01/sneakers" }, { title: "Meniul de toamnă, în 30 de secunde", url: "https://example.com/vg-01/meniu" }, { title: "Trei clipuri pentru reclame", url: "https://example.com/vg-01/reclame" }], prices: { perClip: 450, halfDay: 900, fullDay: 1_600 }, deliveryDays: 4, niches: ["sneakers-streetwear", "food-drinks", "fashion"], bio: "Filmez produse și clipuri scurte pentru magazine din Moldova. Livrez montat, cu subtitrări." },
  { id: "vg-02", role: "videographer", displayName: "Smaranda Iftimie", location: { city: "Iași", country: "RO" }, travelRadiusKm: 150, specialties: ["event", "brand-film"], equipment: "pro-drone", portfolio: [{ title: "Festival de curte, aftermovie", url: "https://example.com/vg-02/festival" }, { title: "Povestea unei brutării", url: "https://example.com/vg-02/brutarie" }], prices: { perClip: 700, halfDay: 1_400, fullDay: 2_500 }, deliveryDays: 7, niches: ["music", "local-life", "food-drinks"], bio: "Filme de brand și evenimente, cu dronă și sunet curat." },
  { id: "vg-03", role: "videographer", displayName: "Robert Cârlan", location: { city: "București", country: "RO" }, travelRadiusKm: 80, specialties: ["product", "ad-clips", "brand-film"], equipment: "camera", portfolio: [{ title: "Lansare cremă de zi", url: "https://example.com/vg-03/lansare" }, { title: "Pachet de 5 reclame verticale", url: "https://example.com/vg-03/pachet" }, { title: "Atelier de bijuterii", url: "https://example.com/vg-03/atelier" }], prices: { perClip: 600, halfDay: 1_200, fullDay: 2_200 }, deliveryDays: 5, niches: ["beauty", "fashion", "tech"], bio: "Clipuri de produs pentru branduri naționale, în studio sau la client." },
  { id: "vg-04", role: "videographer", displayName: "Oana Stamate", location: { city: "Cluj-Napoca", country: "RO" }, travelRadiusKm: 40, specialties: ["ad-clips", "product"], equipment: "phone", portfolio: [{ title: "Clipuri UGC pentru o sală de sport", url: "https://example.com/vg-04/sala" }], prices: { perClip: 250, halfDay: 500, fullDay: 900 }, deliveryDays: 3, niches: ["fitness", "beauty"], bio: "Clipuri verticale rapide, filmate pe telefon, livrate în 3 zile." },
]);

export const VIDEOGRAPHER_RATINGS = z.record(z.string(), RatingSummary).parse({
  "vg-01": { average: 4.8, count: 9 }, "vg-02": { average: 4.9, count: 12 }, "vg-03": { average: 4.5, count: 6 }, "vg-04": { average: null, count: 0 },
});

// ── Briefs (5). br-01 = the live demo brief: winter launch, 3 reels + a DJ, 3,000 lei ──

const botosani = { city: "Botoșani", country: "RO" };

export const BRIEFS = z.array(Brief).parse([
  { id: "br-01", businessId: "bz-01", createdAt: "2026-12-12T09:00:00Z", idea: "Lansăm colecția de iarnă în magazin, sâmbătă, 19 decembrie. Vrem 3 reeluri pe Instagram și TikTok, cu creatori din Botoșani, cu cod de reducere, și un DJ house pentru seara de lansare. Buget total: 3.000 lei.", niche: "sneakers-streetwear", deliverables: [R, "live-set"], seeking: ["creator", "artist"], platforms: ["instagram", "tiktok"], budget: { min: 2_000, max: 3_000 }, reach: "local", location: botosani, isPublic: true },
  { id: "br-02", businessId: "bz-02", createdAt: "2026-12-10T08:30:00Z", idea: "Avem nevoie de o zi de filmare în cafenea: clipuri scurte cu băuturile de iarnă și atmosfera de dimineață, pentru reclame.", niche: "food-drinks", deliverables: ["video-shoot"], seeking: ["videographer"], platforms: ["instagram", "facebook"], budget: { min: 800, max: 1_800 }, reach: "local", location: botosani, isPublic: true },
  { id: "br-03", businessId: "bz-03", createdAt: "2026-11-03T10:00:00Z", idea: "Lansăm o cremă de zi pentru piele sensibilă și căutăm postări sincere, cu rutina de dimineață, fără promisiuni medicale.", niche: "beauty", deliverables: ["post"], seeking: ["creator"], platforms: ["instagram"], budget: { min: 1_000, max: 2_000 }, reach: "national", isPublic: true },
  { id: "br-04", businessId: "bz-04", createdAt: "2026-12-08T12:00:00Z", idea: "Vrem clipuri UGC cu un antrenament de 20 de minute în sala noastră, pe care le folosim apoi în reclame.", niche: "fitness", deliverables: ["ugc"], seeking: ["creator"], platforms: ["instagram", "tiktok"], budget: { min: 800, max: 1_500 }, reach: "local", location: { city: "Cluj-Napoca", country: "RO" }, isPublic: true },
  { id: "br-05", businessId: "bz-01", createdAt: "2026-11-01T09:00:00Z", idea: "Un reel cu colecția de toamnă, filmat în magazin și pe străzile din centrul Botoșaniului, cu codul de reducere al colaborării.", niche: "sneakers-streetwear", deliverables: [R], seeking: ["creator"], platforms: ["instagram"], budget: { min: 600, max: 1_200 }, reach: "local", location: botosani, isPublic: false },
]);

// ── M4: agent limits (only the human edits them) ──────────────────────────────

const refused: Record<string, Niche[]> = { "cr-06": ["fitness"], "cr-15": ["gaming"], "cr-27": ["food-drinks"], "cr-11": ["gaming"] };
const discounts: Record<string, number> = { "cr-05": 0.05, "cr-10": 0.05, "cr-09": 0.15, "cr-25": 0.15 };
/** ar-01 accepts a short 2-hour set at a store launch: 1,500 lei asking × (1 − 0.4) = 900 lei floor (the campaign allocation). */
const artistRules: Record<string, { minPrice: number; maxDiscount: number }> = { "ar-01": { minPrice: 800, maxDiscount: 0.4 } };

const lowestPrice = (prices: { priceFrom: number }[]) => Math.min(...prices.map((p) => p.priceFrom));

/**
 * Per delivering party (creators and artists): minimum = 85% of their lowest price (rounded to 10 lei), max discount 10%,
 * unless set above. Artists use the same shape (contract: the delivering side of an offer).
 */
export const CREATOR_AGENT_RULES = z.record(z.string(), CreatorAgentRules).parse(
  Object.fromEntries([
    ...CREATORS.map((c) => [c.id, { minPrice: Math.round((lowestPrice(c.deliverables) * 0.85) / 10) * 10, maxDiscount: discounts[c.id] ?? 0.1, refusedNiches: refused[c.id] ?? [], available: c.id !== "cr-21" }]),
    ...ARTISTS.map((a) => [a.id, artistRules[a.id] ?? { minPrice: Math.round((lowestPrice(a.deliverables) * 0.85) / 10) * 10, maxDiscount: 0.1 }]),
  ]),
);

/** Per business: the agent never proposes above the top of the budget (in a campaign: above the allocation). */
export const BUSINESS_AGENT_RULES = z.record(z.string(), BusinessAgentRules).parse(
  Object.fromEntries(BUSINESSES.map((b) => [b.id, { maxPrice: b.budget.max }])),
);

// ── Demo accounts (passwordless login) ────────────────────────────────────────

/** Business (the live demo), the creator who uploads the pre-post check (cr-02), the creator of the finished collaboration. The artist has no dashboard. */
export const DEMO_ACCOUNTS = [
  { ...LoginRequest.parse({ email: "pasul@demo.collably.test", role: "business" }), profileId: "bz-01", label: "Pasul Sneakers (magazin de sneakers, Botoșani)" },
  { ...LoginRequest.parse({ email: "bianca.toma@demo.collably.test", role: "creator" }), profileId: "cr-02", label: "Bianca Toma (creator, Botoșani)" },
  { ...LoginRequest.parse({ email: "vlad.mocanu@demo.collably.test", role: "creator" }), profileId: "cr-01", label: "Vlad Mocanu (creator, Botoșani)" },
];

// ── What `POST /api/demo/reset` loads (src/api/seed.ts → loadSeed) ────────────

const emailOf = new Map(DEMO_ACCOUNTS.map((a) => [a.profileId, a.email]));
const withEmail = <T extends { id: string }>(profile: T) => ({ ...profile, email: emailOf.get(profile.id) });
const offerById = new Map(OFFERS.map((o) => [o.id, o]));

/**
 * The seed in the loader's shape. Not loaded yet (no loader slot): ratings (the api computes them from reviews),
 * style profiles, insight + shop reviews, agent rules, email skills, the campaign and the pre-post check.
 */
export const DEMO_SEED: SeedData = {
  creators: CREATORS.map(withEmail),
  artists: ARTISTS.map(withEmail),
  videographers: VIDEOGRAPHERS.map(withEmail),
  businesses: BUSINESSES.map(withEmail),
  events: EVENTS.map(withEmail),
  briefs: BRIEFS,
  offers: OFFERS,
  reviews: REVIEWS.map((r) => ({
    offerId: r.offerId,
    from: offerById.get(r.offerId)?.businessId === r.fromUserId ? ("business" as const) : ("creator" as const),
    rating: r.rating,
    text: r.text,
  })),
  metrics: DEMO_COLLAB_METRICS.map((m) => ({ ...m, offerId: DEMO_COLLAB_OFFER_ID })),
};
