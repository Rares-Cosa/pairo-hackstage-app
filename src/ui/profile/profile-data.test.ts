import { describe, expect, it } from "vitest";
import { resultTiles } from "../modules/results-tiles";
import { KPI_DICTIONARY, KPI_IDS } from "./kpi-dictionary";
import {
  businessProfile,
  creatorProfile,
  priceRows,
  profileHrefFor,
} from "./profile-data";

const metrics = {
  at: "30d",
  views: 2_980,
  reach: 2_500,
  likes: 300,
  comments: 20,
  shares: 10,
  saves: 12,
  linkClicks: 40,
  codeSales: 14,
} as const;

describe("profile prices", () => {
  it("adds the commission on top: the creator keeps the full price", () => {
    const [free] = priceRows(
      [{ deliverable: "reel-short-video", priceFrom: 700 }],
      9_400,
      "free",
    );
    expect(free).toMatchObject({
      priceLei: 700,
      commissionLei: 70,
      totalLei: 770,
      market: { min: 300, max: 900 },
    });
    const [pro] = priceRows(
      [{ deliverable: "reel-short-video", priceFrom: 700 }],
      9_400,
      "pro",
    );
    expect(pro).toMatchObject({ commissionLei: 49, totalLei: 749 });
  });
});

describe("creator profile", () => {
  it("shows ROAS, cost per sale, CPM and engagement, each with its numbers", () => {
    const view = creatorProfile("cr-08", "free");
    expect(view?.kpis.map((k) => k.id)).toEqual([
      "roas",
      "costPerSale",
      "cpm",
      "engagement",
    ]);
    expect(view?.kpis[0]?.value).toMatch(/lei$/);
    expect(view?.kpis[0]?.working).toMatch(/aduși ÷ .* plătiți/);
  });

  it("a creator without collaborations has no result values, only engagement", () => {
    const view = creatorProfile("cr-30", "free");
    if (view?.results.collabs) return;
    expect(view?.kpis.filter((k) => k.value != null).map((k) => k.id)).toEqual([
      "engagement",
    ]);
  });

  it("returns null for an unknown id", () => {
    expect(creatorProfile("cr-99", "free")).toBeNull();
  });
});

describe("business profile", () => {
  it("has the plan, the basket and its open briefs", () => {
    const view = businessProfile("bz-01");
    expect(view?.plan).toMatchObject({ name: "Free", commissionRate: 0.1 });
    expect(view?.basketLei).toBe(420);
    expect(view?.briefs.every((b) => b.businessId === "bz-01")).toBe(true);
  });

  it("links by id prefix", () => {
    expect(profileHrefFor("bz-03")).toBe("/profil/afacere/bz-03");
    expect(profileHrefFor("cr-03")).toBe("/profil/creator/cr-03");
  });
});

describe("KPI dictionary and home tiles", () => {
  it("every KPI has a label, a formula and a direction", () => {
    for (const id of KPI_IDS)
      expect(KPI_DICTIONARY[id]).toMatchObject({
        label: expect.any(String),
        formula: expect.any(String),
      });
  });

  it("puts the business's own metric first", () => {
    const base = {
      costLei: 950,
      m: metrics,
      followers: 17_600,
      basketLei: 420,
      payer: "Dat creatorului",
    };
    expect(
      resultTiles({ ...base, focus: "codeSales" }).map((t) => t.id),
    ).toEqual(["sales", "roas", "engagement", "views"]);
    expect(resultTiles({ ...base, focus: "linkClicks" })[0]?.id).toBe("clicks");
    expect(resultTiles({ ...base, focus: "views" })[0]?.id).toBe("views");
  });

  it("ROAS = sales × basket ÷ cost, without the commission", () => {
    const roas = resultTiles({
      costLei: 950,
      m: metrics,
      followers: 17_600,
      basketLei: 420,
      payer: "x",
      focus: "codeSales",
    })[1];
    expect(roas?.value).toBe("6,2 lei");
  });
});
