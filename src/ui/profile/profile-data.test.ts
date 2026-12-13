import { describe, expect, it } from "vitest";
import { BUSINESSES, CREATORS, CREATOR_RATINGS } from "../../../demo/seed";
import { COLLAB_REVIEWS } from "../../../demo/seed-reviews";
import { PAST_COLLABS } from "../../../demo/seed-swipe";
import { businessProfileView, creatorProfileView, summarize, trustLevel } from "./profile-data";

describe("public profile", () => {
  it("every past collaboration has a review about the creator, and seeded businesses review back", () => {
    const seeded = new Set(BUSINESSES.map((b) => b.name));
    for (const c of PAST_COLLABS) {
      expect(COLLAB_REVIEWS[c.id]?.aboutCreator, c.id).toBeDefined();
      expect(Boolean(COLLAB_REVIEWS[c.id]?.aboutBusiness), c.id).toBe(seeded.has(c.businessName));
    }
    expect(Object.keys(COLLAB_REVIEWS).sort()).toEqual(PAST_COLLABS.map((c) => c.id).sort());
  });

  it("a creator's rating never counts more reviews than collaborations", () => {
    for (const c of CREATORS) {
      const view = creatorProfileView(c.id)!;
      expect(view.reviews.count).toBe(view.collabs.length);
      expect(CREATOR_RATINGS[c.id]).toEqual({ average: view.reviews.average, count: view.reviews.count });
    }
  });

  it("creator: results, best value rank and links to seeded businesses", () => {
    const vlad = creatorProfileView("cr-01")!;
    expect(vlad.collabs).toHaveLength(3);
    expect(vlad.collabs[0]!.date >= vlad.collabs[1]!.date).toBe(true);
    expect(vlad.collabs.find((c) => c.partnerName === "Pasul Sneakers")?.partnerHref).toBe("/afaceri/bz-01");
    expect(vlad.collabs.find((c) => c.partnerName === "Talpa Albă Iași")?.partnerHref).toBeNull();
    expect(vlad.bestValue.rank).toBeGreaterThan(0);
    expect(vlad.trust.level).toBe("proven");
    expect(vlad.trust.facts.at(-1)?.source).toBe("declared");
  });

  it("a creator without collaborations is new, with no rating and no rank", () => {
    const view = creatorProfileView("cr-06")!;
    expect(view.collabs).toHaveLength(0);
    expect(view.reviews.average).toBeNull();
    expect(view.bestValue.rank).toBeNull();
    expect(view.trust.level).toBe("new");
  });

  it("business: collaborations by its name, creators worked with, best collaboration", () => {
    const pasul = businessProfileView("bz-01")!;
    expect(pasul.collabs).toHaveLength(5);
    expect(pasul.creatorsWorkedWith).toBe(5);
    expect(pasul.collabs.every((c) => c.partnerHref?.startsWith("/creatori/cr-"))).toBe(true);
    expect(pasul.bestCollab?.roas).toBe(Math.max(...pasul.collabs.map((c) => c.roas ?? 0)));
    expect(pasul.reviews.count).toBe(5);
  });

  it("unknown ids give null; the trust rule and the summary are exact", () => {
    expect(creatorProfileView("nobody")).toBeNull();
    expect(businessProfileView("cr-01")).toBeNull();
    expect(trustLevel(3, 4.5)).toBe("proven");
    expect(trustLevel(3, 4.4)).toBe("growing");
    expect(trustLevel(0, null)).toBe("new");
    expect(summarize([5, 4, 4])).toEqual({ average: 4.3, count: 3, byStars: { 1: 0, 2: 0, 3: 0, 4: 2, 5: 1 } });
  });

  it("offers: final price = creator + commission, past averages per deliverable, proven ones first", () => {
    const bianca = creatorProfileView("cr-02", "free")!;
    expect(bianca.offers.map((o) => o.deliverable).slice(0, 2)).toEqual(["ugc", "reel-short-video"]);
    const reel = bianca.offers.find((o) => o.deliverable === "reel-short-video")!;
    expect(reel).toMatchObject({ priceLei: 700, commissionLei: 70, totalLei: 770, past: { collabs: 1, views: 5_200, sales: 11 } });
    expect(bianca.offers.find((o) => o.deliverable === "post")?.past).toBeNull();
    expect(bianca.averageViews).toBe(3_500);
    expect(bianca.profitable).toBe(2);
    expect(creatorProfileView("cr-02", "pro")!.offers.find((o) => o.deliverable === "reel-short-video")?.commissionLei).toBe(49);
    expect(creatorProfileView("cr-06")!.offers.every((o) => o.past === null)).toBe(true);
  });

  it("business: average paid per collaboration and its open briefs", () => {
    const pasul = businessProfileView("bz-01")!;
    expect(pasul.averagePaidLei).toBe(Math.round(pasul.results.costLei / pasul.collabs.length));
    expect(pasul.openBriefs.length).toBeGreaterThan(0);
    expect(pasul.openBriefs.every((b) => b.businessId === "bz-01" && b.isPublic)).toBe(true);
  });

  it("business analysis: only seeded for the demo business, with its shop reviews counted", () => {
    const pasul = businessProfileView("bz-01")!;
    expect(pasul.insight?.businessId).toBe("bz-01");
    expect(pasul.shopReviews).toBeGreaterThan(0);
    expect(businessProfileView("bz-06")!.insight).toBeNull();
  });

  it("creator style: tone words only at the clear ends, fit only where the demo business has one", () => {
    const bianca = creatorProfileView("cr-02")!;
    expect(bianca.style?.palette.length).toBeGreaterThanOrEqual(3);
    expect(bianca.style?.content.length).toBeGreaterThan(0);
    expect(bianca.styleFit?.score).toBe(86);
    expect(creatorProfileView("cr-06")!.style).toBeNull();
    expect(creatorProfileView("cr-10")!.styleFit).toBeNull();
  });
});
