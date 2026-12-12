/**
 * M7 + M9 for the demo business (bz-01), FICTIONAL. Every figure is computed from the seed through contract/ money
 * math (computeKpi, campaignCost, commissionFor, proposeAllocations) and the engine (src/engine: M9 optimiser,
 * M8 money checks, "De făcut azi" ranking), with its provenance.
 */
import { computeKpi } from "@contract/collabs";
import { campaignCost, commissionFor, proposeAllocations, type Offer } from "@contract/offers";
import { formatLei, formatLeiPrecise, formatNumber } from "../format";
import { load } from "../mock-store";
import { ARTISTS, BUSINESS, CREATORS, DEMO_LAUNCH_DATE, FINISHED_METRICS, MATCHES, SEED_BRIEFS, VIDEOGRAPHERS } from "../mock";
import { AGE_RANGES, type Deliverable } from "@contract/domain";
import { moneyChecks, type CheckParty } from "@/engine/checks";
import { estimateKpi, optimizeCampaign, paretoFrontier, sensitivity, type Candidate, type OptimizeInput } from "@/engine/math";
import { AGENT_LABELS, todayActions, type ActionCandidate } from "@/engine/orchestrator";
import type { AgentNote, AgentVote, CampaignPick, Interval, Kpi, SensitivityStep, TodayAction } from "./types";

/** Meta "art & collectibles" CPA, global (docs/MARKET.md): the ad reference M7 compares cost per sale with. */
export const AD_COST_PER_SALE_LEI = 172;
const HELD: Offer["status"][] = ["paid_held", "delivered", "revision_requested"];
const FINAL: Offer["status"][] = ["declined", "withdrawn", "released", "disputed"];

export function partyName(id: string): string {
  return CREATORS.find((c) => c.id === id)?.displayName ?? VIDEOGRAPHERS.find((v) => v.id === id)?.displayName ?? ARTISTS.find((a) => a.id === id)?.displayName ?? id;
}

const creatorOf = (id: string) => CREATORS.find((c) => c.id === id);
const partyCity = (id: string) => creatorOf(id)?.location.city ?? VIDEOGRAPHERS.find((v) => v.id === id)?.location.city ?? ARTISTS.find((a) => a.id === id)?.location.city ?? "";
const followersOf = (id: string) => Math.max(0, ...(creatorOf(id)?.platforms.map((p) => p.followers) ?? [0]));

export const LAUNCH_BRIEF = SEED_BRIEFS.find((b) => b.id === "br-01") ?? SEED_BRIEFS[0];

const KPIS = new Map(
  MATCHES.map((m) => [
    m.creatorId,
    estimateKpi({ followers: followersOf(m.creatorId), engagementRate: m.engagementRate ?? 0, estimatedViews: m.estimatedViews ?? null, priceLei: m.price, source: "declared" }),
  ]),
);

/** The brief's matches as engine candidates: views/engagements = mid estimates; audience = own city + top cities + age band. */
export const CANDIDATES: Candidate[] = MATCHES.filter((m) => !m.overBudget).map((m) => {
  const c = creatorOf(m.creatorId);
  const age = c?.audience?.ageRange;
  return {
    id: m.creatorId,
    priceLei: m.price,
    score: m.score,
    views: KPIS.get(m.creatorId)?.views.mid ?? 0,
    engagements: KPIS.get(m.creatorId)?.engagements.mid ?? 0,
    cities: [...new Set([partyCity(m.creatorId), ...(c?.audience?.topCities ?? [])].filter(Boolean))],
    ageIndex: age ? AGE_RANGES.indexOf(age) : undefined,
  };
});

export type OptimumParty = CheckParty & { deliverable: Deliverable };

/**
 * `totalLei` = the split amounts + commissions (what the business would pay), ≤ budget; `pick.costLei` = prices only.
 * `views` = the pick's views as an interval (sourced reach bounds), after the same overlap discount as `pick.value`.
 */
export type Optimum = {
  pick: CampaignPick | null;
  steps: SensitivityStep[];
  bestValueIds: string[];
  parties: OptimumParty[];
  budgetLei: number;
  totalLei: number;
  views: Interval | null;
  votes: AgentVote[];
};

export function launchOptimum(): Optimum {
  const budgetLei = LAUNCH_BRIEF?.budget.max ?? 0;
  const plan = BUSINESS.plan ?? "free";
  const input: OptimizeInput = { candidates: CANDIDATES, budgetLei, plan, objective: "views" };
  const pick = optimizeCampaign(input);
  const chosen = CANDIDATES.filter((c) => pick?.ids.includes(c.id));
  const deliverableOf = (id: string) => MATCHES.find((m) => m.creatorId === id)?.deliverable ?? "reel-short-video";
  const split = proposeAllocations(budgetLei, chosen.map((c) => ({ creatorId: c.id, deliverable: deliverableOf(c.id), priceLei: c.priceLei, score: c.score })), plan) ?? [];
  const parties: OptimumParty[] = chosen.map((c) => ({
    id: c.id,
    name: partyName(c.id),
    deliverable: deliverableOf(c.id),
    priceLei: c.priceLei,
    amountLei: split.find((a) => a.creatorId === c.id)?.amountLei ?? c.priceLei,
    busyOn: ARTISTS.find((a) => a.id === c.id)?.bookedDates ?? [],
  }));
  const discount = pick && pick.rawValue > 0 ? pick.value / pick.rawValue : 1;
  const sum = (k: "low" | "high") => Math.round(chosen.reduce((t, c) => t + (KPIS.get(c.id)?.views[k] ?? 0), 0) * discount);
  return {
    pick,
    steps: sensitivity(input, [200, 500]),
    bestValueIds: paretoFrontier(CANDIDATES.map((c) => ({ id: c.id, score: c.score, priceLei: c.priceLei }))),
    parties,
    budgetLei,
    totalLei: campaignCost(parties.map((p) => ({ amountLei: p.amountLei })), plan),
    views: pick ? { low: sum("low"), mid: pick.value, high: sum("high") } : null,
    votes: moneyChecks({ parties, budgetLei, plan, date: DEMO_LAUNCH_DATE }),
  };
}

export function businessKpis(): Kpi[] {
  const state = load();
  const offers = state.offers.filter((o) => o.businessId === BUSINESS.id);
  const plan = BUSINESS.plan ?? "free";
  const held = offers.filter((o) => HELD.includes(o.status)).reduce((t, o) => t + o.amount + commissionFor(o.amount, plan), 0);
  const released = offers.filter((o) => o.status === "released");
  const spent = released.reduce((t, o) => t + o.amount + commissionFor(o.amount, plan), 0);
  const last = FINISHED_METRICS[FINISHED_METRICS.length - 1];
  const finished = released[0];
  const kpi = finished && last ? computeKpi(finished.amount, last, followersOf(finished.creatorId)) : null;
  const active = offers.filter((o) => !FINAL.includes(o.status)).length;
  return [
    {
      id: "budget",
      label: "Buget cheltuit",
      value: formatLei(spent),
      detail: `Cheltuit · ${formatLei(held)} ținuți până la livrare`,
      provenance: { formula: "Σ (preț + comision) pe ofertele plătite", inputs: [{ label: "Oferte plătite, nelivrate", value: String(offers.filter((o) => HELD.includes(o.status)).length), source: "measured" }, { label: "Oferte eliberate", value: String(released.length), source: "measured" }, { label: "Comision (plan gratuit)", value: "10 %", source: "declared" }], confidence: "high" },
    },
    {
      id: "sales",
      label: "Vânzări cu codurile",
      value: formatNumber(last?.codeSales ?? 0),
      detail: "În 30 de zile, din colaborările încheiate",
      provenance: { formula: "Σ vânzări cu codul colaborării, la 30 de zile", inputs: [{ label: "Cod", value: finished?.discountCode ?? "–", source: "measured" }, { label: "Vânzări (24 h / 7 z / 30 z)", value: FINISHED_METRICS.map((m) => m.codeSales).join(" / "), source: "measured" }], confidence: "high" },
    },
    {
      id: "cps",
      label: "Cost pe vânzare",
      value: kpi?.costPerSale != null ? formatLeiPrecise(kpi.costPerSale) : "–",
      detail: `Reclame: ~${formatLei(AD_COST_PER_SALE_LEI)} pe vânzare (referință globală)`,
      provenance: { formula: "preț plătit creatorului ÷ vânzări cu codul", inputs: [{ label: "Preț plătit", value: formatLei(finished?.amount ?? 0), source: "measured" }, { label: "Vânzări cu codul", value: String(last?.codeSales ?? 0), source: "measured" }, { label: "Referință reclame (Meta, artă și colecții, global)", value: formatLei(AD_COST_PER_SALE_LEI), source: "estimated" }], confidence: "medium" },
    },
    {
      id: "active",
      label: "Colaborări active",
      value: String(active),
      detail: active === 0 ? "Niciuna în lucru acum" : "Trimise, acceptate sau în livrare",
      provenance: { formula: "oferte care nu sunt refuzate, retrase, eliberate sau în dispută", inputs: [{ label: "Oferte ale firmei", value: String(offers.length), source: "measured" }], confidence: "high" },
    },
  ];
}

/** "De făcut azi": candidates ranked by the engine (money to approve → delivery → reply → results → setup), max 3. */
export function businessToday(optimum: Optimum): TodayAction[] {
  const state = load();
  const campaign = state.campaigns.find((c) => c.campaign.businessId === BUSINESS.id);
  const candidates: ActionCandidate<TodayAction>[] = [];
  if (campaign) candidates.push({ kind: "approve-money", action: { id: "campaign", title: "Campania de lansare așteaptă decizia voastră", why: "Agenții au negociat; voi aprobați sau nu.", href: `/campanie/${campaign.campaign.id}`, cta: "Deschideți campania" } });
  else if (optimum.pick) candidates.push({ kind: "approve-money", dueAt: DEMO_LAUNCH_DATE, action: { id: "launch", title: `Echipa pentru lansarea din ${DEMO_LAUNCH_DATE.split("-").reverse().join(".")}`, why: `${optimum.pick.ids.length} profiluri, ${formatNumber(optimum.pick.value)} vizualizări estimate, ${formatLei(optimum.totalLei)} cu comisionul.`, href: "#campania-optima", cta: "Vedeți propunerea", votes: optimum.votes } });
  const released = state.offers.find((o) => o.businessId === BUSINESS.id && o.status === "released");
  if (released) candidates.push({ kind: "results", action: { id: "results", title: `Ce a adus colaborarea cu ${partyName(released.creatorId)}`, why: "Vânzări cu codul și costul pe vânzare, la 30 de zile.", href: `/colaborari/${released.id}`, cta: "Vedeți rezultatele" } });
  candidates.push({ kind: "setup", action: { id: "limits", title: "Verificați limita agentului vostru", why: "Agentul nu propune niciodată peste ea.", href: "/centru/agenti", cta: "Deschideți limitele" } });
  return todayActions(candidates);
}

/** M8 feed: event → agent is a fixed table (engine ROUTES, no AI); these are the sentences of the demo day. */
export function businessFeed(optimum: Optimum): AgentNote[] {
  const last = FINISHED_METRICS[FINISHED_METRICS.length - 1];
  const dj = ARTISTS.find((a) => a.id === "ar-01");
  return [
    { agent: AGENT_LABELS.matching, text: `${MATCHES.length} profiluri potrivite pentru lansare, ${MATCHES.filter((m) => m.overBudget).length} peste buget.` },
    { agent: AGENT_LABELS.style, text: `Potrivire de stil calculată pentru ${MATCHES.filter((m) => m.styleScore != null).length} profiluri.` },
    { agent: AGENT_LABELS.campaigns, text: optimum.pick ? `Echipa optimă: ${optimum.pick.ids.map(partyName).join(", ")}.` : "Nicio echipă nu încape în buget." },
    { agent: AGENT_LABELS.payments, text: "950 lei eliberați după livrarea reelului; comisionul a fost plătit de firmă." },
    { agent: AGENT_LABELS.results, text: `${formatNumber(last?.codeSales ?? 0)} vânzări cu codul în 30 de zile.` },
    { agent: AGENT_LABELS.updates, text: dj && !dj.bookedDates.includes(DEMO_LAUNCH_DATE) ? `${dj.displayName} e liber la data lansării.` : "Disponibilitățile sunt la zi." },
  ];
}
