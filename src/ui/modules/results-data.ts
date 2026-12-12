/**
 * "Buget și rezultate" on the home of a business and of a creator, FICTIONAL demo data.
 * Every figure comes from the seed (offers, collaboration metrics) through contract/ math; benchmarks only from
 * docs/MARKET.md. Tiles: results-tiles.ts (first = the business's own metric; cost without the commission).
 */
import { METRIC_FOCUS } from "@contract/profile";
import { commissionFor, type Offer } from "@contract/offers";
import { estimateKpi } from "@/engine/math";
import { formatLei, formatLeiPrecise, formatNumber, formatPercent } from "../format";
import { load } from "../mock-store";
import { BUSINESS, CREATORS, FINISHED_METRICS, FINISHED_OFFER } from "../mock";
import { BUSINESSES } from "../../../demo/seed";
import { AVERAGE_BASKET } from "../../../demo/seed-swipe";
import { interactionsOf, resultTiles } from "./results-tiles";
import type { Kpi } from "./types";
import { ENGAGEMENT_BRANDS, ENGAGEMENT_CREATORS, REELS_CPM } from "../profile/kpi-dictionary";

const HELD: Offer["status"][] = ["paid_held", "delivered", "revision_requested"];

export type BudgetBar = { budgetLei: number; spentLei: number; heldLei: number; leftLei: number; label: string };
/** `per100` = what 100 lei brought ("Pentru fiecare 100 lei…"); null when nothing was spent yet. */
/** `basis` = the one line saying which money the KPIs are calculated from. */
export type Results = { budget: BudgetBar; tiles: Kpi[]; per100: { sales: number; views: number; engagements: number } | null; estimated: boolean; basis: string | null };

const followersOf = (id: string) => Math.max(0, ...(CREATORS.find((c) => c.id === id)?.platforms.map((p) => p.followers) ?? [0]));
const per100 = (n: number, lei: number) => Math.round((n * 100 * 10) / lei) / 10;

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
  const cost = finished?.amount ?? 0;
  const focus = METRIC_FOCUS[BUSINESS.successMetric ?? "code-sales"];
  return {
    budget: { budgetLei, spentLei, heldLei, leftLei: Math.max(0, budgetLei - spentLei - heldLei), label: `Buget lunar declarat: ${formatLei(BUSINESS.budget.min)}–${formatLei(budgetLei)} · sumele includ comisionul Collably` },
    tiles: m && finished ? resultTiles({ costLei: cost, m, followers: followersOf(finished.creatorId), basketLei: AVERAGE_BASKET[BUSINESS.name] ?? null, focus, payer: "Dat creatorului (fără comision)" }) : [],
    per100: m && cost > 0 ? { sales: per100(m.codeSales, cost), views: per100(m.views, cost), engagements: per100(interactionsOf(m), cost) } : null,
    estimated: false,
    basis: finished ? `Cifrele de mai jos: din ${formatLei(cost)} dați creatorului, fără comisionul de ${formatLei(commissionFor(cost, plan))}. Prima cifră e cea pe care ați ales s-o urmăriți.` : null,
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
    const business = BUSINESSES.find((b) => b.id === released[0]?.businessId);
    const tiles = resultTiles({ costLei: cost, m, followers, basketLei: business ? (AVERAGE_BASKET[business.name] ?? null) : null, focus: "codeSales", payer: "Primit de la firmă" });
    return { budget, tiles, per100: { sales: per100(m.codeSales, cost), views: per100(m.views, cost), engagements: per100(interactionsOf(m), cost) }, estimated: false, basis: `Cifrele de mai jos: din ${formatLei(cost)} primiți pentru colaborare.` };
  }
  const best = Math.max(0, ...(creator?.platforms.map((p) => p.engagementRate) ?? [0]));
  const price = reel?.priceFrom ?? 0;
  const est = estimateKpi({ followers, engagementRate: best, estimatedViews: null, priceLei: price, source: "declared" });
  const estimate: Kpi[] = [
    { id: "views", label: "Vizualizări estimate pe reel", value: `${formatNumber(est.views.low)}–${formatNumber(est.views.high)}`, detail: `La prețul vostru: ${formatLei(price)}`, provenance: { formula: "urmăritori × rata de acoperire a unui reel (4,1–6,65 %)", inputs: [{ label: "Urmăritori", value: formatNumber(followers), source: "declared" }, { label: "Preț reel", value: formatLei(price), source: "declared" }], confidence: est.confidence } },
    { id: "engagement", label: "Engagement", value: formatPercent(best), detail: `Media creatorilor ~${formatPercent(ENGAGEMENT_CREATORS)}, conturi de firmă ~${formatPercent(ENGAGEMENT_BRANDS)}`, provenance: { formula: "(aprecieri + comentarii) ÷ urmăritori, cea mai bună platformă", inputs: [{ label: "Engagement declarat", value: formatPercent(best), source: "declared" }, { label: "Media RO (MOCAPP + HypeAuditor)", value: `${formatPercent(ENGAGEMENT_CREATORS)} / ${formatPercent(ENGAGEMENT_BRANDS)}`, source: "measured" }], confidence: "medium" } },
    { id: "cpm", label: "Cât plătește firma la 1.000 de vizualizări", value: Number.isFinite(est.cpmLei.mid) ? formatLeiPrecise(est.cpmLei.mid) : "–", detail: `Creatori Reels SUA/UK: ${REELS_CPM.low}–${REELS_CPM.high} lei`, provenance: { formula: "preț × 1.000 ÷ vizualizări estimate", inputs: [{ label: "Creatori Reels, SUA/UK (Modash)", value: `${REELS_CPM.low}–${REELS_CPM.high} lei`, source: "estimated" }], confidence: est.confidence } },
  ];
  return { budget, tiles: estimate, per100: null, estimated: true, basis: null };
}
