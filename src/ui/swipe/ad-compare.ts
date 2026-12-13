/**
 * A creator next to a Meta ad in the business's industry, for the same budget.
 * Honest by design (docs/MARKET.md): the ad usually wins on raw views; a small, close community wins on people who react
 * and, when there are code sales, on cost per sale. Ad figures are FICTIONAL averages (demo/seed-ad-benchmarks.ts).
 */
import type { Niche } from "@contract/domain";
import { AD_BENCHMARKS } from "../../../demo/seed-ad-benchmarks";
import type { CreatorRow } from "./logic";

export const COMPARE_BUDGET_LEI = 1000;

export type Side = { views: number | null; engagedPer1000: number; costPerSale: number | null };
export type AdComparison = { niche: Niche; ad: Side; creator: Side; engagementTimes: number };

const round = (v: number) => Math.round(v);

export function compareWithAd(row: CreatorRow, niche: Niche, budgetLei = COMPARE_BUDGET_LEI): AdComparison {
  const bench = AD_BENCHMARKS[niche];
  const { costLei, views, costPerSale } = row.results;
  return {
    niche,
    ad: { views: round((budgetLei / bench.cpmLei) * 1000), engagedPer1000: round(bench.engagementRate * 1000), costPerSale: bench.costPerSaleLei },
    creator: {
      views: costLei > 0 && views > 0 ? round((views / costLei) * budgetLei) : null,
      engagedPer1000: round(row.engagementRate * 1000),
      costPerSale: costPerSale === null ? null : round(costPerSale),
    },
    engagementTimes: Math.round((row.engagementRate / bench.engagementRate) * 10) / 10,
  };
}
