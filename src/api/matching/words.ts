import type { Deliverable, Niche, PartyRole, Platform } from "@contract/domain";

/** Romanian labels for reasons and suggestions shown on the cards. */
export const NICHE_RO: Record<Niche, string> = {
  fashion: "modă",
  "sneakers-streetwear": "sneakers și streetwear",
  beauty: "beauty",
  fitness: "fitness",
  "food-drinks": "mâncare și băuturi",
  travel: "călătorii",
  tech: "tehnologie",
  gaming: "gaming",
  music: "muzică",
  "art-design": "artă și design",
  "home-living": "casă și decor",
  parenting: "parenting",
  "local-life": "viață locală",
};

export const DELIVERABLE_RO: Record<Deliverable, string> = {
  post: "postare",
  story: "story",
  "reel-short-video": "reel",
  "long-video": "video lung",
  "video-shoot": "filmare",
  ugc: "clip UGC",
  "live-set": "set live",
  "product-placement": "plasare de produs",
  "jingle-license": "licență jingle",
  appearance: "apariție",
};

export const PLATFORM_RO: Record<Platform, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", facebook: "Facebook" };

export const PARTIES_RO: Record<PartyRole, string> = { creator: "creatori", artist: "artiști", videographer: "videografi", event: "evenimente" };

export const percent = (rate: number) => `${(rate * 100).toFixed(1).replace(".", ",")}%`;

export const lei = (amount: number) => `${amount.toLocaleString("ro-RO")} lei`;
