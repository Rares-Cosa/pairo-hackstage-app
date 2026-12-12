import { describe, expect, it } from "vitest";
import { AD_LIBRARY, GBP_REVIEWS, INSTAGRAM, META_INSIGHTS } from "./fixtures";
import { activeAds, adsByRegion, cityName, misplacedBudget, reviewStats, zonePotential } from "./analysis";

describe("fixtures", () => {
  it("are all marked as demo data for the demo business", () => {
    for (const f of [GBP_REVIEWS, META_INSIGHTS, AD_LIBRARY, INSTAGRAM]) {
      expect(f.source).toBe("demo-fixture");
      expect(f.businessId).toBe("bz-01");
    }
  });
  it("are self-consistent (average and count match the reviews)", () => {
    const r = GBP_REVIEWS.response;
    expect(r.totalReviewCount).toBe(r.reviews.length);
    expect(reviewStats(r).average).toBeCloseTo(r.averageRating, 2);
  });
});

describe("reviewStats", () => {
  const stats = reviewStats(GBP_REVIEWS.response);
  it("counts stars and replies", () => {
    expect(stats.count).toBe(8);
    expect(stats.byStars).toEqual({ 1: 1, 2: 1, 3: 0, 4: 2, 5: 4 });
    expect(stats.replied).toBe(2);
  });
  it("finds themes, with the complaint clause of a good review counted as a complaint", () => {
    expect(stats.themes).toEqual([
      { theme: "Mărimi și stoc", positive: 1, negative: 2 },
      { theme: "Calitate", positive: 2, negative: 0 },
      { theme: "Personal", positive: 2, negative: 0 },
      { theme: "Prețuri", positive: 2, negative: 0 },
      { theme: "Livrare", positive: 0, negative: 1 },
      { theme: "Retur", positive: 0, negative: 1 },
    ]);
  });
  it("handles no reviews", () => {
    expect(reviewStats({ reviews: [], averageRating: 0, totalReviewCount: 0 })).toMatchObject({ average: 0, count: 0, themes: [] });
  });
});

describe("adsByRegion + misplacedBudget", () => {
  const regions = adsByRegion(META_INSIGHTS.response);
  it("parses Meta's string numbers and computes cost per purchase", () => {
    expect(regions.map((r) => r.region)).toEqual(["Bucharest", "Botoșani County", "Iași County", "Neamț County"]);
    expect(regions[1]).toMatchObject({ spendLei: 820, purchases: 9, costPerPurchaseLei: 91.11 });
    expect(regions.reduce((t, r) => t + r.spendShare, 0)).toBeCloseTo(1, 1);
  });
  it("flags the region where a sale costs > 1.5 × the average (2430 / 15 = 162 lei)", () => {
    expect(misplacedBudget(regions).map((r) => r.region)).toEqual(["Bucharest"]);
  });
  it("flags spend with no purchases at all", () => {
    expect(misplacedBudget([{ region: "X", spendLei: 100, impressions: 1, purchases: 0, costPerPurchaseLei: null, spendShare: 1, purchaseShare: 0 }])).toHaveLength(1);
  });
});

describe("activeAds", () => {
  it("keeps the ads still running, by reach", () => {
    const ads = activeAds(AD_LIBRARY.response, "2026-12-12");
    expect(ads.map((a) => a.id)).toEqual(["demo-ad-1", "demo-ad-2"]);
    expect(ads[0]!.locations).toEqual(["Botoșani", "Iași"]);
  });
});

describe("zonePotential", () => {
  // The demo's sneakers creators (cr-01, cr-02, cr-03, cr-09): city + audience top cities, from demo/seed.ts.
  const creators = [
    { city: "Botoșani", topCities: ["Botoșani", "Dorohoi", "Iași"] },
    { city: "Botoșani", topCities: ["Botoșani", "Roman", "Iași"] },
    { city: "Botoșani", topCities: ["Botoșani", "Dorohoi", "Piatra Neamț"] },
    { city: "Botoșani", topCities: ["Botoșani", "Dorohoi", "Săveni"] },
  ];
  it("compares where followers are with creators who reach them", () => {
    expect(zonePotential(INSTAGRAM.response, creators)).toEqual([
      { city: "Botoșani", followerShare: 0.59, creators: 4, signal: "covered" },
      { city: "Iași", followerShare: 0.18, creators: 2, signal: "opportunity" },
      { city: "Dorohoi", followerShare: 0.1, creators: 3, signal: "covered" },
      { city: "Piatra Neamț", followerShare: 0.08, creators: 1, signal: "covered" },
      { city: "Bucharest", followerShare: 0.05, creators: 0, signal: "no-creators" },
    ]);
  });
  it("reads the city out of Instagram's 'City, County' label", () => {
    expect(cityName("Iași, Iași County")).toBe("Iași");
  });
});
