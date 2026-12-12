/**
 * FICTIONAL mock of the campaign routes: AI budget split, parallel AI ↔ AI threads, replacements, approve-all.
 * Demo rule: the party `cr-03` always declines (busy on the launch day), so the replacement row can be shown.
 */
import { PLANS } from "@contract/domain";
import type { CreateCampaignRequest } from "@contract/api";
import { campaignCost, commissionFor, type Allocation } from "@contract/offers";
import type { z } from "zod";
import * as fx from "./mock";
import { negotiationMessages, plain } from "./mock-ai";
import { load, nameOf, newId, notFound, notify, plan, requireMe, save, type CampaignState } from "./mock-store";

const LAUNCH_DATE = fx.DEMO_LAUNCH_DATE;
const DECLINES = new Set(["cr-03"]);

function askOf(id: string) {
  const m = fx.MATCHES.find((item) => item.creatorId === id);
  if (!m) throw notFound("un profil din campanie");
  return m;
}

/** AI split: everyone's asking price if it fits, otherwise scaled down so amounts + commission fit the budget. */
function splitBudget(budget: number, creatorIds: string[]): z.input<typeof Allocation>[] {
  const asks = creatorIds.map(askOf);
  const available = Math.floor(budget / (1 + PLANS[plan()].commissionRate));
  const sum = asks.reduce((total, m) => total + m.price, 0);
  const factor = sum <= available ? 1 : available / sum;
  return asks.map((m) => ({
    creatorId: m.creatorId,
    deliverable: m.deliverable,
    amountLei: Math.max(10, Math.floor((m.price * factor) / 10) * 10),
    source: "ai" as const,
  }));
}

/** The seed's AI split for the demo set (cr-02, cr-08, cr-09, ar-01): 3.025 lei on a 3.000 lei budget, on purpose. */
function demoSplit(creatorIds: string[]): z.input<typeof Allocation>[] | null {
  const demo = fx.DEMO_CAMPAIGN.allocations;
  const same = demo.length === creatorIds.length && demo.every((a) => creatorIds.includes(a.creatorId));
  return same ? demo.map((a) => ({ ...a })) : null;
}

/** Over budget: the highest amount (in tens) for the smallest allocation that brings the cost within budget. */
function hint(budget: number, allocations: { creatorId: string; amountLei: number }[]): string | null {
  if (campaignCost(allocations, plan()) <= budget) return null;
  const smallest = [...allocations].sort((a, b) => a.amountLei - b.amountLei)[0];
  if (!smallest) return null;
  for (let amount = Math.floor(smallest.amountLei / 10) * 10; amount >= 10; amount -= 10) {
    const fixed = allocations.map((a) => (a === smallest ? { ...a, amountLei: amount } : a));
    const cost = campaignCost(fixed, plan());
    if (cost <= budget) return `${amount} lei pentru ${nameOf(smallest.creatorId)} → ${cost} lei în total, în buget.`;
  }
  return null;
}

function find(id: string): CampaignState {
  const found = load().campaigns.find((item) => item.campaign.id === id);
  if (!found) throw notFound("campania");
  return found;
}

export const campaign = (id: string) => find(id);

export function createCampaign(req: CreateCampaignRequest): CampaignState {
  const me = requireMe();
  if (!load().briefs.some((b) => b.id === req.briefId)) throw notFound("brief-ul");
  const allocations = req.allocations ?? demoSplit(req.creatorIds) ?? splitBudget(req.budgetLei, req.creatorIds);
  const state: CampaignState = {
    campaign: {
      id: newId("cp"), briefId: req.briefId, businessId: me.profileId ?? fx.BUSINESS.id, name: req.name,
      budgetLei: req.budgetLei, allocations, offerIds: [], replacements: [], createdAt: new Date().toISOString(),
    },
    threads: [],
    offers: [],
    cost: campaignCost(allocations, plan()),
    overBudgetHint: hint(req.budgetLei, allocations),
  };
  load().campaigns.push(state);
  save();
  return state;
}

function threadFor(state: CampaignState, allocation: z.input<typeof Allocation>) {
  const { campaign: c } = state;
  const { messages } = negotiationMessages({
    businessName: fx.BUSINESS.name, partyName: nameOf(allocation.creatorId), deliverable: allocation.deliverable,
    askingPrice: askOf(allocation.creatorId).price, maxPrice: allocation.amountLei, deadline: "19.12.2026", now: new Date(),
  });
  const declines = DECLINES.has(allocation.creatorId);
  const reply = messages[1];
  const thread = messages.slice(0, declines ? 2 : 3);
  if (declines && reply) {
    thread[1] = { ...reply, intent: "decline", proposalLei: undefined, body: "Bună ziua,\n\nVă mulțumesc pentru propunere. Din păcate, pe 19 decembrie sunt deja ocupat, așa că nu pot accepta de data aceasta.\n\nVă doresc o lansare reușită!" };
  }
  return {
    id: newId("th"), briefId: c.briefId, businessId: c.businessId, creatorId: allocation.creatorId, messages: thread,
    status: declines ? ("stopped" as const) : ("awaiting_approval" as const), offerId: null, campaignId: c.id,
  };
}

/** The next match not already in the campaign, same deliverable family, for the same amount. */
function suggestReplacement(state: CampaignState, declinedId: string, amountLei: number) {
  const taken = new Set(state.campaign.allocations.map((a) => a.creatorId));
  const role = askOf(declinedId).partyRole ?? "creator";
  const next = fx.MATCHES.find((m) => !taken.has(m.creatorId) && (m.partyRole ?? "creator") === role && !m.overBudget && !DECLINES.has(m.creatorId));
  return next ? { declinedId, suggestedId: next.creatorId, amountLei, approved: false } : null;
}

export function negotiateCampaign(id: string): CampaignState {
  const state = find(id);
  state.threads = state.campaign.allocations.map((a) => threadFor(state, a));
  state.campaign.replacements = state.threads.flatMap((t) => {
    if (t.status !== "stopped") return [];
    const amount = state.campaign.allocations.find((a) => a.creatorId === t.creatorId)?.amountLei ?? 0;
    const suggestion = suggestReplacement(state, t.creatorId, amount);
    return suggestion ? [suggestion] : [];
  });
  notify(state.campaign.businessId, "negotiation_ready", "Negocierile sunt gata: aprobați ofertele", `/campanie/${id}`);
  save();
  return state;
}

export function approveReplacement(id: string, declinedId: string): CampaignState {
  const state = find(id);
  const replacement = state.campaign.replacements?.find((r) => r.declinedId === declinedId && !r.approved);
  if (!replacement) throw notFound("înlocuitorul propus");
  replacement.approved = true;
  const allocation = { ...askAllocation(replacement.suggestedId), amountLei: replacement.amountLei };
  state.campaign.allocations = state.campaign.allocations.map((a) => (a.creatorId === declinedId ? allocation : a));
  state.threads = state.threads.filter((t) => t.creatorId !== declinedId).concat(threadFor(state, allocation));
  state.cost = campaignCost(state.campaign.allocations, plan());
  save();
  return state;
}

function askAllocation(creatorId: string): z.input<typeof Allocation> {
  const m = askOf(creatorId);
  return { creatorId, deliverable: m.deliverable, amountLei: m.price, source: "ai" };
}

function codeFor(creatorId: string): { discountCode: string; trackingSlug: string } {
  const first = plain(nameOf(creatorId)).split(/\s+/).find((word) => word !== "dj") ?? "creator";
  const word = first.replace(/[^a-z0-9]/g, "").slice(0, 10) || "creator";
  return { discountCode: `PASUL-${word.toUpperCase()}10`, trackingSlug: `${word}-${creatorId}` };
}

export function approveCampaign(id: string): CampaignState {
  const state = find(id);
  const now = new Date().toISOString();
  const ready = state.threads.filter((t) => t.status === "awaiting_approval");
  const created = ready.map((thread) => {
    const amount = thread.messages.at(-1)?.proposalLei ?? 0;
    const deliverable = state.campaign.allocations.find((a) => a.creatorId === thread.creatorId)?.deliverable ?? "reel-short-video";
    const commission = commissionFor(amount, plan());
    const offer = {
      id: newId("of"), businessId: state.campaign.businessId, creatorId: thread.creatorId, briefId: state.campaign.briefId,
      deliverable, amount, commission, businessTotal: amount + commission, deadline: LAUNCH_DATE,
      usageRights: deliverable !== "live-set", message: "", status: "sent" as const,
      history: [{ status: "sent" as const, at: now, by: "business" as const }], campaignId: state.campaign.id, ...codeFor(thread.creatorId),
    };
    thread.status = "approved";
    thread.offerId = offer.id;
    load().offers.push(offer);
    notify(thread.creatorId, "offer_received", `Ofertă nouă de la ${fx.BUSINESS.name}: ${amount} lei`, `/oferte/${offer.id}`);
    return offer;
  });
  state.offers = [...state.offers, ...created];
  state.campaign.offerIds = state.offers.map((offer) => offer.id);
  save();
  return state;
}
