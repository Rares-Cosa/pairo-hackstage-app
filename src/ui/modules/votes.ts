/**
 * M8 on mocks — TODO(engine): the rule validator (veto), the value check (no AI) and the risk agent (one short AI
 * call) come from src/engine once 2a pushes. Here: the same three checks, rules only, before a human approves money.
 */
import { campaignCost } from "@contract/offers";
import type { Plan } from "@contract/domain";
import { formatLei } from "../format";
import type { AgentVote } from "./types";

export type VoteParty = { id: string; name: string; priceLei: number; amountLei: number; busyOn?: string[] };

export function campaignVotes(parties: VoteParty[], budgetLei: number, plan: Plan, eventDate: string | null): AgentVote[] {
  const cost = campaignCost(parties.map((p) => ({ amountLei: p.amountLei })), plan);
  const under = parties.filter((p) => p.amountLei < p.priceLei);
  const busy = eventDate ? parties.filter((p) => p.busyOn?.includes(eventDate)) : [];
  return [
    {
      validator: "budget",
      ok: cost <= budgetLei,
      reason: cost <= budgetLei ? `${formatLei(cost)} cu comisionul, din ${formatLei(budgetLei)}` : `${formatLei(cost)} depășește bugetul de ${formatLei(budgetLei)}`,
    },
    {
      validator: "value",
      ok: under.length === 0,
      reason: under.length === 0 ? "Fiecare primește cel puțin prețul lui" : `Sub preț: ${under.map((p) => p.name).join(", ")}`,
    },
    {
      validator: "risk",
      ok: busy.length === 0,
      reason: busy.length === 0 ? "Toți sunt liberi la data lansării" : `Ocupați la data lansării: ${busy.map((p) => p.name).join(", ")}`,
    },
  ];
}

/** The rule validator has the veto: any "no" blocks the approve button. */
export const votesPass = (votes: AgentVote[]) => votes.every((v) => v.ok);
