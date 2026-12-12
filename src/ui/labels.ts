/** Romanian labels for the fixed choices in contract/. Keys come from the contract, never redefined here. */
import type { Deliverable, Goal, Niche, PartyRole, Platform, Reach } from "@contract/domain";
import type { OfferStatus } from "@contract/offers";
import type { CampaignType } from "@contract/campaigns";
import type { TONE_AXES } from "@contract/style";

export const NICHE_LABEL: Record<Niche, string> = {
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
  "local-life": "Viață locală",
};

export const DELIVERABLE_LABEL: Record<Deliverable, string> = {
  post: "Postare",
  story: "Story",
  "reel-short-video": "Reel / clip scurt",
  "long-video": "Video lung",
  "video-shoot": "Filmare video",
  ugc: "Conținut UGC",
  "live-set": "Set live",
  "product-placement": "Plasare de produs",
  "jingle-license": "Licență jingle",
  appearance: "Apariție",
};

export const PLATFORM_LABEL: Record<Platform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
};

/** Card label per party; creators carry none (the default). */
export const PARTY_LABEL: Record<PartyRole, string> = {
  creator: "Creator",
  artist: "Artist",
  videographer: "Videograf",
  event: "Eveniment",
};

export const REACH_LABEL: Record<Reach, string> = {
  local: "Local",
  national: "Național",
  international: "Internațional",
};

export const GOAL_LABEL: Record<Goal, string> = {
  awareness: "Notorietate",
  sales: "Vânzări",
  "product-launch": "Lansare de produs",
  "event-promotion": "Promovare eveniment",
  "content-production": "Producție de conținut",
};

export const CAMPAIGN_TYPE_LABEL: Record<CampaignType, string> = {
  "unboxing-review": "Unboxing și recenzie",
  "behind-the-scenes": "În culise",
  tutorial: "Tutorial",
  giveaway: "Concurs",
  "in-store-event": "Eveniment în magazin",
  "three-episode-series": "Serie în 3 episoade",
  "ugc-for-ads": "UGC pentru reclame",
  "tiktok-trend": "Trend TikTok",
  "testimonial-day-with": "O zi cu… (testimonial)",
  "local-collab-discount-code": "Colaborare locală cu cod de reducere",
  "product-shoot": "Ședință foto-video de produs",
  "brand-film": "Film de brand",
  "ad-clip-pack": "Pachet de clipuri pentru reclame",
  "event-filming": "Filmare de eveniment",
  "monthly-content": "Conținut lunar",
};

/** Each tone axis: [value 1, value 5]. */
export const TONE_AXIS_LABEL: Record<(typeof TONE_AXES)[number], [string, string]> = {
  formalRelaxed: ["Formal", "Relaxat"],
  seriousPlayful: ["Serios", "Jucăuș"],
  minimalRich: ["Minimalist", "Bogat"],
  premiumAccessible: ["Premium", "Accesibil"],
  calmEnergetic: ["Calm", "Energic"],
  traditionalModern: ["Tradițional", "Modern"],
};

export const OFFER_STATUS_LABEL: Record<OfferStatus, string> = {
  sent: "Trimisă",
  accepted: "Acceptată",
  declined: "Refuzată",
  withdrawn: "Retrasă",
  paid_held: "Plătită, bani blocați",
  delivered: "Livrată",
  revision_requested: "Revizie cerută",
  disputed: "Dispută deschisă",
  released: "Bani eliberați",
};

/** Button text for moving an offer to a status (verb + object). */
export const OFFER_ACTION_LABEL: Record<OfferStatus, string> = {
  sent: "Trimiteți oferta",
  accepted: "Acceptați oferta",
  declined: "Refuzați oferta",
  withdrawn: "Retrageți oferta",
  paid_held: "Plătiți (simulat)",
  delivered: "Marcați ca livrat",
  revision_requested: "Cereți o revizie",
  disputed: "Deschideți o dispută",
  released: "Eliberați banii",
};
