/**
 * The onboarding steps per role (docs/PRODUCT.md → "Onboarding"): one question per screen, clicks only.
 * Creator 6 · business 5 · videographer 5 are the team's decisions; artist and event are a proposal built
 * from their contract fields until the team decides.
 */
import type { AgeRange, Deliverable, Goal, Niche, Platform, Reach, Role } from "@contract/domain";
import type { EquipmentLevel, VideoSpecialty } from "@contract/videographer";
import type { ARTIST_KINDS, MUSIC_GENRES } from "@contract/artist";
import type { EVENT_KINDS } from "@contract/event";
import { parseHandle, WebsiteUrl, type BusinessOffering, type CollabTerm, type SuccessMetric } from "@contract/profile";
import type { GenderChoice } from "./labels";

export type StepId =
  // creator
  | "city"
  | "platforms"
  | "interactions"
  | "niches"
  | "audience"
  | "deliverables"
  | "terms"
  // business
  | "company"
  | "links"
  | "metric"
  | "reach"
  | "goals"
  | "budget"
  | "customer"
  // videographer
  | "cityRadius"
  | "specialties"
  | "equipment"
  | "videoPrices"
  | "deliveryDays"
  // artist
  | "artistKind"
  | "genres"
  | "artistDeliverables"
  // event
  | "eventName"
  | "eventWhen"
  | "eventAudience"
  | "seeking";

export type Step = { id: StepId; optional?: boolean; proposal?: boolean };

export const STEPS: Record<Role, Step[]> = {
  creator: [
    { id: "city" },
    { id: "platforms" },
    { id: "interactions" },
    { id: "niches" },
    { id: "audience", optional: true },
    { id: "deliverables" },
    { id: "terms", optional: true },
  ],
  business: [{ id: "company" }, { id: "links" }, { id: "reach" }, { id: "goals" }, { id: "metric" }, { id: "budget" }, { id: "customer" }],
  videographer: [
    { id: "cityRadius" },
    { id: "specialties" },
    { id: "equipment" },
    { id: "videoPrices" },
    { id: "deliveryDays" },
  ],
  artist: [
    { id: "artistKind", proposal: true },
    { id: "genres", proposal: true },
    { id: "cityRadius", proposal: true },
    { id: "artistDeliverables", proposal: true },
    { id: "platforms", optional: true, proposal: true },
  ],
  event: [
    { id: "eventName", proposal: true },
    { id: "eventWhen", proposal: true },
    { id: "eventAudience", proposal: true },
    { id: "niches", proposal: true },
    { id: "seeking", proposal: true },
  ],
};

/** `handle` = what the person typed ("@ana", "ana" or a pasted profile URL); `parseHandle` cleans it. */
export type PlatformAnswer = { platform: Platform; band: string; followers: number; handle: string };

/** Everything the screens collect; each role reads its own fields. */
export type Answers = {
  email: string;
  city: string;
  platforms: PlatformAnswer[];
  interactions: number | null;
  niches: Niche[];
  /** What they do, in their own words (optional). Creator: shown to brands. Business: one sentence. */
  bio: string;
  ageRange: AgeRange | null;
  gender: GenderChoice | null;
  topCities: string[];
  prices: Partial<Record<Deliverable, number>>;
  collabTerms: CollabTerm[];
  companyName: string;
  offerings: BusinessOffering[];
  website: string;
  /** Business socials, typed text per platform (cleaned with `parseHandle`). */
  socials: Partial<Record<Platform, string>>;
  successMetric: SuccessMetric | null;
  industry: Niche | null;
  /** Business: "Altceva" picked instead of a listed industry; then `industryText` is required. */
  industryOther: boolean;
  industryText: string;
  reach: Reach | null;
  goals: Goal[];
  budgetBand: string | null;
  travelRadiusKm: number | null;
  specialties: VideoSpecialty[];
  equipment: EquipmentLevel | null;
  videoPrices: { perClip: number | null; halfDay: number | null; fullDay: number | null };
  deliveryDays: number | null;
  artistKind: (typeof ARTIST_KINDS)[number] | null;
  genres: (typeof MUSIC_GENRES)[number][];
  eventName: string;
  eventKind: (typeof EVENT_KINDS)[number] | null;
  eventDate: string;
  expectedAudience: number | null;
  seeking: ("creator" | "artist" | "videographer")[];
  profileUrl: string;
};

export const EMPTY_ANSWERS: Answers = {
  email: "",
  city: "",
  platforms: [],
  interactions: null,
  niches: [],
  bio: "",
  ageRange: null,
  gender: null,
  topCities: [],
  prices: {},
  collabTerms: [],
  companyName: "",
  offerings: [],
  website: "",
  socials: {},
  successMetric: null,
  industry: null,
  industryOther: false,
  industryText: "",
  reach: null,
  goals: [],
  budgetBand: null,
  travelRadiusKm: null,
  specialties: [],
  equipment: null,
  videoPrices: { perClip: null, halfDay: null, fullDay: null },
  deliveryDays: null,
  artistKind: null,
  genres: [],
  eventName: "",
  eventKind: null,
  eventDate: "",
  expectedAudience: null,
  seeking: [],
  profileUrl: "",
};

export const CREATOR_DELIVERABLES: Deliverable[] = ["post", "story", "reel-short-video", "long-video", "video-shoot", "ugc"];
export const ARTIST_DELIVERABLES: Deliverable[] = ["live-set", "product-placement", "jingle-license", "appearance"];

const priced = (a: Answers, list: Deliverable[]) => list.filter((d) => (a.prices[d] ?? 0) > 0);

/** "pasul.ro" → "https://pasul.ro"; only https is accepted (contract WebsiteUrl). Empty → "". Invalid → null. */
export function cleanWebsite(text: string): string | null {
  const t = text.trim();
  if (!t) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^https?:\/\//i.test(t)) return null;
  const url = /^https?:\/\//i.test(t) ? t.replace(/^http:\/\//i, "https://") : `https://${t}`;
  return WebsiteUrl.safeParse(url).success ? url : null;
}

/** The business socials that parse, as the contract wants them. */
export const cleanSocials = (a: Answers) =>
  (Object.entries(a.socials) as [Platform, string][]).flatMap(([platform, text]) => {
    const handle = text.trim() ? parseHandle(platform, text) : null;
    return handle ? [{ platform, handle }] : [];
  });

/** The biggest platform: its interactions give the engagement rate. */
export const mainFollowers = (a: Answers) => a.platforms.reduce((max, p) => Math.max(max, p.followers), 0);

/** What is still missing on a screen, in words; null when the person can go on. */
export function missing(id: StepId, a: Answers, role: Role): string | null {
  switch (id) {
    case "city":
      return a.city.trim() ? null : "Alege orașul.";
    case "cityRadius":
      if (!a.city.trim()) return "Alege orașul.";
      return a.travelRadiusKm === null ? "Alege cât te deplasezi." : null;
    case "platforms":
      if (role === "artist") return null;
      if (a.platforms.length === 0) return "Alege cel puțin o platformă.";
      if (!a.platforms.every((p) => p.followers > 0)) return "Scrie numărul de urmăritori.";
      return a.platforms.every((p) => parseHandle(p.platform, p.handle)) ? null : "Scrie numele de utilizator pentru fiecare platformă (ex. @ana.pop).";
    case "interactions":
      return (a.interactions ?? 0) > 0 ? null : "Scrie câte aprecieri și comentarii are o postare.";
    case "niches":
      return a.niches.length > 0 ? null : "Alege cel puțin o nișă.";
    case "audience":
    case "terms":
      return null;
    case "customer":
      return a.ageRange && a.gender ? null : "Alege vârsta și cine cumpără mai mult.";
    case "links": {
      const site = cleanWebsite(a.website);
      if (site === null) return "Scrie adresa site-ului, ex. pasul.ro.";
      const typed = (Object.entries(a.socials) as [Platform, string][]).filter(([, t]) => t.trim());
      if (typed.some(([platform, t]) => !parseHandle(platform, t))) return "Scrie numele de utilizator fără spații (ex. @pasul.sneakers).";
      return site || typed.length > 0 ? null : "Adaugă site-ul sau cel puțin un profil.";
    }
    case "metric":
      return a.successMetric ? null : "Alege cum măsori rezultatul.";
    case "deliverables":
      return priced(a, CREATOR_DELIVERABLES).length > 0 ? null : "Alege ce poți livra.";
    case "artistDeliverables":
      return priced(a, ARTIST_DELIVERABLES).length > 0 ? null : "Alege ce poți oferi.";
    case "company":
      if (!a.companyName.trim()) return "Scrie numele firmei.";
      if (a.industryOther && !a.industryText.trim()) return "Scrie domeniul firmei.";
      if (!a.industryOther && !a.industry) return "Alege domeniul.";
      return a.offerings.length > 0 ? null : "Bifează cum vinzi.";
    case "reach":
      if (!a.reach) return "Alege unde sunt clienții.";
      // The city is always asked: the schema needs it for any reach (M3 personas use it).
      return a.city.trim() ? null : "Alege orașul.";
    case "goals":
      return a.goals.length > 0 ? null : "Alege cel puțin un obiectiv.";
    case "budget":
      return a.budgetBand ? null : "Alege bugetul.";
    case "specialties":
      return a.specialties.length > 0 ? null : "Alege ce filmezi.";
    case "equipment":
      return a.equipment ? null : "Alege echipamentul.";
    case "videoPrices": {
      const { perClip, halfDay, fullDay } = a.videoPrices;
      return perClip && halfDay && fullDay ? null : "Completează cele trei prețuri.";
    }
    case "deliveryDays":
      return a.deliveryDays ? null : "Alege în câte zile livrezi.";
    case "artistKind":
      return a.artistKind ? null : "Alege ce fel de artist ești.";
    case "genres":
      return a.genres.length > 0 ? null : "Alege cel puțin un gen.";
    case "eventName":
      if (!a.eventName.trim()) return "Scrie numele evenimentului.";
      return a.eventKind ? null : "Alege tipul evenimentului.";
    case "eventWhen":
      if (!a.eventDate) return "Alege data.";
      return a.city.trim() ? null : "Alege orașul.";
    case "eventAudience":
      return a.expectedAudience ? null : "Alege câți oameni vin.";
    case "seeking":
      return a.seeking.length > 0 ? null : "Alege pe cine cauți.";
  }
}
