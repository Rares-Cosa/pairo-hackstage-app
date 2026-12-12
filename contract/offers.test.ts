import { describe, expect, it } from "vitest";
import {
  canTransition,
  commissionFor,
  isDueForAutoRelease,
  nextStatuses,
  OFFER_STATUSES,
  OFFER_TRANSITIONS,
  type OfferStatus,
} from "./offers";

const at = (status: OfferStatus, iso = "2026-12-12T10:00:00.000Z") => ({ status, at: iso });
const offer = (status: OfferStatus, past: OfferStatus[] = []) => ({
  status,
  history: [...past, status].map((s) => at(s)),
});

describe("offer state machine", () => {
  it("walks the demo path: sent → accepted → paid_held → delivered → released", () => {
    expect(canTransition(offer("sent"), "accepted", "creator")).toBe(true);
    expect(canTransition(offer("accepted"), "paid_held", "business")).toBe(true);
    expect(canTransition(offer("paid_held"), "delivered", "creator")).toBe(true);
    expect(canTransition(offer("delivered"), "released", "business")).toBe(true);
  });

  it("only lets the right side act", () => {
    expect(canTransition(offer("sent"), "accepted", "business")).toBe(false);
    expect(canTransition(offer("accepted"), "paid_held", "creator")).toBe(false);
    expect(canTransition(offer("paid_held"), "released", "business")).toBe(false);
  });

  it("blocks withdrawing after payment", () => {
    expect(canTransition(offer("paid_held"), "withdrawn", "business")).toBe(false);
  });

  it("allows one included revision, then only a dispute", () => {
    const first = offer("delivered", ["sent", "accepted", "paid_held"]);
    expect(canTransition(first, "revision_requested", "business")).toBe(true);

    const second = offer("delivered", ["sent", "accepted", "paid_held", "delivered", "revision_requested"]);
    expect(canTransition(second, "revision_requested", "business")).toBe(false);
    expect(nextStatuses(second, "business")).toEqual(["disputed", "released"]);
  });

  it("lets only the system auto-release, and only from delivered", () => {
    expect(canTransition(offer("delivered"), "released", "system")).toBe(true);
    expect(canTransition(offer("paid_held"), "released", "system")).toBe(false);
    expect(canTransition(offer("delivered"), "disputed", "system")).toBe(false);
  });

  it("has no way out of final statuses", () => {
    for (const status of ["declined", "withdrawn", "disputed", "released"] as const) {
      for (const actor of ["business", "creator", "system"] as const) {
        expect(nextStatuses(offer(status), actor)).toEqual([]);
      }
    }
  });

  it("gives the creator accept/decline on a new offer", () => {
    expect(nextStatuses(offer("sent"), "creator")).toEqual(["accepted", "declined"]);
  });

  it("only targets known statuses", () => {
    for (const targets of Object.values(OFFER_TRANSITIONS)) {
      for (const to of Object.keys(targets)) expect(OFFER_STATUSES).toContain(to);
    }
  });
});

describe("auto-release", () => {
  const delivered = { status: "delivered" as const, history: [at("paid_held"), at("delivered", "2026-12-01T09:00:00.000Z")] };

  it("is due 7 days after delivery", () => {
    expect(isDueForAutoRelease(delivered, new Date("2026-12-08T09:00:00.000Z"))).toBe(true);
  });

  it("is not due before 7 days", () => {
    expect(isDueForAutoRelease(delivered, new Date("2026-12-08T08:59:00.000Z"))).toBe(false);
  });

  it("never applies outside delivered", () => {
    expect(isDueForAutoRelease({ ...delivered, status: "disputed" }, new Date("2027-01-01T00:00:00.000Z"))).toBe(false);
  });
});

describe("commission (paid by the business on top of the price)", () => {
  it("is 10% on the free plan, in whole lei", () => {
    expect(commissionFor(900, "free")).toBe(90);
    expect(commissionFor(455, "free")).toBe(46);
  });

  it("is lower on the pro plan", () => {
    expect(commissionFor(900, "pro")).toBeLessThan(commissionFor(900, "free"));
  });
});
