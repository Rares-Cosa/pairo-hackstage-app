import { describe, expect, it } from "vitest";
import { openDb } from "./db";
import { FIXTURE_SEED } from "./seed.fixture";
import { resetDemo } from "./seed";
import { getCreator } from "./profiles/creators";
import { getArtist } from "./profiles/artists";
import { getEvent } from "./profiles/events";
import { getVideographer } from "./profiles/videographers";
import { getBusiness } from "./profiles/businesses";
import { getBrief } from "./briefs/repo";
import { getOffer } from "./offers/repo";
import { listMetrics } from "./collabs/metrics";

const count = (db: ReturnType<typeof openDb>, table: string) =>
  Number(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n);

describe("seed loader", () => {
  it("reset is idempotent", () => {
    const db = openDb(":memory:");
    resetDemo(db, FIXTURE_SEED);
    const first = ["users", "creators", "offers", "offer_events", "reviews"].map((t) => count(db, t));
    resetDemo(db, FIXTURE_SEED);
    expect(["users", "creators", "offers", "offer_events", "reviews"].map((t) => count(db, t))).toEqual(first);
    expect(first).toEqual([10, 5, 1, 5, 2]);
  });

  it("round-trips every profile, the brief and the offer", () => {
    const db = openDb(":memory:");
    resetDemo(db, FIXTURE_SEED);
    expect(getCreator(db, "cr-01")?.audience?.topCities).toEqual(["Botoșani", "Iași"]);
    expect(getArtist(db, "ar-01")?.bookedDates).toEqual(["2026-12-31"]);
    expect(getEvent(db, "ev-01")?.sponsorPackages[0]?.includes).toHaveLength(2);
    expect(getVideographer(db, "vg-01")?.prices.fullDay).toBe(1600);
    expect(getBusiness(db, "bz-01")?.goals).toEqual(["product-launch", "sales"]);
    expect(getBrief(db, "br-01")?.deliverables).toEqual(["reel-short-video", "live-set"]);
    const offer = getOffer(db, "of-01");
    expect(offer?.history.map((h) => h.status)).toEqual(["sent", "accepted", "paid_held", "delivered", "released"]);
    expect(offer?.discountCode).toBe("TALPA-RADU10");
    expect(listMetrics(db, "of-01").map((m) => m.at)).toEqual(["24h", "7d"]);
  });

  it("rejects invalid seed data without writing anything", () => {
    const db = openDb(":memory:");
    const broken = { ...FIXTURE_SEED, briefs: [{ ...FIXTURE_SEED.briefs?.[0], niche: "nope" }] };
    expect(() => resetDemo(db, broken as never)).toThrow();
    expect(count(db, "users")).toBe(0);
  });
});
