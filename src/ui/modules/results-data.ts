/**
 * "Buget și rezultate" on the home of a business and of a creator, FICTIONAL demo data.
 * Every figure comes from the seed (offers, collaboration metrics) through contract/ math; benchmarks only from
 * docs/MARKET.md. Order of the tiles follows MARKET.md: cost per sale → cost per interaction → engagement → CPM last.
 */
import { computeKpi, type CollabMetrics } from "@contract/collabs";
import { commissionFor, type Offer } from "@contract/offers";
import { estimateKpi } from "@/engine/math";
import { formatLei, formatLeiPrecise, formatNumber, formatPercent } from "../format";
import { load } from "../mock-store";
import { BUSINESS, CREATORS, FINISHED_METRICS, FINISHED_OFFER } from "../mock";
import { AD_COST_PER_SALE_LEI } from "./business-data";
import type { Kpi } from "./types";

/** Meta / Facebook ads CPM in Romania (Lebesgue 2026, docs/MARKET.md). */
export const META_RO_CPM_LEI = 27;
/** Engagement per follower: creators in RO vs brand accounts (MOCAPP + HypeAuditor 2026, docs/MARKET.md). */
const ENGAGEMENT_CREATORS = 0.0171;
const ENGAGEMENT_BRANDS = 0.0057;
/** Creator CPM on Instagram Reels, US/UK (Modash, docs/MARKET.md). */
const REELS_CPM = { low: 74, high: 222 };

const HELD: Offer["status"][] = ["paid_held", "delivered", "revision_requested"];

export type BudgetBar = { budgetLei: number; spentLei: number; heldLei: number; leftLei: number; label: string };
/** `per100` = what 100 lei brought ("Pentru fiecare 100 lei…"); null when nothing was spent yet. */
export type Results = { budget: BudgetBar; tiles: Kpi[]; per100: { sales: number; views: number; engagements: number } | null; estimated: boolean };

const engagementsOf = (m: CollabMetrics) => m.likes + m.comments + m.shares + m.saves;
const followersOf = (id: string) => Math.max(0, ...(CREATORS.find((c) => c.id === id)?.platforms.map((p) => p.followers) ?? [0]));
const per100 = (n: number, lei: number) => Math.round((n * 100 * 10) / lei) / 10;

function tiles(costLei: number, m: CollabMetrics, followers: number, who: "business" | "creator"): Kpi[] {
  const k = computeKpi(costLei, m, followers);
  const engagements = engagementsOf(m);
  const cost = who === "business" ? "Investit (cu comisionul)" : "Primit de la firmă";
  return [
    {
      id: "sales",
      label: who === "business" ? "Vânzări cu codul" : "Vânzări aduse firmei",
      value: formatNumber(m.codeSales),
      detail: k.costPerSale != null ? `${formatLeiPrecise(k.costPerSale)} pe vânzare · reclame ~${formatLei(AD_COST_PER_SALE_LEI)}` : "Încă nicio vânzare cu codul",
      provenance: { formula: "bani ÷ vânzări cu codul, la 30 de zile", inputs: [{ label: cost, value: formatLei(costLei), source: "measured" }, { label: "Vânzări cu codul", value: String(m.codeSales), source: "measured" }, { label: "Referință reclame (Meta, artă și colecții, global)", value: formatLei(AD_COST_PER_SALE_LEI), source: "estimated" }], confidence: "high" },
    },
    {
      id: "engagements",
      label: "Interacțiuni",
      value: formatNumber(engagements),
      detail: k.cpe != null ? `${formatLeiPrecise(k.cpe)} pe interacțiune` : "–",
      provenance: { formula: "aprecieri + comentarii + distribuiri + salvări; bani ÷ interacțiuni", inputs: [{ label: "Aprecieri", value: formatNumber(m.likes), source: "measured" }, { label: "Comentarii", value: formatNumber(m.comments), source: "measured" }, { label: "Distribuiri", value: formatNumber(m.shares), source: "measured" }, { label: "Salvări", value: formatNumber(m.saves), source: "measured" }], confidence: "high" },
    },
    {
      id: "engagement",
      label: "Engagement",
      value: k.engagementPerFollower != null ? formatPercent(k.engagementPerFollower) : "–",
      detail: `Creatori ~${formatPercent(ENGAGEMENT_CREATORS)}, conturi de firmă ~${formatPercent(ENGAGEMENT_BRANDS)}`,
      provenance: { formula: "interacțiuni ÷ urmăritorii creatorului (aceeași bază ca piața)", inputs: [{ label: "Urmăritori", value: formatNumber(followers), source: "declared" }, { label: "Media RO (MOCAPP + HypeAuditor)", value: `${formatPercent(ENGAGEMENT_CREATORS)} / ${formatPercent(ENGAGEMENT_BRANDS)}`, source: "measured" }], confidence: "medium" },
    },
    {
      id: "views",
      label: "Vizualizări",
      value: formatNumber(m.views),
      detail: k.cpm != null ? `${formatLeiPrecise(k.cpm)} la 1.000 · reclame Meta RO ~${formatLei(META_RO_CPM_LEI)}` : "–",
      provenance: { formula: "bani × 1.000 ÷ vizualizări (CPM)", inputs: [{ label: "Vizualizări la 30 de zile", value: formatNumber(m.views), source: "measured" }, { label: "Reclame Meta, România (Lebesgue 2026)", value: formatLei(META_RO_CPM_LEI), source: "estimated" }, { label: "Creatori Reels, SUA/UK (Modash)", value: `${REELS_CPM.low}–${REELS_CPM.high} lei`, source: "estimated" }], confidence: "high" },
    },
  ];
}

export function businessResults(): Results {
  const plan = BUSINESS.plan ?? "free";
  const offers = load().offers.filter((o) => o.businessId === BUSINESS.id);
  const total = (o: { amount: number }) => o.amount + commissionFor(o.amount, plan);
  const released = offers.filter((o) => o.status === "released");
  const spentLei = released.reduce((t, o) => t + total(o), 0);
  const heldLei = offers.filter((o) => HELD.includes(o.status)).reduce((t, o) => t + total(o), 0);
  const budgetLei = BUSINESS.budget.max;
  const m = FINISHED_METRICS[FINISHED_METRICS.length - 1];
  const finished = released.find((o) => o.id === FINISHED_OFFER.id) ?? released[0];
  const cost = finished ? total(finished) : 0;
  return {
    budget: { budgetLei, spentLei, heldLei, leftLei: Math.max(0, budgetLei - spentLei - heldLei), label: `Buget lunar declarat: ${formatLei(BUSINESS.budget.min)}–${formatLei(budgetLei)}` },
    tiles: m && finished ? tiles(cost, m, followersOf(finished.creatorId), "business") : [],
    per100: m && cost > 0 ? { sales: per100(m.codeSales, cost), views: per100(m.views, cost), engagements: per100(engagementsOf(m), cost) } : null,
    estimated: false,
  };
}

/** A creator with a finished collaboration sees its results; otherwise the estimate of one reel at their own price. */
export function creatorResults(creatorId: string): Results {
  const creator = CREATORS.find((c) => c.id === creatorId);
  const offers = load().offers.filter((o) => o.creatorId === creatorId);
  const released = offers.filter((o) => o.status === "released");
  const earned = released.reduce((t, o) => t + o.amount, 0);
  const heldLei = offers.filter((o) => HELD.includes(o.status)).reduce((t, o) => t + o.amount, 0);
  const followers = followersOf(creatorId);
  const m = released[0]?.id === FINISHED_OFFER.id ? FINISHED_METRICS[FINISHED_METRICS.length - 1] : undefined;
  const reel = creator?.deliverables.find((d) => d.deliverable === "reel-short-video") ?? creator?.deliverables[0];
  const budget = { budgetLei: Math.max(earned + heldLei, 1), spentLei: earned, heldLei, leftLei: 0, label: `Din colaborări încheiate · ${formatLei(heldLei)} ținuți până la livrare` };
  if (m && released[0]) {
    const cost = released[0].amount;
    return { budget, tiles: tiles(cost, m, followers, "creator"), per100: { sales: per100(m.codeSales, cost), views: per100(m.views, cost), engagements: per100(engagementsOf(m), cost) }, estimated: false };
  }
  const best = Math.max(0, ...(creator?.platforms.map((p) => p.engagementRate) ?? [0]));
  const price = reel?.priceFrom ?? 0;
  const est = estimateKpi({ followers, engagementRate: best, estimatedViews: null, priceLei: price, source: "declared" });
  const estimate: Kpi[] = [
    { id: "views", label: "Vizualizări estimate pe reel", value: `${formatNumber(est.views.low)}–${formatNumber(est.views.high)}`, detail: `La prețul vostru: ${formatLei(price)}`, provenance: { formula: "urmăritori × rata de acoperire a unui reel (4,1–6,65 %)", inputs: [{ label: "Urmăritori", value: formatNumber(followers), source: "declared" }, { label: "Preț reel", value: formatLei(price), source: "declared" }], confidence: est.confidence } },
    { id: "engagement", label: "Engagement", value: formatPercent(best), detail: `Media creatorilor ~${formatPercent(ENGAGEMENT_CREATORS)}, conturi de firmă ~${formatPercent(ENGAGEMENT_BRANDS)}`, provenance: { formula: "(aprecieri + comentarii) ÷ urmăritori, cea mai bună platformă", inputs: [{ label: "Engagement declarat", value: formatPercent(best), source: "declared" }, { label: "Media RO (MOCAPP + HypeAuditor)", value: `${formatPercent(ENGAGEMENT_CREATORS)} / ${formatPercent(ENGAGEMENT_BRANDS)}`, source: "measured" }], confidence: "medium" } },
    { id: "cpm", label: "Cât plătește firma la 1.000 de vizualizări", value: Number.isFinite(est.cpmLei.mid) ? formatLeiPrecise(est.cpmLei.mid) : "–", detail: `Creatori Reels SUA/UK: ${REELS_CPM.low}–${REELS_CPM.high} lei`, provenance: { formula: "preț × 1.000 ÷ vizualizări estimate", inputs: [{ label: "Creatori Reels, SUA/UK (Modash)", value: `${REELS_CPM.low}–${REELS_CPM.high} lei`, source: "estimated" }], confidence: est.confidence } },
  ];
  return { budget, tiles: estimate, per100: null, estimated: true };
}
