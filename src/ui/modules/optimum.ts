/**
 * M9 on mocks — TODO(engine): replace with `optimizeCampaign` / `sensitivity` / `paretoFrontier` from src/engine/math.ts
 * once 2a pushes. Exact search over every 2–5 subset (≤ 10 candidates → a few hundred subsets), money via contract.
 */
import { campaignCost, CAMPAIGN_CREATORS } from "@contract/offers";
import type { Plan } from "@contract/domain";
import type { CampaignPick, SensitivityStep } from "./types";

export type Candidate = { id: string; priceLei: number; value: number; score: number; city: string };

/** Two parties from the same city reach partly the same people: −15 % of the smaller one's value (TODO(engine): audience overlap). */
const SAME_CITY_OVERLAP = 0.15;

function subsets<T>(items: T[], min: number, max: number): T[][] {
  const out: T[][] = [];
  const walk = (start: number, current: T[]) => {
    if (current.length >= min) out.push([...current]);
    if (current.length === max) return;
    for (let i = start; i < items.length; i += 1) walk(i + 1, [...current, items[i] as T]);
  };
  walk(0, []);
  return out;
}

function evaluate(group: Candidate[], plan: Plan): CampaignPick {
  const rawValue = group.reduce((t, c) => t + c.value, 0);
  let overlapPenalty = 0;
  for (let i = 0; i < group.length; i += 1) {
    for (let j = i + 1; j < group.length; j += 1) {
      const a = group[i] as Candidate;
      const b = group[j] as Candidate;
      if (a.city === b.city) overlapPenalty += Math.round(Math.min(a.value, b.value) * SAME_CITY_OVERLAP);
    }
  }
  return {
    ids: group.map((c) => c.id),
    costLei: campaignCost(group.map((c) => ({ amountLei: c.priceLei })), plan),
    value: rawValue - overlapPenalty,
    rawValue,
    overlapPenalty,
  };
}

/** The 2–5 parties with the most value whose prices + commissions fit the budget; null when nothing fits. */
export function optimizeCampaign(candidates: Candidate[], budgetLei: number, plan: Plan): CampaignPick | null {
  let best: CampaignPick | null = null;
  for (const group of subsets(candidates, CAMPAIGN_CREATORS.min, CAMPAIGN_CREATORS.max)) {
    const pick = evaluate(group, plan);
    if (pick.costLei > budgetLei) continue;
    if (!best || pick.value > best.value || (pick.value === best.value && pick.costLei < best.costLei)) best = pick;
  }
  return best;
}

/** "+200 lei → …": what a bigger budget would add. */
export function sensitivity(candidates: Candidate[], budgetLei: number, plan: Plan, deltas = [100, 200, 500]): SensitivityStep[] {
  const base = optimizeCampaign(candidates, budgetLei, plan);
  return deltas.map((deltaLei) => {
    const pick = optimizeCampaign(candidates, budgetLei + deltaLei, plan);
    return {
      deltaLei,
      pick,
      extraParties: (pick?.ids.length ?? 0) - (base?.ids.length ?? 0),
      extraValue: (pick?.value ?? 0) - (base?.value ?? 0),
    };
  });
}

/** Pareto frontier on (score ↑, price ↓): nobody else is both better and cheaper → "Cel mai bun raport". */
export function paretoFrontier(items: { id: string; score: number; priceLei: number }[]): string[] {
  return items
    .filter((a) => !items.some((b) => b.id !== a.id && b.score >= a.score && b.priceLei <= a.priceLei && (b.score > a.score || b.priceLei < a.priceLei)))
    .map((a) => a.id);
}
