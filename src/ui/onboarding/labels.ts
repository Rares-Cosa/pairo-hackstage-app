/**
 * Romanian labels for the onboarding choices. The values are the contract's enums (contract/*.ts);
 * only the text shown on screen lives here. One voice in the app: "tu".
 */
import type { AgeRange, Deliverable, Goal, Niche, Platform, Reach, Role } from "@contract/domain";
import type { BusinessOffering, CollabTerm, SuccessMetric } from "@contract/profile";
import type { EquipmentLevel, VideoSpecialty } from "@contract/videographer";
import type { ARTIST_KINDS, MUSIC_GENRES } from "@contract/artist";
import type { EVENT_KINDS } from "@contract/event";

export const ROLE_LABELS: Record<Role, { title: string; line: string }> = {
  creator: { title: "Influencer", line: "Creator de conținut, UGC" },
  business: { title: "Business", line: "Firmă care caută influenceri" },
  videographer: { title: "Videograf", line: "Filmezi pentru branduri" },
  artist: { title: "Artist", line: "DJ, trupă sau muzician" },
  event: { title: "Eveniment", line: "Club, festival, lansare" },
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
};

export const NICHE_LABELS: Record<Niche, string> = {
  fashion: "Modă",
  "sneakers-streetwear": "Sneakers și streetwear",
  beauty: "Frumusețe",
  fitness: "Fitness",
  "food-drinks": "Mâncare și băuturi",
  travel: "Călătorii",
  tech: "Tehnologie",
  gaming: "Gaming",
  music: "Muzică",
  "art-design": "Artă și design",
  "home-living": "Casă și decor",
  parenting: "Părinți și copii",
  "local-life": "Viața din oraș",
};

export const DELIVERABLE_LABELS: Record<Deliverable, string> = {
  post: "Postare",
  story: "Story",
  "reel-short-video": "Reel / clip scurt",
  "long-video": "Video lung",
  "video-shoot": "Filmare la locație",
  ugc: "Conținut UGC",
  "live-set": "Set live",
  "product-placement": "Plasare de produs",
  "jingle-license": "Licență jingle",
  appearance: "Apariție",
};

export const GOAL_LABELS: Record<Goal, string> = {
  awareness: "Să mă cunoască mai mulți",
  sales: "Vânzări",
  "product-launch": "Lansare de produs",
  "event-promotion": "Promovare eveniment",
  "content-production": "Conținut pentru reclame",
};

export const REACH_LABELS: Record<Reach, { title: string; line: string }> = {
  local: { title: "Local", line: "Clienții vin din orașul meu" },
  national: { title: "Național", line: "Vând în toată țara" },
  international: { title: "Internațional", line: "Vând și în afara țării" },
};

export const AGE_LABELS: Record<AgeRange, string> = {
  "13-17": "13–17",
  "18-24": "18–24",
  "25-34": "25–34",
  "35-44": "35–44",
  "45-54": "45–54",
  "55+": "55+",
};

/** Mostly women / men / mixed → the share of women stored in `Audience.womenShare`. */
export const GENDER_CHOICES = [
  { id: "women", label: "Mai mult femei", share: 0.7 },
  { id: "men", label: "Mai mult bărbați", share: 0.3 },
  { id: "mixed", label: "Mixt", share: 0.5 },
] as const;
export type GenderChoice = (typeof GENDER_CHOICES)[number]["id"];

export const FOLLOWER_LABELS: Record<string, string> = {
  "under-5k": "Sub 5k",
  "5-15k": "5–15k",
  "15-50k": "15–50k",
  "50-150k": "50–150k",
  "over-150k": "Peste 150k",
};

export const BUDGET_LABELS: Record<string, string> = {
  "under-300": "Sub 300 lei",
  "300-750": "300–750 lei",
  "750-2250": "750–2.250 lei",
  "2250-5000": "2.250–5.000 lei",
  "over-5000": "Peste 5.000 lei",
};

export const TIER_LABELS: Record<string, string> = {
  nano: "Nano-creator",
  micro: "Micro-creator",
  mid: "Creator mediu",
  macro: "Macro-creator",
};

export const SPECIALTY_LABELS: Record<VideoSpecialty, string> = {
  product: "Produse",
  event: "Evenimente",
  "brand-film": "Film de brand",
  "ad-clips": "Clipuri pentru reclame",
};

export const EQUIPMENT_LABELS: Record<EquipmentLevel, { title: string; line: string }> = {
  phone: { title: "Telefon", line: "Clipuri rapide, verticale" },
  camera: { title: "Cameră", line: "Imagine curată, lumină controlată" },
  "pro-drone": { title: "Echipament pro + dronă", line: "Filmări aeriene și de cinema" },
};

export const ARTIST_KIND_LABELS: Record<(typeof ARTIST_KINDS)[number], string> = {
  dj: "DJ",
  band: "Trupă",
  solo: "Artist solo",
};

export const GENRE_LABELS: Record<(typeof MUSIC_GENRES)[number], string> = {
  house: "House",
  techno: "Techno",
  pop: "Pop",
  rock: "Rock",
  "hip-hop": "Hip-hop",
  folk: "Folk",
  jazz: "Jazz",
  electronic: "Electronic",
  other: "Altceva",
};

export const EVENT_KIND_LABELS: Record<(typeof EVENT_KINDS)[number], string> = {
  club: "Club",
  festival: "Festival",
  launch: "Lansare",
};

export const SEEKING_LABELS: Record<"creator" | "artist" | "videographer", string> = {
  creator: "Creatori",
  artist: "Artiști",
  videographer: "Videografi",
};

/** "Cum vindeți?" (contract/profile.ts → BUSINESS_OFFERINGS), wording from main (12.12). */
export const OFFERING_LABELS: Record<BusinessOffering, string> = {
  "physical-store": "Magazin fizic",
  "online-shop": "Magazin online",
  services: "Servicii",
  venue: "Local (cafenea, club, sală)",
  events: "Evenimente",
  app: "Aplicație",
};

/** "Cum măsurați rezultatul?" (SUCCESS_METRICS). */
export const METRIC_LABELS: Record<SuccessMetric, string> = {
  "code-sales": "Vânzări cu cod de reducere",
  "link-clicks": "Clicuri pe link",
  views: "Vizualizări",
  "new-followers": "Urmăritori noi",
  "content-for-ads": "Clipuri pentru reclame",
  visits: "Vizite în locație",
};

/** "Cum lucrezi?" (COLLAB_TERMS). */
export const TERM_LABELS: Record<CollabTerm, string> = {
  "usage-rights-ads": "Clipul poate fi folosit în reclame",
  "product-instead-of-fee": "Accept produse în loc de bani",
  "long-term": "Colaborări pe termen lung",
  "on-site-filming": "Filmez la voi în locație",
  "delivery-72h": "Livrez în 72 de ore",
};

const LEI = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 });
const PCT = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 1 });

/** "1.250 lei" — grouping with a dot, as in Romanian. */
export const lei = (value: number) => `${LEI.format(value)} lei`;
export const num = (value: number) => LEI.format(value);
/** 0.042 → "4,2 %" */
export const pct = (rate: number) => `${PCT.format(rate * 100)} %`;
