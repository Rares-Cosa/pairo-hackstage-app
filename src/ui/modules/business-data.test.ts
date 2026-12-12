import { describe, expect, it } from "vitest";
import { campaignCost } from "@contract/offers";
import { canApprove } from "@/engine/checks";
import { CANDIDATES, launchOptimum } from "./business-data";

describe("launchOptimum (engine M9 + M8 on the demo seed)", () => {
  const optimum = launchOptimum();

  it("picks 2–5 parties within the budget, commissions included", () => {
    expect(optimum.pick).not.toBeNull();
    expect(optimum.parties.length).toBeGreaterThanOrEqual(2);
    expect(optimum.parties.length).toBeLessThanOrEqual(5);
    expect(optimum.totalLei).toBeLessThanOrEqual(optimum.budgetLei);
    expect(optimum.totalLei).toBe(campaignCost(optimum.parties.map((p) => ({ amountLei: p.amountLei })), "free"));
  });

  it("pays everyone at least their price and passes the money checks", () => {
    for (const p of optimum.parties) expect(p.amountLei).toBeGreaterThanOrEqual(p.priceLei);
    expect(optimum.votes).toHaveLength(3);
    expect(canApprove(optimum.votes)).toBe(true);
  });

  it("reports views as an interval around the optimiser's value", () => {
    const v = optimum.views;
    expect(v).not.toBeNull();
    expect(v!.low).toBeLessThanOrEqual(v!.mid);
    expect(v!.mid).toBeLessThanOrEqual(v!.high);
  });

  it("builds every candidate with audience cities for the overlap", () => {
    expect(CANDIDATES.length).toBeGreaterThan(2);
    for (const c of CANDIDATES) expect(c.cities.length).toBeGreaterThan(0);
  });
});
