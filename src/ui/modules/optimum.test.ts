import { describe, expect, it } from "vitest";
import { campaignCost } from "@contract/offers";
import { optimizeCampaign, paretoFrontier, sensitivity, type Candidate } from "./optimum";
import { campaignVotes, votesPass } from "./votes";

const c = (id: string, priceLei: number, value: number, score = 80, city = "Bacău"): Candidate => ({ id, priceLei, value, score, city });

describe("optimizeCampaign", () => {
  const pool = [c("a", 700, 500), c("b", 650, 480), c("c", 500, 450), c("d", 1900, 1700), c("e", 450, 100, 70, "Iași")];

  it("never goes over the budget, commission included", () => {
    const pick = optimizeCampaign(pool, 2000, "free");
    expect(pick).not.toBeNull();
    expect(pick!.costLei).toBeLessThanOrEqual(2000);
    expect(pick!.costLei).toBe(campaignCost(pick!.ids.map((id) => ({ amountLei: pool.find((p) => p.id === id)!.priceLei })), "free"));
  });

  it("returns null when not even two parties fit", () => {
    expect(optimizeCampaign(pool, 900, "free")).toBeNull();
  });

  it("penalises two parties from the same city", () => {
    const pick = optimizeCampaign([c("a", 100, 100), c("b", 100, 100)], 1000, "free")!;
    expect(pick.overlapPenalty).toBe(15);
    expect(pick.value).toBe(185);
  });

  it("a bigger budget never lowers the value", () => {
    for (const step of sensitivity(pool, 2000, "free")) expect(step.extraValue).toBeGreaterThanOrEqual(0);
  });
});

describe("paretoFrontier", () => {
  it("keeps only those nobody beats on both score and price", () => {
    const ids = paretoFrontier([
      { id: "best", score: 93, priceLei: 700 },
      { id: "cheap", score: 87, priceLei: 500 },
      { id: "worse", score: 85, priceLei: 1000 },
    ]);
    expect(ids).toEqual(["best", "cheap"]);
  });
});

describe("campaignVotes", () => {
  it("blocks when the budget, a price or the date fails", () => {
    const votes = campaignVotes([{ id: "a", name: "A", priceLei: 700, amountLei: 650, busyOn: ["2026-12-19"] }], 500, "free", "2026-12-19");
    expect(votes.map((v) => v.ok)).toEqual([false, false, false]);
    expect(votesPass(votes)).toBe(false);
  });

  it("passes 3/3 when everything fits", () => {
    expect(votesPass(campaignVotes([{ id: "a", name: "A", priceLei: 700, amountLei: 700 }], 1000, "free", "2026-12-19"))).toBe(true);
  });
});
