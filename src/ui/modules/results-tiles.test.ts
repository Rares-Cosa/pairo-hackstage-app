import { describe, expect, it } from "vitest";
import { KPI_DICTIONARY, KPI_IDS } from "./kpi-dictionary";
import { profileHref } from "./profile-link";
import { resultTiles } from "./results-tiles";

const metrics = { at: "30d", views: 2_980, reach: 2_500, likes: 300, comments: 20, shares: 10, saves: 12, linkClicks: 40, codeSales: 14 } as const;
const base = { costLei: 950, m: metrics, followers: 17_600, basketLei: 420, payer: "Dat creatorului" };

describe("KPI dictionary and home tiles", () => {
  it("every KPI has a label and a formula", () => {
    for (const id of KPI_IDS) expect(KPI_DICTIONARY[id]).toMatchObject({ label: expect.any(String), formula: expect.any(String) });
  });

  it("puts the business's own metric first", () => {
    expect(resultTiles({ ...base, focus: "codeSales" }).map((t) => t.id)).toEqual(["sales", "roas", "engagement", "views"]);
    expect(resultTiles({ ...base, focus: "linkClicks" })[0]?.id).toBe("clicks");
    expect(resultTiles({ ...base, focus: "views" })[0]?.id).toBe("views");
    expect(resultTiles({ ...base, focus: "engagements" })[0]?.id).toBe("interactions");
  });

  it("money back per leu = sales × basket ÷ cost, without the commission", () => {
    expect(resultTiles({ ...base, focus: "codeSales" })[1]?.value).toBe("6,2 lei");
    expect(resultTiles({ ...base, basketLei: null, focus: "codeSales" })[1]?.value).toBe("–");
  });

  it("links a party to its public profile by id", () => {
    expect(profileHref("bz-03")).toBe("/afaceri/bz-03");
    expect(profileHref("cr-03")).toBe("/creatori/cr-03");
  });
});
