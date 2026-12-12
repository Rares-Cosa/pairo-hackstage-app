/**
 * One dictionary for every KPI Collably shows: name, what it means, the formula and the market reference.
 * Profiles, the home results and "Cum funcționează" read it, so the same KPI has the same name everywhere.
 * Benchmarks only from docs/MARKET.md, each with its source. Cost = what the business paid the creator,
 * commission excluded (contract/collabs.ts → computeKpi); the commission is shown apart, with the budget.
 */
import { AD_COST_PER_SALE_LEI } from "../modules/business-data";

/** Meta / Facebook ads CPM in Romania (Lebesgue 2026). */
export const META_RO_CPM_LEI = 27;
/** Engagement per follower in Romania: creators vs brand accounts (MOCAPP + HypeAuditor 2026). */
export const ENGAGEMENT_CREATORS = 0.0171;
export const ENGAGEMENT_BRANDS = 0.0057;
/** Creator CPM on Instagram Reels, US/UK (Modash). */
export const REELS_CPM = { low: 74, high: 222 };

export const KPI_IDS = [
  "roas",
  "costPerSale",
  "costPerClick",
  "cpe",
  "cpm",
  "engagement",
] as const;
export type KpiId = (typeof KPI_IDS)[number];

export type KpiDefinition = {
  label: string;
  /** One sentence, plain Romanian. */
  meaning: string;
  formula: string;
  /** Which way is better. */
  better: "more" | "less";
  reference: string | null;
};

export const KPI_DICTIONARY: Record<KpiId, KpiDefinition> = {
  roas: {
    label: "Bani aduși la 1 leu",
    meaning:
      "Câți lei au intrat în casa firmei pentru fiecare leu dat creatorului.",
    formula:
      "vânzări cu codul × coșul mediu al firmei ÷ banii dați creatorului",
    better: "more",
    reference: null,
  },
  costPerSale: {
    label: "Cost pe vânzare",
    meaning: "Cât a costat o vânzare făcută cu codul colaborării.",
    formula: "banii dați creatorului ÷ vânzări cu codul",
    better: "less",
    reference: `Reclame Meta: ~${AD_COST_PER_SALE_LEI} lei pe vânzare (artă și colecții, global)`,
  },
  costPerClick: {
    label: "Cost pe click",
    meaning:
      "Cât a costat un click pe linkul colaborării (spre site sau rezervare).",
    formula: "banii dați creatorului ÷ clicuri pe link",
    better: "less",
    reference: null,
  },
  cpe: {
    label: "Cost pe interacțiune",
    meaning:
      "Cât a costat o apreciere, un comentariu, o distribuire sau o salvare.",
    formula:
      "banii dați creatorului ÷ (aprecieri + comentarii + distribuiri + salvări)",
    better: "less",
    reference: null,
  },
  cpm: {
    label: "Cost la 1.000 de vizualizări",
    meaning:
      "Cât au costat 1.000 de vizualizări. Ultimul criteriu: o vizualizare nu e o vânzare.",
    formula: "banii dați creatorului × 1.000 ÷ vizualizări",
    better: "less",
    reference: `Reclame Meta România ~${META_RO_CPM_LEI} lei · creatori Reels SUA/UK ${REELS_CPM.low}–${REELS_CPM.high} lei`,
  },
  engagement: {
    label: "Engagement",
    meaning: "Câți dintre urmăritori reacționează la o postare.",
    formula: "interacțiuni ÷ urmăritori",
    better: "more",
    reference: "Creatori din România ~1,71 % · conturi de firmă ~0,57 %",
  },
};
