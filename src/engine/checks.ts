/**
 * M8 — the 3 checks before a human approves money ("3/3 verificări ok" next to "Aprob").
 * Budget and price floor are rules and have the veto; availability is a rule too. The risk agent (one short AI call,
 * made by `api`) can only ADD a warning: it never turns a rule's "no" into "yes" and never blocks on its own.
 * The human decides. Shapes match src/ui/modules/votes.ts (e5) so the mock can be swapped for this.
 */
import { campaignCost } from "@contract/offers";
import type { Plan } from "@contract/domain";
import { formatLei } from "@/ui/format";

/** Only these actions get checks: money or irreversible. Everything else runs without a vote. */
export const CHECKED_ACTIONS = ["approve-campaign", "pay-offer", "release-payment", "approve-replacement"] as const;
export type CheckedAction = (typeof CHECKED_ACTIONS)[number];
export const needsChecks = (action: string): action is CheckedAction => (CHECKED_ACTIONS as readonly string[]).includes(action);

/** `advisory` = a warning from the AI risk agent: shown, but it does not block the button. */
export type AgentVote = { validator: "budget" | "value" | "risk"; ok: boolean; reason: string; advisory?: boolean };

export type CheckParty = { id: string; name: string; priceLei: number; amountLei: number; busyOn?: string[] };

export type CheckInput = {
  parties: CheckParty[];
  budgetLei: number;
  plan: Plan;
  /** The campaign/event date, if there is one (YYYY-MM-DD). */
  date: string | null;
  /** The risk agent's answer, if it ran (null = not run, or timed out). */
  aiRisk?: { ok: boolean; reason: string } | null;
};

export function moneyChecks(input: CheckInput): AgentVote[] {
  const cost = campaignCost(input.parties.map((p) => ({ amountLei: p.amountLei })), input.plan);
  const under = input.parties.filter((p) => p.amountLei < p.priceLei);
  const busy = input.date ? input.parties.filter((p) => p.busyOn?.includes(input.date as string)) : [];
  return [
    {
      validator: "budget",
      ok: cost <= input.budgetLei,
      reason:
        cost <= input.budgetLei
          ? `${formatLei(cost)} cu comisionul, din ${formatLei(input.budgetLei)}`
          : `${formatLei(cost)} depășește bugetul de ${formatLei(input.budgetLei)}`,
    },
    {
      validator: "value",
      ok: under.length === 0,
      reason: under.length === 0 ? "Fiecare primește cel puțin prețul lui" : `Sub preț: ${under.map((p) => p.name).join(", ")}`,
    },
    riskVote(busy, input.aiRisk ?? null),
  ];
}

function riskVote(busy: CheckParty[], aiRisk: { ok: boolean; reason: string } | null): AgentVote {
  if (busy.length > 0) return { validator: "risk", ok: false, reason: `Ocupați la data aleasă: ${busy.map((p) => p.name).join(", ")}` };
  if (aiRisk && !aiRisk.ok) return { validator: "risk", ok: false, advisory: true, reason: aiRisk.reason.slice(0, 160) };
  return { validator: "risk", ok: true, reason: "Toți sunt liberi la data aleasă" };
}

/** The approve button is enabled when every rule passes; an advisory warning stays visible but does not block. */
export const canApprove = (votes: AgentVote[]) => votes.every((v) => v.ok || v.advisory === true);

/** "3/3 verificări ok". */
export const checksSummary = (votes: AgentVote[]) => `${votes.filter((v) => v.ok).length}/${votes.length} verificări ok`;
