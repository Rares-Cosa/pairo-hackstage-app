import { describe, expect, it } from "vitest";
import { AD_BENCHMARKS } from "../../../demo/seed-ad-benchmarks";
import { compareWithAd } from "./ad-compare";
import { creatorRows } from "./logic";

describe("creator vs Meta ad", () => {
  const rows = creatorRows("roas", undefined, true);

  it("uses the business's industry and the same budget on both sides", () => {
    const row = rows.find((r) => r.results.collabs > 0)!;
    const c = compareWithAd(row, "sneakers-streetwear");
    expect(c.ad.views).toBe(Math.round((1000 / AD_BENCHMARKS["sneakers-streetwear"].cpmLei) * 1000));
    expect(c.creator.views).toBe(Math.round((row.results.views / row.results.costLei) * 1000));
    expect(c.engagementTimes).toBeCloseTo(row.engagementRate / AD_BENCHMARKS["sneakers-streetwear"].engagementRate, 1);
  });

  it("does not invent views or sales for a creator without results", () => {
    const row = rows.find((r) => r.results.collabs === 0)!;
    const c = compareWithAd(row, "fashion");
    expect(c.creator.views).toBeNull();
    expect(c.creator.costPerSale).toBeNull();
    expect(c.creator.engagedPer1000).toBeGreaterThan(0);
  });
});
