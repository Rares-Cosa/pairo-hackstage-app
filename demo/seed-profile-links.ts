/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 * Profile links and tick answers (contract/profile.ts) for the seeded businesses and creators.
 * Websites use the reserved `.example` domain; handles end in `_demo` and the demo UI shows them as text, never as links.
 */
import type { BusinessOffering, CollabTerm, Platform, SuccessMetric } from "../contract/profile";
import type { AgeRange } from "../contract/domain";

type BusinessExtras = {
  bio: string;
  offerings: BusinessOffering[];
  successMetric: SuccessMetric;
  customer: { ageRange: AgeRange; womenShare: number };
  website?: string;
  socials: { platform: Platform; handle: string }[];
};

export const BUSINESS_EXTRAS: Record<string, BusinessExtras> = {
  "bz-01": { bio: "Magazin de sneakers și streetwear în centrul Botoșaniului, cu livrare în toată țara.", offerings: ["physical-store", "online-shop"], successMetric: "code-sales", customer: { ageRange: "18-24", womenShare: 0.45 }, website: "https://pasul-sneakers.example", socials: [{ platform: "instagram", handle: "pasul.sneakers_demo" }, { platform: "tiktok", handle: "pasul.sneakers_demo" }] },
  "bz-02": { bio: "Cafenea de specialitate în Centrul Vechi, cu deserturi făcute în casă.", offerings: ["venue"], successMetric: "visits", customer: { ageRange: "25-34", womenShare: 0.6 }, socials: [{ platform: "instagram", handle: "cafeneaua.bistrita_demo" }, { platform: "facebook", handle: "cafeneaua.bistrita_demo" }] },
  "bz-03": { bio: "Creme și seruri pentru ten sensibil, vândute online.", offerings: ["online-shop"], successMetric: "code-sales", customer: { ageRange: "25-34", womenShare: 0.85 }, website: "https://lumina-skin.example", socials: [{ platform: "instagram", handle: "lumina.skin_demo" }] },
  "bz-04": { bio: "Studio de fitness cu antrenamente în grupuri mici.", offerings: ["services", "venue"], successMetric: "visits", customer: { ageRange: "25-34", womenShare: 0.55 }, socials: [{ platform: "instagram", handle: "atlas.fit_demo" }] },
  "bz-05": { bio: "Obiecte de decor și textile pentru casă, din ateliere locale.", offerings: ["online-shop"], successMetric: "link-clicks", customer: { ageRange: "25-34", womenShare: 0.7 }, website: "https://cuib-living.example", socials: [{ platform: "instagram", handle: "cuib.living_demo" }, { platform: "facebook", handle: "cuib.living_demo" }] },
  "bz-06": { bio: "Accesorii pentru telefon și laptop, gândite în Cluj.", offerings: ["online-shop"], successMetric: "views", customer: { ageRange: "18-24", womenShare: 0.3 }, website: "https://pixel-nord.example", socials: [{ platform: "tiktok", handle: "pixel.nord_demo" }] },
  "bz-07": { bio: "Club cu muzică live și seri de DJ în weekend.", offerings: ["venue", "events"], successMetric: "visits", customer: { ageRange: "18-24", womenShare: 0.5 }, socials: [{ platform: "instagram", handle: "ritm.bega_demo" }, { platform: "facebook", handle: "ritm.bega_demo" }] },
  "bz-08": { bio: "Excursii de grup prin Carpați, cu ghid local.", offerings: ["services", "online-shop"], successMetric: "link-clicks", customer: { ageRange: "25-34", womenShare: 0.55 }, website: "https://hoinar-travel.example", socials: [{ platform: "instagram", handle: "hoinar.travel_demo" }] },
  "bz-09": { bio: "Sală de jocuri și turnee de eSports pentru liceeni și studenți.", offerings: ["venue", "events"], successMetric: "new-followers", customer: { ageRange: "13-17", womenShare: 0.2 }, socials: [{ platform: "tiktok", handle: "arena.joc_demo" }] },
  "bz-10": { bio: "Jucării din lemn și haine pentru copii, din materiale naturale.", offerings: ["online-shop"], successMetric: "content-for-ads", customer: { ageRange: "25-34", womenShare: 0.8 }, website: "https://mica-padure.example", socials: [{ platform: "instagram", handle: "mica.padure_demo" }, { platform: "facebook", handle: "mica.padure_demo" }] },
};

/** "Vlad Mocanu" → "vlad.mocanu_demo" (no diacritics). */
export function demoHandle(displayName: string): string {
  const slug = displayName.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
  return `${slug}_demo`;
}

/** Fictional "Cum lucrezi?" ticks, derived from what each creator sells, so they stay consistent with the prices. */
export function demoCollabTerms(deliverables: string[], city: string, index: number): CollabTerm[] {
  const terms: CollabTerm[] = [];
  if (deliverables.includes("ugc") || deliverables.includes("reel-short-video")) terms.push("usage-rights-ads");
  if (city === "Botoșani") terms.push("on-site-filming");
  if (index % 3 === 0) terms.push("delivery-72h");
  if (index % 4 === 1) terms.push("product-instead-of-fee");
  return terms;
}
