import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { Brief, BusinessProfile, CreatorProfile, NICHES } from "../contract/domain";
import { autoReleaseDate, canTransition, campaignCost, commissionFor, Offer, Review, type OfferStatus } from "../contract/offers";
import { creatorTier } from "../contract/onboarding";
import { VideographerProfile } from "../contract/videographer";
import { ArtistProfile } from "../contract/artist";
import { EventProfile } from "../contract/event";
import { BusinessInsight } from "../contract/insight";
import { EmailSkill, isProposalAllowed, EMAIL_LIMITS } from "../contract/negotiation";
import { CollabMetrics, computeKpi } from "../contract/collabs";
import { StyleProfile } from "../contract/style";
import * as seed from "./seed";

const parseAll = <T extends z.ZodType>(schema: T, records: unknown[]) => records.forEach((r) => schema.parse(r));
const businessById = new Map(seed.BUSINESSES.map((b) => [b.id, b]));
const creatorById = new Map(seed.CREATORS.map((c) => [c.id, c]));
const artistById = new Map(seed.ARTISTS.map((a) => [a.id, a]));
const deliveringIds = new Set([...creatorById.keys(), ...artistById.keys(), ...seed.VIDEOGRAPHERS.map((v) => v.id), ...seed.EVENTS.map((e) => e.id)]);
const briefIds = new Set(seed.BRIEFS.map((b) => b.id));
/** Road distance from Botoșani, km (approximate), for the cities where seeded videographers and artists live. */
const KM_FROM_BOTOSANI: Record<string, number> = { "Botoșani": 0, "Iași": 125, "București": 470, "Cluj-Napoca": 380 };

describe("seed parses with the contract", () => {
  it("every record parses with its schema", () => {
    parseAll(CreatorProfile, seed.CREATORS);
    parseAll(BusinessProfile, seed.BUSINESSES);
    parseAll(VideographerProfile, seed.VIDEOGRAPHERS);
    parseAll(ArtistProfile, seed.ARTISTS);
    parseAll(EventProfile, seed.EVENTS);
    parseAll(Brief, seed.BRIEFS);
    parseAll(Offer, seed.OFFERS);
    parseAll(Review, seed.REVIEWS);
    parseAll(CollabMetrics, seed.DEMO_COLLAB_METRICS);
    parseAll(BusinessInsight, seed.BUSINESS_INSIGHTS);
    parseAll(EmailSkill, seed.EMAIL_SKILLS);
    parseAll(StyleProfile, seed.STYLE_PROFILES);
  });

  it("has the agreed sizes", () => {
    expect(seed.CREATORS).toHaveLength(30);
    expect(seed.BUSINESSES).toHaveLength(10);
    expect(seed.VIDEOGRAPHERS.length).toBeGreaterThanOrEqual(3);
    expect(seed.ARTISTS.length).toBeGreaterThanOrEqual(2);
    expect(seed.BRIEFS.length).toBeGreaterThanOrEqual(3);
    expect(seed.SHOP_REVIEWS.length).toBeGreaterThanOrEqual(20);
    expect(seed.DEMO_ACCOUNTS).toHaveLength(3);
  });

  it("covers all 13 niches with creators and with email skills", () => {
    const covered = new Set(seed.CREATORS.flatMap((c) => c.niches));
    expect([...NICHES].filter((n) => !covered.has(n))).toEqual([]);
    expect(seed.EMAIL_SKILLS.map((s) => s.niche).sort()).toEqual([...NICHES].sort());
  });
});

describe("ids and references", () => {
  it("ids are unique", () => {
    const ids = [...deliveringIds, ...businessById.keys(), ...briefIds, ...seed.OFFERS.map((o) => o.id), ...seed.REVIEWS.map((r) => r.id), ...seed.SHOP_REVIEWS.map((r) => r.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every reference points to an existing record", () => {
    for (const b of seed.BRIEFS) expect(businessById.has(b.businessId)).toBe(true);
    for (const o of seed.OFFERS) {
      expect(businessById.has(o.businessId) && deliveringIds.has(o.creatorId) && briefIds.has(o.briefId)).toBe(true);
    }
    const offerIds = new Set(seed.OFFERS.map((o) => o.id));
    const userIds = new Set([...deliveringIds, ...businessById.keys()]);
    for (const r of seed.REVIEWS) expect(offerIds.has(r.offerId) && userIds.has(r.fromUserId) && userIds.has(r.toUserId)).toBe(true);
    for (const s of seed.STYLE_PROFILES) expect(userIds.has(s.ownerId)).toBe(true);
    for (const i of seed.BUSINESS_INSIGHTS) expect(businessById.has(i.businessId)).toBe(true);
    for (const a of seed.DEMO_ACCOUNTS) expect(userIds.has(a.profileId)).toBe(true);
    for (const id of creatorById.keys()) {
      expect(seed.CREATOR_RATINGS[id]).toBeDefined();
      expect(seed.CREATOR_AGENT_RULES[id]).toBeDefined();
    }
    for (const id of businessById.keys()) expect(seed.BUSINESS_AGENT_RULES[id]).toBeDefined();
    for (const a of seed.DEMO_CAMPAIGN.allocations) expect(deliveringIds.has(a.creatorId)).toBe(true);
  });

  it("ratings count at least the seeded reviews; some creators have none", () => {
    for (const r of seed.REVIEWS.filter((r) => creatorById.has(r.toUserId))) {
      expect(seed.CREATOR_RATINGS[r.toUserId]?.count ?? 0).toBeGreaterThanOrEqual(1);
    }
    expect(Object.values(seed.CREATOR_RATINGS).filter((r) => r.average === null).length).toBeGreaterThan(0);
  });
});

describe("prices stay inside the RO grid (docs/MARKET.md)", () => {
  it("every creator price fits the tier of their biggest platform", () => {
    for (const c of seed.CREATORS) {
      const tier = creatorTier(Math.max(...c.platforms.map((p) => p.followers)));
      if (tier !== "nano" && tier !== "micro") throw new Error(`${c.id} is ${tier}: the seed has only nano and micro`);
      for (const d of c.deliverables) {
        const { min, max } = seed.priceRange(tier, d.deliverable);
        expect(d.priceFrom, `${c.id} ${d.deliverable}`).toBeGreaterThanOrEqual(min);
        expect(d.priceFrom, `${c.id} ${d.deliverable}`).toBeLessThanOrEqual(max);
      }
    }
  });

  it("followers are 1k–50k (nano/micro)", () => {
    for (const c of seed.CREATORS) {
      for (const p of c.platforms) {
        expect(p.followers).toBeGreaterThanOrEqual(1_000);
        expect(p.followers).toBeLessThanOrEqual(50_000);
      }
    }
  });
});

describe("the demo brief br-01 (Botoșani launch: reels + a DJ)", () => {
  const brief = seed.BRIEFS.find((b) => b.id === seed.DEMO_BRIEF_ID)!;

  it("returns at least 5 eligible creators by the hard filters", () => {
    const eligible = seed.CREATORS.filter(
      (c) =>
        c.deliverables.some((d) => brief.deliverables.includes(d.deliverable)) &&
        c.platforms.some((p) => brief.platforms.includes(p.platform)) &&
        (brief.reach !== "local" || c.location.city === brief.location?.city),
    );
    expect(eligible.length).toBeGreaterThanOrEqual(5);
  });

  it("has a creator from another city with Botoșani in their audience's top cities (local rule)", () => {
    const fromElsewhere = seed.CREATORS.filter(
      (c) => c.location.city !== "Botoșani" && c.audience?.topCities.includes("Botoșani") && c.deliverables.some((d) => brief.deliverables.includes(d.deliverable)) && c.platforms.some((p) => brief.platforms.includes(p.platform)),
    );
    expect(fromElsewhere.length).toBeGreaterThanOrEqual(1);
    for (const c of seed.CREATORS) expect(c.audience?.topCities).toHaveLength(3);
  });

  it("finds a free artist for the live set within reach of Botoșani", () => {
    const djs = seed.ARTISTS.filter(
      (a) => a.deliverables.some((d) => d.deliverable === "live-set") && (KM_FROM_BOTOSANI[a.location.city] ?? Infinity) <= a.travelRadiusKm && !a.bookedDates.includes(seed.DEMO_LAUNCH_DATE),
    );
    expect(djs.map((a) => a.id)).toContain(seed.DEMO_ARTIST_ID);
  });

  it("the DJ asks 1,500 lei for a live set and 800 lei for an appearance, radius 100 km", () => {
    const dj = artistById.get(seed.DEMO_ARTIST_ID)!;
    expect(dj.location.city).toBe("Botoșani");
    expect(dj.travelRadiusKm).toBe(100);
    expect(dj.deliverables).toEqual(expect.arrayContaining([{ deliverable: "live-set", priceFrom: 1_500 }, { deliverable: "appearance", priceFrom: 800 }]));
  });

  it("the video-shoot brief has at least 2 videographers within reach", () => {
    const videoBrief = seed.BRIEFS.find((b) => b.id === seed.DEMO_VIDEO_BRIEF_ID)!;
    expect(videoBrief.deliverables).toContain("video-shoot");
    const near = seed.VIDEOGRAPHERS.filter((v) => (KM_FROM_BOTOSANI[v.location.city] ?? Infinity) <= v.travelRadiusKm);
    expect(near.length).toBeGreaterThanOrEqual(2);
  });
});

describe("the launch campaign cp-01", () => {
  const plan = businessById.get(seed.DEMO_CAMPAIGN.businessId)!.plan;

  it("3 creators + the DJ cost 3,025 lei: over the 3,000 lei budget", () => {
    expect(seed.DEMO_CAMPAIGN.allocations.map((a) => a.amountLei)).toEqual([700, 650, 500, 900]);
    expect(campaignCost(seed.DEMO_CAMPAIGN.allocations, plan)).toBe(3_025);
  });

  it("the proposed fix brings it within budget (480 lei would not: 3,003)", () => {
    expect(campaignCost(seed.DEMO_CAMPAIGN_FIXED.allocations, plan)).toBeLessThanOrEqual(seed.DEMO_CAMPAIGN_FIXED.budgetLei);
    expect(campaignCost([700, 650, 480, 900].map((amountLei) => ({ amountLei })), plan)).toBe(3_003);
  });

  it("every allocation is a deliverable the party offers and inside its agent limits", () => {
    for (const a of seed.DEMO_CAMPAIGN_FIXED.allocations) {
      const party = creatorById.get(a.creatorId) ?? artistById.get(a.creatorId);
      const asking = party?.deliverables.find((d) => d.deliverable === a.deliverable)?.priceFrom;
      expect(asking, a.creatorId).toBeDefined();
      const limits = { askingPrice: asking!, creator: seed.CREATOR_AGENT_RULES[a.creatorId]!, business: { maxPrice: a.amountLei } };
      expect(isProposalAllowed("creator", a.amountLei, limits), a.creatorId).toBe(true);
    }
  });
});

describe("the finished collaboration of-01 (M5)", () => {
  const offer = seed.OFFERS.find((o) => o.id === seed.DEMO_COLLAB_OFFER_ID)!;
  const followers = creatorById.get(offer.creatorId)!.platforms.find((p) => p.platform === "instagram")!.followers;

  it("money follows the plan: commission on top, business total = amount + commission", () => {
    for (const o of seed.OFFERS) {
      expect(o.commission).toBe(commissionFor(o.amount, businessById.get(o.businessId)!.plan));
      expect(o.businessTotal).toBe(o.amount + o.commission);
    }
    expect(offer.status).toBe("released");
    expect(offer.history.at(-1)?.by).toBe("business");
    expect(autoReleaseDate(offer)).toBe("2026-11-14");
    expect(offer.discountCode).not.toBeNull();
    expect(offer.trackingSlug).not.toBeNull();
  });

  it("history is a valid path through the offer state machine", () => {
    for (const o of seed.OFFERS) {
      expect(o.history[0]?.status).toBe("sent");
      for (let i = 1; i < o.history.length; i++) {
        const done = o.history.slice(0, i);
        const state = { status: done[i - 1]!.status as OfferStatus, history: done };
        expect(canTransition(state, o.history[i]!.status, o.history[i]!.by)).toBe(true);
      }
      expect(o.history.at(-1)?.status).toBe(o.status);
    }
  });

  it("metrics grow over time and match docs/MARKET.md reach rates", () => {
    const [h24, d7, d30] = seed.DEMO_COLLAB_METRICS;
    for (const key of ["views", "reach", "likes", "comments", "shares", "saves", "linkClicks", "codeSales"] as const) {
      expect(h24![key]).toBeLessThanOrEqual(d7![key]);
      expect(d7![key]).toBeLessThanOrEqual(d30![key]);
    }
    expect(d7!.reach / followers).toBeCloseTo(0.055, 2);
    expect(d30!.views).toBeGreaterThan(2_000);
    expect(d30!.views).toBeLessThan(3_500);
  });

  it("the 7-day chart adds up to the checkpoints; KPI leads with cost per sale", () => {
    const daily = seed.DEMO_COLLAB_DAILY_VIEWS;
    expect(daily).toHaveLength(7);
    expect(daily[0]?.views).toBe(seed.DEMO_COLLAB_METRICS[0]?.views);
    expect(daily.reduce((t, d) => t + d.views, 0)).toBe(seed.DEMO_COLLAB_METRICS[1]?.views);
    const creator = seed.CREATORS.find((c) => c.id === offer.creatorId)!;
    const followers = Math.max(...creator.platforms.map((p) => p.followers));
    const kpi = computeKpi(offer.amount, seed.DEMO_COLLAB_METRICS[2]!, followers);
    expect(kpi).toMatchObject({ engagementRate: 0.3563, cpm: 318.79, cpe: 2.78, costPerSale: 67.86 });
    expect(kpi.engagementPerFollower).toBeGreaterThan(0.0171);
  });
});

describe("modules data", () => {
  it("style profiles: bz-01 + at least 8 creators, with mixed field sources", () => {
    expect(seed.STYLE_PROFILES.some((s) => s.ownerId === "bz-01")).toBe(true);
    expect(seed.STYLE_PROFILES.filter((s) => s.ownerType === "creator").length).toBeGreaterThanOrEqual(8);
    const sources = new Set(seed.STYLE_PROFILES.flatMap((s) => Object.values(s.fieldSources)));
    expect([...sources].sort()).toEqual(["ai", "confirmed", "manual"]);
  });

  it("businesses have at most 2 goals", () => {
    for (const b of seed.BUSINESSES) expect(b.goals.length).toBeLessThanOrEqual(2);
  });

  it("pre-post check: the failing caption misses only the ad mark, the fixed one has it", () => {
    const { failing, fixed, failingResult, fixedResult } = seed.DEMO_PRECHECK;
    const adMark = /colaborare plătită|#reclamă/i;
    expect(failing.caption).not.toMatch(adMark);
    expect(fixed.caption).toMatch(/colaborare plătită/i);
    expect(fixed.caption).toMatch(/#reclamă/);
    expect(failingResult.checks.filter((c) => !c.ok).map((c) => c.kind)).toEqual(["adMark"]);
    expect(fixedResult.ok && fixedResult.checks.every((c) => c.ok)).toBe(true);
  });

  it("insight for bz-01 is static (aiRunId seed) and built on 20–30 reviews", () => {
    expect(seed.BUSINESS_INSIGHTS[0]?.aiRunId).toBe("seed");
    const shop = seed.SHOP_REVIEWS.filter((r) => r.businessId === "bz-01");
    expect(shop.length).toBeGreaterThanOrEqual(20);
    expect(shop.length).toBeLessThanOrEqual(30);
  });

  it("email skill example respects the shared limits", () => {
    for (const skill of seed.EMAIL_SKILLS) {
      for (const example of skill.examples) {
        const [subjectLine, ...body] = example.split("\n");
        expect(subjectLine!.replace("Subiect: ", "").length).toBeLessThan(EMAIL_LIMITS.maxSubjectChars);
        expect(body.join(" ").split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(EMAIL_LIMITS.maxWords);
      }
    }
  });
});

describe("Romanian text", () => {
  it("uses comma-below ș ț (U+0219/U+021B), never the cedilla forms (U+015E/F, U+0162/3)", () => {
    const dir = fileURLToPath(new URL(".", import.meta.url));
    const files = readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".md"));
    for (const file of files) expect(readFileSync(`${dir}${file}`, "utf8"), file).not.toMatch(/[\u015E\u015F\u0162\u0163]/);
  });
});
