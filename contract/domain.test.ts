import { describe, expect, it } from "vitest";
import { CreateProfileRequest, LoginRequest, MatchRequest, ParseBriefResponse, PriceAdviceRequest } from "./api";
import { BriefInput, Match } from "./domain";

// Fictional example (hackathon rule: no real people or companies).
const localSneakerBrief = {
  idea: "Reel filmat în magazin pentru lansarea noilor adidași.",
  niche: "sneakers-streetwear",
  deliverables: ["reel-short-video"],
  platforms: ["instagram"],
  budget: { min: 700, max: 1800 },
  reach: "local",
  location: { city: "Botoșani", country: "ro" },
};

describe("brief", () => {
  it("accepts a local brief, normalises the country, and is public by default", () => {
    const brief = BriefInput.parse(localSneakerBrief);
    expect(brief.location?.country).toBe("RO");
    expect(brief.isPublic).toBe(true);
  });

  it("rejects a local brief without a location", () => {
    expect(BriefInput.safeParse({ ...localSneakerBrief, location: undefined }).success).toBe(false);
  });

  it("rejects a budget where min > max", () => {
    expect(BriefInput.safeParse({ ...localSneakerBrief, budget: { min: 2000, max: 100 } }).success).toBe(false);
  });

  it("rejects amounts that are not whole lei", () => {
    expect(BriefInput.safeParse({ ...localSneakerBrief, budget: { min: 700.5, max: 1800 } }).success).toBe(false);
  });
});

describe("profiles", () => {
  it("accepts a small creator with a declared engagement", () => {
    const result = CreateProfileRequest.safeParse({
      role: "creator",
      displayName: "Creator Fictiv",
      location: { city: "Botoșani", country: "RO" },
      platforms: [{ platform: "instagram", handle: "creator.fictiv", followers: 15000, engagementRate: 0.045 }],
      niches: ["sneakers-streetwear", "local-life"],
      deliverables: [{ deliverable: "reel-short-video", priceFrom: 600 }],
    });
    expect(result.success).toBe(true);
  });

  it("requires an engagement rate (the main matching signal)", () => {
    const result = CreateProfileRequest.safeParse({
      role: "creator",
      displayName: "Creator Fictiv",
      location: { city: "Botoșani", country: "RO" },
      platforms: [{ platform: "instagram", followers: 15000 }],
      niches: ["local-life"],
      deliverables: [{ deliverable: "post", priceFrom: 300 }],
    });
    expect(result.success).toBe(false);
  });
});

describe("matching and auth", () => {
  it("defaults the match limit to 10", () => {
    expect(MatchRequest.parse({ briefId: "b1" }).limit).toBe(10);
  });

  it("keeps over-budget creators with their price", () => {
    const match = Match.parse({ creatorId: "c3", deliverable: "post", score: 79, reasons: ["60k pe Instagram"], price: 2200, overBudget: true });
    expect(match.overBudget).toBe(true);
  });

  it("puts a business on the free plan by default", () => {
    const result = CreateProfileRequest.parse({
      role: "business",
      name: "Magazin Fictiv",
      industry: "sneakers-streetwear",
      reach: "local",
      location: { city: "Botoșani", country: "RO" },
      goals: ["product-launch"],
      budget: { min: 700, max: 1800 },
      website: "https://magazin-fictiv.example",
      offerings: ["physical-store"],
      successMetric: "code-sales",
      customer: { ageRange: "18-24", womenShare: 0.5 },
    });
    expect(result.role === "business" && result.plan).toBe("free");
  });

  it("accepts a brief draft with missing fields", () => {
    const result = ParseBriefResponse.safeParse({
      draft: { idea: "Vrem un reel în magazin pentru lansare.", niche: "sneakers-streetwear" },
      missing: ["budget", "platforms"],
    });
    expect(result.success).toBe(true);
  });

  it("asks for price advice without usage rights by default", () => {
    expect(PriceAdviceRequest.parse({ deliverable: "reel-short-video" }).usageRights).toBe(false);
  });

  it("logs in with email and role only", () => {
    expect(LoginRequest.safeParse({ email: "demo@collably.test", role: "business" }).success).toBe(true);
    expect(LoginRequest.safeParse({ email: "demo@collably.test", role: "admin" }).success).toBe(false);
  });
});
