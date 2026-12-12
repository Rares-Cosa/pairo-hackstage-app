import { describe, expect, it } from "vitest";
import type { Brief } from "@contract/domain";
import { compareMatches } from "@contract/scoring";
import { seededDb } from "../testing";
import { insertBrief } from "../briefs/repo";
import { matchBrief } from "./match";

type BriefInput = Omit<Brief, "id" | "createdAt">;
const base: BriefInput = {
  businessId: "bz-01", idea: "Reels pentru colecția nouă, filmate local.", niche: "sneakers-streetwear",
  deliverables: ["reel-short-video"], seeking: ["creator"], platforms: ["instagram", "tiktok"],
  budget: { min: 300, max: 900 }, reach: "local", location: { city: "Botoșani", country: "RO" }, isPublic: true,
};
function run(overrides: Partial<BriefInput>) {
  const db = seededDb();
  const brief = insertBrief(db, { ...base, ...overrides, idea: `${base.idea} ${JSON.stringify(overrides)}` });
  return matchBrief(db, brief.id, 20);
}
const ids = (r: ReturnType<typeof run>) => r.matches.map((m) => m.creatorId);

describe("matchBrief", () => {
  it("local brief: same city or audience city, a shared platform, the deliverable offered", () => {
    const r = matchBrief(seededDb(), "br-01", 20);
    expect(ids(r).sort()).toEqual(["ar-01", "cr-01", "cr-02", "cr-03"]);
    expect(r.matches.every((m, i, all) => i === 0 || compareMatches(all[i - 1] as never, m as never) <= 0)).toBe(true);
  });

  it("over-budget creators stay, marked", () => {
    const cr03 = matchBrief(seededDb(), "br-01", 20).matches.find((m) => m.creatorId === "cr-03");
    expect(cr03).toMatchObject({ overBudget: true, price: 1400 });
  });

  it("a creator from another city matches when the brief city is in their audience", () => {
    const r = run({ location: { city: "Iași", country: "RO" } });
    expect(ids(r).sort()).toEqual(["cr-01", "cr-04"]);
    expect(r.matches.find((m) => m.creatorId === "cr-01")?.reasons).toContain("Are audiența în Iași");
  });

  it("fills the card: deliverable, engagement, views from followers × reach rate, 2–3 Romanian reasons", () => {
    const m = matchBrief(seededDb(), "br-01", 20).matches.find((x) => x.creatorId === "cr-01");
    expect(m).toMatchObject({ partyRole: "creator", deliverable: "reel-short-video", engagementRate: 0.08 });
    expect(m?.estimatedViews).toBe(Math.round(15000 * 0.041));
    expect(m?.reasons.length).toBeGreaterThanOrEqual(2);
    expect(m?.reasons[0]).toMatch(/^Engagement 8,0% pe TikTok/);
  });

  it("videographers only within their travel radius", () => {
    const shoot = { deliverables: ["video-shoot" as const], seeking: ["videographer" as const] };
    expect(ids(run(shoot))).toEqual(["vg-01"]);
    expect(ids(run({ ...shoot, location: { city: "Iași", country: "RO" } }))).toEqual([]);
  });

  it("artists: travel radius, and availability on the event date", () => {
    const db = seededDb();
    const brief = insertBrief(db, { ...base, businessId: "ev-01", deliverables: ["live-set"], seeking: ["artist"] });
    const r = matchBrief(db, brief.id, 5);
    expect(ids(r)).toEqual(["ar-01"]);
    expect(r.matches[0]?.reasons).toContain("Liber pe 20.12.2026");
  });

  it("zero results: the closest parties and what to change", () => {
    const r = run({ location: { city: "Suceava", country: "RO" } });
    expect(r.matches).toEqual([]);
    expect(r.closest.length).toBeGreaterThan(0);
    expect(r.suggestions.some((s) => s.field === "reach" && /Suceava → \d+ creatori/.test(s.text))).toBe(true);
  });

  it("answers in milliseconds", () => {
    const db = seededDb();
    matchBrief(db, "br-01", 5);
    const started = performance.now();
    for (let i = 0; i < 20; i += 1) matchBrief(db, "br-01", 5);
    // Generous bound: next dev + Chrome on the same laptop slow it down; the point is "no AI round-trip" (seconds).
    expect((performance.now() - started) / 20).toBeLessThan(200);
  });
});
