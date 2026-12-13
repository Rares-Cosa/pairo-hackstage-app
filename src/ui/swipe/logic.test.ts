import { describe, expect, it } from "vitest";
import { collabResult, creatorRows, fit, resultFocus, opportunitiesFor, recommendedCreators, sellerFor, trackRecord, briefById } from "./logic";
import { applyTo, decide, freshSwipe, pass, requestsForBusiness, requestsForSeller, setInterest, SwipeError, unpassAll } from "./store";

const bianca = sellerFor("creator", "cr-02");
const now = "2026-12-12T12:00:00.000Z";

describe("opportunitiesFor", () => {
  it("lists only briefs that fit, best first", () => {
    const list = opportunitiesFor(bianca);
    expect(list.length).toBeGreaterThan(2);
    expect(list[0]?.brief.niche).toBe("sneakers-streetwear");
    expect(list.map((o) => o.score)).toEqual([...list.map((o) => o.score)].sort((a, b) => b - a));
  });

  it("skips local briefs in another city and briefs for another role", () => {
    const ids = opportunitiesFor(bianca).map((o) => o.brief.id);
    expect(ids).not.toContain("br-04"); // Cluj, local
    expect(ids).not.toContain("br-02"); // seeks a videographer
    expect(ids).not.toContain("br-05"); // private
  });

  it("uses the seller's own price for the cheapest deliverable the brief asks for", () => {
    const brief = briefById("br-01")!;
    expect(fit(bianca, brief)).toMatchObject({ deliverable: "reel-short-video", priceLei: 700 });
  });

  it("matches a videographer to filming briefs and an artist to live sets", () => {
    expect(opportunitiesFor(sellerFor("videographer", "vg-01")).map((o) => o.brief.id)).toContain("bx-10");
    expect(opportunitiesFor(sellerFor("artist", "ar-01")).map((o) => o.brief.id)).toContain("br-01");
  });
});

describe("results relative to cost", () => {
  it("revenue = code sales × the business's average basket", () => {
    const of01 = trackRecord("cr-01").collabs.find((c) => c.businessName === "Pasul Sneakers")!;
    expect(of01.revenueLei).toBe(14 * 420);
    expect(of01.roas).toBe(6.2);
  });

  it("totals add up, cost per sale comes from computeKpi", () => {
    const { results } = trackRecord("cr-01");
    expect(results).toMatchObject({ collabs: 3, costLei: 2_700, sales: 61, revenueLei: 5_880 + 2_280 + 1_148 });
    expect(results.costPerSale).toBe(Math.round((2_700 / 61) * 100) / 100);
    expect(results.profitLei).toBe(results.revenueLei - results.costLei);
  });

  it("a loss shows a ROAS under 1", () => {
    const loss = collabResult({ id: "x", creatorId: "cr-05", businessName: "Atlas Fit Studio", deliverable: "post", platform: "instagram", date: "2026-10-18", costLei: 1_900, views: 1, codeSales: 9 });
    expect(loss.roas).toBeLessThan(1);
  });

  it("a creator with no collaborations has empty results and is left out of the ranking", () => {
    expect(trackRecord("cr-09").results.collabs).toBe(0);
    expect(creatorRows().some((r) => r.id === "cr-09")).toBe(false);
  });

  it("sorts by the chosen figure and marks the best-value creators", () => {
    const byRoas = creatorRows("roas").map((r) => r.results.roas ?? 0);
    expect(byRoas).toEqual([...byRoas].sort((a, b) => b - a));
    expect(creatorRows().some((r) => r.bestValue)).toBe(true);
    expect(recommendedCreators("bz-01").every((r) => r.niches.includes("sneakers-streetwear"))).toBe(true);
  });
});

describe("requests", () => {
  it("apply → the business sees it pending, once", () => {
    const s = applyTo(freshSwipe(), { sellerId: "cr-02", briefId: "br-01", deliverable: "reel-short-video", priceLei: 700, now });
    expect(requestsForBusiness(s, "bz-01").find((r) => r.creatorId === "cr-02")?.status).toBe("pending");
    expect(() => applyTo(s, { sellerId: "cr-02", briefId: "br-01", deliverable: "reel-short-video", priceLei: 700, now })).toThrow(SwipeError);
  });

  it("only the owning business decides, and only once", () => {
    const s = freshSwipe();
    expect(() => decide(s, "rq-01", "bz-02", "accepted")).toThrow(SwipeError);
    const accepted = decide(s, "rq-01", "bz-01", "accepted");
    expect(requestsForSeller(accepted, "cr-08")[0]?.status).toBe("accepted");
    expect(() => decide(accepted, "rq-01", "bz-01", "declined")).toThrow(SwipeError);
  });

  it("pass hides a brief until the seller brings them back; interest is per business", () => {
    const s = pass(pass(freshSwipe(), "cr-02", "br-01"), "cr-02", "br-01");
    expect(s.passed["cr-02"]).toEqual(["br-01"]);
    expect(unpassAll(s, "cr-02").passed["cr-02"]).toEqual([]);
    expect(setInterest(s, "bz-01", "cr-08", "yes").interest).toEqual({ "bz-01": { "cr-08": "yes" } });
  });

  it("every creator shows a demo handle, biggest platform first; the card result follows the business's metric", () => {
    const rows = creatorRows("roas", undefined, true);
    expect(rows.every((r) => r.handles.length > 0 && r.handles.every((h) => h.handle.endsWith("_demo")))).toBe(true);
    expect(resultFocus("bz-01")).toBe("roas");
    expect(resultFocus("bz-06")).toBe("views");
    expect(resultFocus("bz-09")).toBe("engagement");
    expect(resultFocus("nobody")).toBe("roas");
  });
});
