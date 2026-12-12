import { describe, expect, it } from "vitest";
import { campaignCost } from "@contract/offers";
import {
  REACH_BOUNDS,
  commissionRate,
  confidenceOf,
  estimateKpi,
  learnedRatio,
  normalize,
  optimizeCampaign,
  overlap,
  paretoFrontier,
  sensitivity,
  type Candidate,
} from "./math";

const cand = (id: string, priceLei: number, score: number, views: number, cities: string[], ageIndex?: number): Candidate => ({
  id,
  priceLei,
  score,
  views,
  engagements: Math.round(views / 10),
  cities,
  ageIndex,
});

describe("normalize", () => {
  it("maps min to 0 and max to 1", () => {
    expect(normalize([10, 20, 30])).toEqual([0, 0.5, 1]);
  });
  it("gives everyone 1 when all values are equal", () => {
    expect(normalize([5, 5, 5])).toEqual([1, 1, 1]);
  });
  it("uses a log scale for followers: 5k→50k counts more than 500k→545k", () => {
    const [a, b, c, d] = normalize([5_000, 50_000, 500_000, 545_000], { log: true });
    expect(b! - a!).toBeGreaterThan(d! - c!);
  });
  it("sends non-finite or negative values to 0 and ignores them for min/max", () => {
    expect(normalize([Number.NaN, 10, 20, -1])).toEqual([0, 0, 1, 0]);
    expect(normalize([])).toEqual([]);
  });
});

describe("estimateKpi", () => {
  const base = { followers: 10_000, engagementRate: 0.05, estimatedViews: 550, priceLei: 500, source: "declared" as const };

  it("bounds views by the sourced reach rates", () => {
    const k = estimateKpi(base);
    expect(k.views).toEqual({ low: 10_000 * REACH_BOUNDS.low, mid: 550, high: 665 });
    expect(k.views.low).toBeLessThanOrEqual(k.views.mid);
    expect(k.views.mid).toBeLessThanOrEqual(k.views.high);
  });
  it("orders CPM best case first (most views = lowest CPM)", () => {
    const k = estimateKpi(base);
    expect(k.cpmLei.low).toBeLessThanOrEqual(k.cpmLei.mid);
    expect(k.cpmLei.mid).toBeLessThanOrEqual(k.cpmLei.high);
    expect(k.cpmLei.mid).toBeCloseTo((500 / 550) * 1000, 1);
  });
  it("uses followers × engagement rate for interactions", () => {
    expect(estimateKpi(base).engagements.mid).toBe(500);
  });
  it("falls back to the middle of the bounds when api has no estimate", () => {
    expect(estimateKpi({ ...base, estimatedViews: null }).views.mid).toBe(Math.round(10_000 * 0.05375));
  });
  it("applies the creator's history and then claims high confidence", () => {
    const k = estimateKpi({ ...base, historyRatio: 2 });
    expect(k.views.mid).toBe(1100);
    expect(k.confidence).toBe("high");
    expect(estimateKpi(base).confidence).toBe("medium");
    expect(estimateKpi({ ...base, source: "estimated" }).confidence).toBe("low");
  });
  it("never divides by zero", () => {
    const k = estimateKpi({ ...base, followers: 0, estimatedViews: 0, engagementRate: 0 });
    expect(k.cpmLei.mid).toBe(Number.POSITIVE_INFINITY);
    expect(k.cpeLei.mid).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("confidenceOf", () => {
  it("maps the data source to a confidence", () => {
    expect([confidenceOf("measured"), confidenceOf("declared"), confidenceOf("estimated")]).toEqual(["high", "medium", "low"]);
  });
});

describe("learnedRatio", () => {
  it("is 1 with no history", () => {
    expect(learnedRatio([])).toBe(1);
  });
  it("moves towards the real ratio as collaborations accumulate", () => {
    const one = learnedRatio([{ actualViews: 2000, estimatedViews: 1000 }]);
    const many = learnedRatio(Array.from({ length: 30 }, () => ({ actualViews: 2000, estimatedViews: 1000 })));
    expect(one).toBe(1.25);
    expect(many).toBeGreaterThan(one);
    expect(many).toBeLessThan(2);
  });
  it("skips collaborations without an estimate", () => {
    expect(learnedRatio([{ actualViews: 500, estimatedViews: 0 }])).toBe(1);
  });
});

describe("paretoFrontier", () => {
  it("keeps only the ids nobody beats on both score and price", () => {
    const ids = paretoFrontier([
      { id: "a", score: 90, priceLei: 900 },
      { id: "b", score: 80, priceLei: 400 },
      { id: "c", score: 70, priceLei: 500 }, // beaten by b
      { id: "d", score: 60, priceLei: 200 },
    ]);
    expect(ids).toEqual(["a", "b", "d"]);
  });
  it("keeps exact ties on both", () => {
    expect(paretoFrontier([{ id: "a", score: 80, priceLei: 400 }, { id: "b", score: 80, priceLei: 400 }])).toEqual(["a", "b"]);
  });
});

describe("overlap", () => {
  it("is the Jaccard of cities, case-insensitive", () => {
    expect(overlap(cand("a", 1, 1, 1, ["Cluj", "Iași"]), cand("b", 1, 1, 1, ["cluj"]))).toBe(0.5);
  });
  it("shrinks with distant age bands", () => {
    expect(overlap(cand("a", 1, 1, 1, ["Cluj"], 1), cand("b", 1, 1, 1, ["Cluj"], 3))).toBe(0);
    expect(overlap(cand("a", 1, 1, 1, ["Cluj"], 1), cand("b", 1, 1, 1, ["Cluj"], 2))).toBe(0.5);
  });
  it("is 0 with no cities", () => {
    expect(overlap(cand("a", 1, 1, 1, []), cand("b", 1, 1, 1, []))).toBe(0);
  });
});

/** Brute force over every subset, to prove the optimiser is exact. */
function bruteForce(cs: Candidate[], budget: number, min: number, max: number): number {
  let best = -1;
  for (let mask = 1; mask < 1 << cs.length; mask++) {
    const set = cs.filter((_, i) => mask & (1 << i));
    if (set.length < min || set.length > max) continue;
    if (campaignCost(set.map((c) => ({ amountLei: c.priceLei })), "free") > budget) continue;
    let v = set.reduce((t, c) => t + c.views, 0);
    for (let i = 0; i < set.length; i++)
      for (let j = i + 1; j < set.length; j++) v -= 0.5 * overlap(set[i]!, set[j]!) * Math.min(set[i]!.views, set[j]!.views);
    best = Math.max(best, Math.round(v));
  }
  return best;
}

describe("optimizeCampaign", () => {
  const cities = ["București", "Cluj", "Iași", "Timișoara", "Brașov"];
  const pool = Array.from({ length: 12 }, (_, i) =>
    cand(`c${i}`, 200 + ((i * 137) % 900), 50 + ((i * 29) % 50), 400 + ((i * 311) % 2500), [cities[i % 5]!, cities[(i + 2) % 5]!], i % 6),
  );

  it("stays within budget, prices + commission included", () => {
    const pick = optimizeCampaign({ candidates: pool, budgetLei: 2500, plan: "free", objective: "views" })!;
    expect(pick.costLei).toBeLessThanOrEqual(2500);
    expect(pick.costLei).toBe(campaignCost(pick.ids.map((id) => ({ amountLei: pool.find((c) => c.id === id)!.priceLei })), "free"));
    expect(pick.ids.length).toBeGreaterThanOrEqual(2);
    expect(pick.ids.length).toBeLessThanOrEqual(5);
  });
  it("finds the same value as a brute force over every subset", () => {
    for (const budget of [800, 1500, 2500, 4000]) {
      const pick = optimizeCampaign({ candidates: pool, budgetLei: budget, plan: "free", objective: "views" });
      expect(pick?.value ?? -1).toBe(bruteForce(pool, budget, 2, 5));
    }
  });
  it("prefers parties whose audiences do not overlap", () => {
    const cs = [cand("a", 100, 90, 1000, ["Cluj"]), cand("b", 100, 90, 1000, ["Cluj"]), cand("c", 100, 80, 900, ["Iași"])];
    const pick = optimizeCampaign({ candidates: cs, budgetLei: 300, plan: "free", objective: "views", max: 2 })!;
    expect(pick.ids.sort()).toEqual(["a", "c"]);
    expect(pick.overlapPenalty).toBe(0);
  });
  it("always keeps what the business ticked, even outside the pool", () => {
    const pick = optimizeCampaign({ candidates: pool, budgetLei: 4000, plan: "pro", objective: "engagements", mustInclude: ["c11"], pool: 3 })!;
    expect(pick.ids).toContain("c11");
  });
  it("returns null when no pair fits the budget", () => {
    expect(optimizeCampaign({ candidates: pool, budgetLei: 300, plan: "free", objective: "views" })).toBeNull();
  });
  // No wall-clock assertion (flaky on a busy laptop); vitest's 5 s test timeout is the guard.
  it("searches only the best 20 of a larger list, up to 5 parties", () => {
    const big = Array.from({ length: 40 }, (_, i) => cand(`b${i}`, 150 + ((i * 53) % 700), (i * 17) % 100, 300 + ((i * 97) % 3000), [cities[i % 5]!]));
    const top20 = new Set([...big].sort((a, b) => b.score - a.score || a.priceLei - b.priceLei).slice(0, 20).map((c) => c.id));
    const pick = optimizeCampaign({ candidates: big, budgetLei: 100_000, plan: "free", objective: "views" })!;
    expect(pick.ids).toHaveLength(5);
    expect(pick.ids.every((id) => top20.has(id))).toBe(true);
  });
});

describe("sensitivity", () => {
  it("shows what extra budget buys, never less than now", () => {
    const cs = [cand("a", 300, 90, 1000, ["Cluj"]), cand("b", 300, 80, 800, ["Iași"]), cand("c", 300, 70, 700, ["Brașov"])];
    const steps = sensitivity({ candidates: cs, budgetLei: 700, plan: "free", objective: "views" }, [0, 400]);
    expect(steps[0]).toMatchObject({ deltaLei: 0, extraParties: 0, extraValue: 0 });
    expect(steps[1]).toMatchObject({ deltaLei: 400, extraParties: 1, extraValue: 700 });
  });
});

describe("commissionRate", () => {
  it("reads the plan's rate from the contract", () => {
    expect([commissionRate("free"), commissionRate("pro")]).toEqual([0.1, 0.07]);
  });
});
