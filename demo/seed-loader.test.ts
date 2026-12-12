import { describe, expect, it } from "vitest";
import { openDb } from "../src/api/db";
import { resetDemo, SeedData } from "../src/api/seed";
import { getCreator } from "../src/api/profiles/creators";
import { getArtist } from "../src/api/profiles/artists";
import { getBusiness } from "../src/api/profiles/businesses";
import { getBrief } from "../src/api/briefs/repo";
import { getOffer } from "../src/api/offers/repo";
import { listMetrics } from "../src/api/collabs/metrics";
import { DEMO_SEED } from "./seed";

const count = (db: ReturnType<typeof openDb>, table: string) => Number(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n);
const TABLES = ["users", "creators", "offers", "offer_events", "reviews"];

describe("demo/seed.ts loads through the api seed loader", () => {
  it("parses as SeedData", () => {
    expect(() => SeedData.parse(DEMO_SEED)).not.toThrow();
  });

  it("reset is idempotent and loads everything", () => {
    const db = openDb(":memory:");
    resetDemo(db, DEMO_SEED);
    const first = TABLES.map((t) => count(db, t));
    resetDemo(db, DEMO_SEED);
    expect(TABLES.map((t) => count(db, t))).toEqual(first);
    // 30 creators + 3 artists + 4 videographers + 10 businesses + 1 event = 48 users; 2 offers, 10 events, 4 reviews.
    expect(first).toEqual([48, 30, 2, 10, 4]);
  });

  it("round-trips the demo records", () => {
    const db = openDb(":memory:");
    resetDemo(db, DEMO_SEED);
    expect(getBusiness(db, "bz-01")?.name).toBe("Pasul Sneakers");
    expect(getCreator(db, "cr-22")?.audience?.topCities).toContain("Botoșani");
    expect(getArtist(db, "ar-01")?.deliverables.find((d) => d.deliverable === "live-set")?.priceFrom).toBe(1500);
    expect(getBrief(db, "br-01")?.deliverables).toEqual(["reel-short-video", "live-set"]);
    const offer = getOffer(db, "of-01");
    expect(offer?.discountCode).toBe("PASUL-VLAD10");
    expect(offer?.history.map((h) => h.status)).toEqual(["sent", "accepted", "paid_held", "delivered", "released"]);
    expect(listMetrics(db, "of-01").map((m) => m.at)).toEqual(["24h", "7d", "30d"]);
    const login = db.prepare("SELECT role FROM users WHERE email = ?").get("pasul@demo.collably.test");
    expect(login?.role).toBe("business");
  });
});
