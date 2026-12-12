import { describe, expect, it } from "vitest";
import { compareMatches, CREATOR_WEIGHTS, VIDEOGRAPHER_WEIGHTS, weightedScore } from "./scoring";
import { creatorTier, engagementBand, engagementRateFrom } from "./onboarding";
import { PrecheckRequest } from "./style";
import { Notification } from "./notifications";
import { businessAgentMax, isProposalAllowed, NEGOTIATION_MAX_ROUNDS, Thread } from "./negotiation";
import { computeKpi, CpmBenchmark, sumMetrics } from "./collabs";
import { mergeAiSuggestion, StyleProfile } from "./style";
import { CampaignIdea } from "./campaigns";
import { VideographerProfile } from "./videographer";
import { CreateProfileRequest } from "./api";
import { autoReleaseDate, offerActor, canTransition, campaignCost, Offer, proposeAllocations } from "./offers";
import { CreateCampaignRequest } from "./api";
import { Match } from "./domain";

const sum = (w: Record<string, number>) => Object.values(w).reduce((a, b) => a + b, 0);

describe("scoring", () => {
  it("weights sum to 100 and engagement stays first for creators", () => {
    expect(sum(CREATOR_WEIGHTS)).toBe(100);
    expect(sum(VIDEOGRAPHER_WEIGHTS)).toBe(100);
    const max = Math.max(...Object.values(CREATOR_WEIGHTS));
    expect(CREATOR_WEIGHTS.engagement).toBe(max);
    expect(CREATOR_WEIGHTS.niche).toBeGreaterThan(CREATOR_WEIGHTS.location);
  });
  it("leaves out criteria with no data instead of scoring them 0", () => {
    const full = weightedScore({ engagement: 1, niche: 1, location: 1 }, CREATOR_WEIGHTS);
    expect(full).toBe(100);
    expect(weightedScore({}, CREATOR_WEIGHTS)).toBe(0);
    expect(weightedScore({ engagement: 0.5, niche: 0.5 }, CREATOR_WEIGHTS)).toBe(50);
    expect(weightedScore({ engagement: 2 }, CREATOR_WEIGHTS)).toBe(100);
  });
});

describe("M4 negotiation limits", () => {
  const limits = {
    askingPrice: 600,
    creator: { minPrice: 500, maxDiscount: 0.1, refusedNiches: [], available: true },
    business: { maxPrice: 700 },
  };
  it("blocks the injected '10 lei' acceptance from the creator's agent", () => {
    expect(isProposalAllowed("creator", 10, limits)).toBe(false);
  });
  it("lets the creator agent go down at most maxDiscount, never below minPrice", () => {
    expect(isProposalAllowed("creator", 540, limits)).toBe(true);
    expect(isProposalAllowed("creator", 539, limits)).toBe(false);
    const lowAsk = { ...limits, askingPrice: 520 };
    expect(isProposalAllowed("creator", 499, lowAsk)).toBe(false);
  });
  it("never lets the business agent go above its max", () => {
    expect(isProposalAllowed("business", 700, limits)).toBe(true);
    expect(isProposalAllowed("business", 701, limits)).toBe(false);
    expect(isProposalAllowed("business", 12.5, limits)).toBe(false);
  });
  it("caps a thread at 3 messages", () => {
    const msg = { fromRole: "business", subject: "Ofertă", body: "Bună ziua", intent: "offer", at: "2026-12-12T10:00:00Z", aiRunId: "r" } as const;
    const thread = { id: "t", briefId: "b", businessId: "x", creatorId: "c", status: "running", offerId: null };
    expect(NEGOTIATION_MAX_ROUNDS).toBe(3);
    expect(Thread.safeParse({ ...thread, messages: [msg, msg, msg] }).success).toBe(true);
    expect(Thread.safeParse({ ...thread, messages: [msg, msg, msg, msg] }).success).toBe(false);
  });
});

describe("M5 KPI", () => {
  const m = { at: "7d", views: 20000, reach: 15000, likes: 900, comments: 60, shares: 30, saves: 210, linkClicks: 120, codeSales: 12 } as const;
  it("computes engagement, CPM, CPE and cost per sale", () => {
    expect(computeKpi(600, m, 24000)).toEqual({ engagementRate: 0.08, engagementPerFollower: 0.05, cpm: 30, cpe: 0.5, costPerSale: 50 });
  });
  it("returns null instead of dividing by zero", () => {
    const zero = { ...m, views: 0, reach: 0, likes: 0, comments: 0, shares: 0, saves: 0, codeSales: 0 };
    expect(computeKpi(600, zero, 0)).toEqual({ engagementRate: null, engagementPerFollower: null, cpm: null, cpe: null, costPerSale: null });
  });
  it("refuses a benchmark without a source", () => {
    expect(CpmBenchmark.safeParse({ platform: "instagram", cpmLei: 10, retrievedAt: "2026-12-12" }).success).toBe(false);
  });
});

describe("M6 style", () => {
  const base = StyleProfile.parse({
    ownerType: "business",
    ownerId: "b1",
    temperature: "warm",
    description: "Scris de mână",
    fieldSources: { temperature: "ai", description: "manual" },
  });
  it("AI never overwrites a manual field, fills empty and ai fields", () => {
    const next = mergeAiSuggestion(
      base,
      { description: "Text AI", temperature: "cool", saturation: "vivid" },
      { temperature: 0.7, saturation: 0.9 },
    );
    expect(next.description).toBe("Scris de mână");
    expect(next.fieldSources.description).toBe("manual");
    expect(next.temperature).toBe("cool");
    expect(next.saturation).toBe("vivid");
    expect(next.confidence).toEqual({ temperature: 0.7, saturation: 0.9 });
    expect(base.temperature).toBe("warm");
  });
  it("keeps confirmed fields too", () => {
    const confirmed = { ...base, fieldSources: { temperature: "confirmed" as const } };
    expect(mergeAiSuggestion(confirmed, { temperature: "cool" }, {}).temperature).toBe("warm");
  });
});

describe("M1 and M2 shapes", () => {
  it("campaign KPI estimates may be null until rates are sourced", () => {
    const idea = { type: "unboxing-review", concept: "Unboxing", format: "reel-short-video", platform: "instagram", why: "Nișa", estimatedViews: null, estimatedEngagements: null, estimatedCpm: null, priceLei: 600 };
    expect(CampaignIdea.safeParse(idea).success).toBe(true);
  });
  it("a videographer signs up through the same profile route and acts as the delivering side", () => {
    const v = { role: "videographer", displayName: "Studio Test", location: { city: "Botoșani", country: "ro" }, travelRadiusKm: 50, specialties: ["product"], equipment: "camera", prices: { perClip: 400, halfDay: 900, fullDay: 1600 }, deliveryDays: 5 };
    expect(CreateProfileRequest.safeParse(v).success).toBe(true);
    expect(VideographerProfile.omit({ id: true }).parse(v).portfolio).toEqual([]);
    const offer = { businessId: "bz-01", creatorId: "vg-01" };
    expect(offerActor(offer, "vg-01")).toBe("creator");
    expect(offerActor(offer, "bz-01")).toBe("business");
    expect(offerActor(offer, "cr-09")).toBeNull();
    expect(canTransition({ status: "sent", history: [] } as never, "accepted", "creator")).toBe(true);
  });
  it("matches default to creators", () => {
    expect(Match.parse({ creatorId: "c", deliverable: "post", score: 80, reasons: ["x"], price: 500, overBudget: false }).partyRole).toBe("creator");
  });
});

describe("multi-creator campaign + tracking", () => {
  const offer = { creatorId: "c", deliverable: "reel-short-video", amount: 600, deadline: "2026-12-20", usageRights: false };
  const req = { briefId: "b", name: "Lansare iarnă", budgetLei: 3000 };
  it("needs 2–5 parties", () => {
    expect(CreateCampaignRequest.safeParse({ ...req, creatorIds: ["a"] }).success).toBe(false);
    expect(CreateCampaignRequest.safeParse({ ...req, creatorIds: ["a", "b", "c", "dj"] }).success).toBe(true);
    expect(CreateCampaignRequest.safeParse({ ...req, creatorIds: ["a", "b", "c", "d", "e", "f"] }).success).toBe(false);
  });
  it("counts each commission in the campaign cost (round 3 example: 2,750 lei + 10% = 3,025 > 3,000)", () => {
    const allocations = [700, 650, 500, 900].map((amountLei) => ({ amountLei }));
    expect(campaignCost(allocations, "free")).toBe(3025);
  });
  it("old offers without code or link still parse; bad codes are refused", () => {
    const base = { ...offer, briefId: "b", id: "o", businessId: "bz", commission: 60, businessTotal: 660, status: "sent", history: [{ status: "sent", at: "2026-12-12T10:00:00Z", by: "business" }] };
    expect(Offer.parse(base).discountCode).toBeNull();
    expect(Offer.safeParse({ ...base, discountCode: "BOTOSANI-ANA10", trackingSlug: "ana-x7k2" }).success).toBe(true);
    expect(Offer.safeParse({ ...base, discountCode: "cod mic" }).success).toBe(false);
  });
});

describe("round 12: five roles, multi-deliverable briefs", () => {
  it("an artist and an event sign up through the profile route", () => {
    const dj = { role: "artist", displayName: "DJ Test", kind: "dj", genres: ["house"], location: { city: "Botoșani", country: "RO" }, travelRadiusKm: 100, deliverables: [{ deliverable: "live-set", priceFrom: 1500 }, { deliverable: "appearance", priceFrom: 800 }] };
    const ev = { role: "event", name: "Lansare test", kind: "launch", date: "2026-12-20", location: { city: "Botoșani", country: "RO" }, expectedAudience: 150, niches: ["sneakers-streetwear"], seeking: ["artist", "creator"] };
    expect(CreateProfileRequest.safeParse(dj).success).toBe(true);
    expect(CreateProfileRequest.safeParse(ev).success).toBe(true);
    expect(CreateProfileRequest.safeParse({ ...ev, seeking: ["event"] }).success).toBe(false);
  });
});

describe("rounds 13–16 + onboarding", () => {
  it("orders results by score, then price, then estimated views", () => {
    const list = [
      { id: "a", score: 80, price: 600, estimatedViews: 900 },
      { id: "b", score: 80, price: 600, estimatedViews: 2400 },
      { id: "c", score: 85, price: 900, estimatedViews: null },
      { id: "d", score: 80, price: 500, estimatedViews: 100 },
    ];
    expect([...list].sort(compareMatches).map((m) => m.id)).toEqual(["c", "d", "b", "a"]);
  });
  it("shows the auto-release day only after delivery", () => {
    expect(autoReleaseDate({ history: [{ status: "sent", at: "2026-12-12T10:00:00Z" }] })).toBeNull();
    expect(autoReleaseDate({ history: [{ status: "delivered", at: "2026-12-12T10:00:00Z" }] })).toBe("2026-12-19");
  });
  it("computes engagement from likes + comments and labels it", () => {
    expect(engagementRateFrom(900, 15000)).toBe(0.06);
    expect(engagementRateFrom(5, 0)).toBe(0);
    expect(engagementBand(0.045).label).toBe("comunitate foarte activă");
    expect(engagementBand(0.002).id).toBe("under-1");
    expect(creatorTier(12000)).toBe("micro");
    expect(creatorTier(800)).toBe("nano");
  });
  it("refuses a pre-check cover that is not a small image, and notifications to outside links", () => {
    expect(PrecheckRequest.safeParse({ caption: "Colaborare plătită #reclamă", coverImage: "data:image/png;base64,iVBORw0KGgo=" }).success).toBe(true);
    expect(PrecheckRequest.safeParse({ caption: "x", coverImage: "data:text/html;base64,PHNjcmlwdD4=" }).success).toBe(false);
    const n = { id: "n", userId: "u", kind: "offer_received", text: "Ofertă nouă", read: false, createdAt: "2026-12-12T10:00:00Z" };
    expect(Notification.safeParse({ ...n, link: "/oferte/o-1" }).success).toBe(true);
    expect(Notification.safeParse({ ...n, link: "//evil.example" }).success).toBe(false);
    expect(Notification.safeParse({ ...n, link: "https://evil.example" }).success).toBe(false);
  });
});

describe("business typical customer", () => {
  it("keeps the typical customer from onboarding; a new business must give it", () => {
    const b = { role: "business", name: "Pasul Sneakers", industry: "sneakers-streetwear", reach: "local", location: { city: "Botoșani", country: "RO" }, goals: ["sales"], budget: { min: 750, max: 2250 }, website: "https://pasul.example", offerings: ["physical-store"], successMetric: "code-sales" };
    expect(CreateProfileRequest.parse({ ...b, customer: { ageRange: "18-24", womenShare: 0.5 } })).toMatchObject({ customer: { ageRange: "18-24" } });
    expect(CreateProfileRequest.safeParse(b).success).toBe(false);
  });
});

describe("50 questions: split, agent max, totals", () => {
  const parties = [
    { creatorId: "cr-01", deliverable: "reel-short-video", priceLei: 700, score: 90 },
    { creatorId: "cr-02", deliverable: "reel-short-video", priceLei: 650, score: 80 },
    { creatorId: "cr-03", deliverable: "reel-short-video", priceLei: 400, score: 60 },
    { creatorId: "ar-01", deliverable: "live-set", priceLei: 900, score: 70 },
  ] as const;
  it("gives everyone at least their price and stays within the budget with commissions", () => {
    const split = proposeAllocations(3000, [...parties], "free")!;
    split.forEach((a, i) => expect(a.amountLei).toBeGreaterThanOrEqual(parties[i]!.priceLei));
    expect(campaignCost(split, "free")).toBeLessThanOrEqual(3000);
    expect(campaignCost(split, "free")).toBeGreaterThan(2990);
    expect(split[0]!.amountLei - 700).toBeGreaterThan(split[2]!.amountLei - 400);
  });
  it("returns null when even the prices don't fit", () => {
    expect(proposeAllocations(2000, [...parties], "free")).toBeNull();
  });
  it("lets the business agent go +10% over the allocation, never above the budget left", () => {
    expect(businessAgentMax(500, 10000)).toBe(550);
    expect(businessAgentMax(500, 520)).toBe(520);
  });
  it("adds up campaign metrics", () => {
    const m = { at: "30d", views: 100, reach: 80, likes: 5, comments: 1, shares: 1, saves: 1, linkClicks: 3, codeSales: 1 } as const;
    expect(sumMetrics([m, m]).views).toBe(200);
    expect(sumMetrics([]).codeSales).toBe(0);
  });
});
