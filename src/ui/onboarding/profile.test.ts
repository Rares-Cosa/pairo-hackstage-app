import { describe, expect, it } from "vitest";
import type { Role } from "@contract/domain";
import { EMPTY_ANSWERS, STEPS, missing, type Answers } from "./flow";
import { suggestPrice } from "./price";
import { guessNiche } from "./niche-guess";
import { buildProfile, categoryOf, nameFromEmail } from "./profile";

const base: Answers = { ...EMPTY_ANSWERS, email: "ana.pop@demo.collably.ro", city: "Botoșani" };

const FILLED: Record<Role, Answers> = {
  creator: {
    ...base,
    platforms: [{ platform: "instagram", band: "15-50k", followers: 15_000, handle: "@ana.pop" }],
    collabTerms: ["usage-rights-ads"],
    interactions: 600,
    niches: ["sneakers-streetwear"],
    ageRange: "18-24",
    gender: "mixed",
    topCities: ["Botoșani", "Iași"],
    prices: { post: 820, "reel-short-video": 1_000 },
  },
  business: {
    ...base,
    companyName: "Sneakers Corner",
    industry: "sneakers-streetwear",
    offerings: ["physical-store", "online-shop"],
    website: "sneakers-corner.example",
    socials: { instagram: "https://www.instagram.com/sneakers.corner/" },
    reach: "local",
    goals: ["sales"],
    successMetric: "code-sales",
    budgetBand: "300-750",
    ageRange: "18-24",
    gender: "mixed",
  },
  videographer: {
    ...base,
    travelRadiusKm: 50,
    specialties: ["product"],
    equipment: "camera",
    videoPrices: { perClip: 600, halfDay: 1_200, fullDay: 2_000 },
    deliveryDays: 5,
  },
  artist: { ...base, artistKind: "dj", genres: ["house"], travelRadiusKm: 100, prices: { "live-set": 1_500 } },
  event: { ...base, eventName: "Festivalul de Vară", eventKind: "festival", eventDate: "2027-07-10", expectedAudience: 2_000, niches: ["music"], seeking: ["artist"] },
};

describe("onboarding → POST /api/profiles", () => {
  for (const role of Object.keys(FILLED) as Role[]) {
    it(`${role}: every screen is answered and the body passes the contract`, () => {
      const answers = FILLED[role];
      for (const step of STEPS[role]) expect(missing(step.id, answers, role), step.id).toBeNull();
      const built = buildProfile(role, answers);
      expect(built.ok, built.ok ? "" : built.error).toBe(true);
    });
  }

  it("creator: stores the RATE (interactions ÷ followers), the band is only a label", () => {
    const built = buildProfile("creator", FILLED.creator);
    if (!built.ok || built.body.role !== "creator") throw new Error("expected a creator body");
    expect(built.body.platforms[0]?.engagementRate).toBe(0.04);
    expect(categoryOf("creator", FILLED.creator)).toEqual({
      title: "Micro-creator",
      facts: ["comunitate foarte activă", "Sneakers și streetwear", "Botoșani"],
    });
  });

  it("skipped optional audience is left out, not invented", () => {
    const built = buildProfile("creator", { ...FILLED.creator, ageRange: null, gender: null });
    if (!built.ok || built.body.role !== "creator") throw new Error("expected a creator body");
    expect(built.body.audience).toBeUndefined();
  });

  it("creator: the optional 'what I do' text goes into the bio, trimmed; empty is fine", () => {
    const built = buildProfile("creator", { ...FILLED.creator, bio: "  Recenzii de sneakers în clipuri scurte  " });
    if (!built.ok || built.body.role !== "creator") throw new Error("expected a creator body");
    expect(built.body.bio).toBe("Recenzii de sneakers în clipuri scurte");
    expect(buildProfile("creator", { ...FILLED.creator, bio: "" }).ok).toBe(true);
    expect(buildProfile("creator", { ...FILLED.creator, bio: "x".repeat(281) }).ok).toBe(false);
  });

  it("business: \"Altceva\" + its own words goes on without a listed industry; the closest one is stored", () => {
    const answers = { ...FILLED.business, industry: null, industryOther: true, industryText: " Cafenea de specialitate " };
    expect(missing("company", answers, "business")).toBeNull();
    const built = buildProfile("business", answers);
    if (!built.ok || built.body.role !== "business") throw new Error("expected a business body");
    expect(built.body.industryText).toBe("Cafenea de specialitate");
    expect(built.body.industry).toBe("food-drinks");
    expect(categoryOf("business", answers).facts).toContain("Cafenea de specialitate");
    expect(missing("company", { ...answers, industryText: " " }, "business")).toMatch(/Scrie domeniul/);
  });

  it("business: a listed industry ignores text typed earlier under \"Altceva\"", () => {
    const built = buildProfile("business", { ...FILLED.business, industryOther: false, industryText: "Cafenea" });
    if (!built.ok || built.body.role !== "business") throw new Error("expected a business body");
    expect(built.body).toMatchObject({ industry: "sneakers-streetwear", industryText: "" });
  });

  it("the closest niche comes from word starts, longest first; otherwise Viața din oraș", () => {
    expect(guessNiche("Barbershop în centru")).toBe("beauty");
    expect(guessNiche("Bar de cartier")).toBe("food-drinks");
    expect(guessNiche("Salon de înfrumusețare")).toBe("beauty");
    expect(guessNiche("Mobilă la comandă")).toBe("home-living");
    expect(guessNiche("Aplicații mobile")).toBe("tech");
    expect(guessNiche("Servicii de curățenie")).toBe("local-life");
  });

  it("business: at most 2 goals, the city is always asked", () => {
    expect(missing("reach", { ...FILLED.business, reach: "national", city: "" }, "business")).not.toBeNull();
    expect(buildProfile("business", { ...FILLED.business, goals: ["sales", "awareness", "product-launch"] }).ok).toBe(false);
  });

  it("handles: '@ana', a pasted profile link or the bare name all save the bare handle", () => {
    const built = buildProfile("business", FILLED.business);
    if (!built.ok || built.body.role !== "business") throw new Error("expected a business body");
    expect(built.body.socials).toEqual([{ platform: "instagram", handle: "sneakers.corner" }]);
    expect(built.body.website).toBe("https://sneakers-corner.example");
    const creator = buildProfile("creator", FILLED.creator);
    if (!creator.ok || creator.body.role !== "creator") throw new Error("expected a creator body");
    expect(creator.body.platforms[0]?.handle).toBe("ana.pop");
  });

  it("creator without a handle, business without any link or customer: the screen says what is missing", () => {
    expect(missing("platforms", { ...FILLED.creator, platforms: [{ platform: "tiktok", band: "5-15k", followers: 9_000, handle: "" }] }, "creator")).toMatch(/numele de utilizator/);
    expect(missing("platforms", { ...FILLED.creator, platforms: [{ platform: "tiktok", band: "5-15k", followers: 9_000, handle: "https://www.instagram.com/ana" }] }, "creator")).not.toBeNull();
    expect(missing("links", { ...FILLED.business, website: "", socials: {} }, "business")).toMatch(/cel puțin un profil/);
    expect(missing("links", { ...FILLED.business, website: "ftp://x" }, "business")).not.toBeNull();
    expect(missing("customer", { ...FILLED.business, ageRange: null }, "business")).not.toBeNull();
    expect(missing("company", { ...FILLED.business, offerings: [] }, "business")).toMatch(/vinzi/);
  });

  it("a missing answer stops the screen with words", () => {
    expect(missing("interactions", { ...FILLED.creator, interactions: null }, "creator")).toMatch(/aprecieri/);
  });
});

describe("prefilled price stays inside the RO grid (docs/MARKET.md)", () => {
  it("nano post 300–750 lei, micro post 750–2.250 lei (normal engagement)", () => {
    for (const f of [1_000, 5_000, 9_000]) {
      const { low, high } = suggestPrice(f, 0.02, "post");
      expect(low).toBeGreaterThanOrEqual(260);
      expect(high).toBeLessThanOrEqual(840);
    }
    for (const f of [10_000, 50_000, 99_000]) {
      const { low, high } = suggestPrice(f, 0.02, "post");
      expect(low).toBeGreaterThanOrEqual(660);
      expect(high).toBeLessThanOrEqual(2_520);
    }
  });
  it("a reel costs more than a post", () => {
    expect(suggestPrice(20_000, 0.03, "reel-short-video").low).toBeGreaterThan(suggestPrice(20_000, 0.03, "post").low);
  });
});

it("display name comes from the email", () => {
  expect(nameFromEmail("ana.pop@demo.collably.ro")).toBe("Ana Pop");
});
