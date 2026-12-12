import { describe, expect, it } from "vitest";
import { CreateProfileRequest, MatchRequest } from "./api";
import { Brief } from "./domain";

// Fictional example (hackathon rule: no real people or companies).
const localSneakerBrief = {
  idea: "Launch reel for our new limited sneaker drop, filmed in the shop.",
  niche: "sneakers-streetwear",
  deliverable: "reel-short-video",
  platforms: ["instagram"],
  budget: { min: 150, max: 400 },
  reach: "local",
  location: { city: "Bacău", country: "ro" },
};

describe("contract", () => {
  it("accepts a local brief and normalises the country code", () => {
    const brief = Brief.parse(localSneakerBrief);
    expect(brief.location?.country).toBe("RO");
  });

  it("rejects a local brief without a location", () => {
    const result = Brief.safeParse({ ...localSneakerBrief, location: undefined });
    expect(result.success).toBe(false);
  });

  it("rejects a budget where min > max", () => {
    const result = Brief.safeParse({ ...localSneakerBrief, budget: { min: 500, max: 100 } });
    expect(result.success).toBe(false);
  });

  it("defaults the match limit to 5", () => {
    expect(MatchRequest.parse({ brief: localSneakerBrief }).limit).toBe(5);
  });

  it("accepts a small creator profile without engagement data", () => {
    const result = CreateProfileRequest.safeParse({
      role: "creator",
      displayName: "Fictional Creator",
      location: { city: "Bacău", country: "RO" },
      platforms: [{ platform: "instagram", followers: 15000 }],
      niches: ["sneakers-streetwear", "local-life"],
      deliverables: [{ deliverable: "reel-short-video", priceFrom: 120 }],
    });
    expect(result.success).toBe(true);
  });
});
