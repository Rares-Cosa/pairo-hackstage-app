/**
 * Profile links and the short, click-based answers both sides give (the team, 12.12): the business adds its shop or page
 * and its social profiles, says in ticks what it does, who buys and what result it wants; the creator adds a handle on
 * every platform and says in ticks how they work. No long descriptions: one sentence at most.
 *
 * Rule: links are stored and shown, NEVER fetched by the server (no scraping, no SSRF). In demo mode they are shown as
 * text, because a fictional handle may belong to a real account.
 * Rule: stored profiles stay tolerant (old rows have no handle), new ones are strict — `profileInputIssues` runs on
 * POST /api/profiles. Only the `main/` chat edits this file.
 */
import { z } from "zod";

export const PLATFORMS = ["instagram", "tiktok", "youtube", "facebook"] as const;
export const Platform = z.enum(PLATFORMS);
export type Platform = z.infer<typeof Platform>;

/** "Cum vindeți?" — up to 3 ticks. */
export const BUSINESS_OFFERINGS = ["physical-store", "online-shop", "services", "venue", "events", "app"] as const;
/** "Cum măsurați rezultatul?" — one tick. Orders the KPIs (M5), sets the M9 objective and the M1 ideas. */
export const SUCCESS_METRICS = ["code-sales", "link-clicks", "views", "new-followers", "content-for-ads", "visits"] as const;
/** "Cum lucrați?" (creator) — up to 5 ticks. Shown on the profile and used by the negotiation agents (M4). */
export const COLLAB_TERMS = ["usage-rights-ads", "product-instead-of-fee", "long-term", "on-site-filming", "delivery-72h"] as const;

export const BusinessOffering = z.enum(BUSINESS_OFFERINGS);
export const SuccessMetric = z.enum(SUCCESS_METRICS);
export const CollabTerm = z.enum(COLLAB_TERMS);
export type BusinessOffering = z.infer<typeof BusinessOffering>;
export type SuccessMetric = z.infer<typeof SuccessMetric>;
export type CollabTerm = z.infer<typeof CollabTerm>;

/** The metric each `SuccessMetric` puts first in the collaboration results (M5) and optimises in M9. */
export const METRIC_FOCUS: Record<SuccessMetric, "codeSales" | "linkClicks" | "views" | "engagements"> = {
  "code-sales": "codeSales",
  "link-clicks": "linkClicks",
  views: "views",
  "new-followers": "engagements",
  "content-for-ads": "views",
  /** A store visit is counted by the code shown at the till. */
  visits: "codeSales",
};

/** A handle without "@": letters, digits, ".", "_", "-" (2–50; covers Instagram, TikTok, Facebook, YouTube). */
export const Handle = z.string().trim().regex(/^[A-Za-z0-9._-]{2,50}$/, "Introduceți numele de utilizator, fără spații.");
/** Shop or page: https only, at most 200 characters. Also the only target of /api/track redirects. */
export const WebsiteUrl = z.url({ protocol: /^https$/, error: "Introduceți o adresă care începe cu https://" }).max(200);
export const SocialHandle = z.object({ platform: Platform, handle: Handle });

const HOSTS: Record<Platform, RegExp> = {
  instagram: /(?:^|\.)instagram\.com$/,
  tiktok: /(?:^|\.)tiktok\.com$/,
  youtube: /(?:^|\.)youtube\.com$/,
  facebook: /(?:^|\.)facebook\.com$/,
};

/** Accepts what people paste ("@ana.m", "ana.m", "https://www.instagram.com/ana.m/") and returns the bare handle, or null. */
export function parseHandle(platform: Platform, input: string): string | null {
  let text = input.trim();
  if (/^https?:\/\//i.test(text)) {
    let url: URL;
    try {
      url = new URL(text);
    } catch {
      return null;
    }
    if (!HOSTS[platform].test(url.hostname.toLowerCase())) return null;
    text = url.pathname.split("/").filter(Boolean)[0] ?? "";
  }
  const handle = text.replace(/^@/, "");
  return Handle.safeParse(handle).success ? handle : null;
}

/** The public profile address we build ourselves from a handle (never from user-typed URLs). */
export function socialUrl(platform: Platform, handle: string): string {
  const base = { instagram: "https://www.instagram.com/", tiktok: "https://www.tiktok.com/@", youtube: "https://www.youtube.com/@", facebook: "https://www.facebook.com/" };
  return base[platform] + encodeURIComponent(handle);
}

type ProfileInput = {
  role: string;
  platforms?: unknown;
  website?: string;
  socials?: unknown[];
  offerings?: unknown[];
  successMetric?: string;
  customer?: unknown;
};

/** What a NEW profile must have (POST /api/profiles). Returns field → Romanian message; empty = OK. */
export function profileInputIssues(input: ProfileInput): { path: string; message: string }[] {
  const issues: { path: string; message: string }[] = [];
  if (input.role === "creator") {
    const platforms = Array.isArray(input.platforms) ? (input.platforms as { handle?: string }[]) : [];
    platforms.forEach((p, i) => {
      if (!p.handle) issues.push({ path: `platforms.${i}.handle`, message: "Adăugați numele de utilizator pentru fiecare platformă." });
    });
  }
  if (input.role === "business") {
    if (!input.website && (input.socials ?? []).length === 0) issues.push({ path: "website", message: "Adăugați magazinul online, pagina firmei sau un profil social." });
    if ((input.offerings ?? []).length === 0) issues.push({ path: "offerings", message: "Bifați cum vindeți." });
    if (!input.successMetric) issues.push({ path: "successMetric", message: "Alegeți cum măsurați rezultatul." });
    if (!input.customer) issues.push({ path: "customer", message: "Spuneți cine e clientul tipic." });
  }
  return issues;
}
