import { describe, expect, it } from "vitest";
import { canTransition, commissionFor, nextStatuses, OFFER_STATUSES, OFFER_TRANSITIONS } from "./offers";

describe("offer state machine", () => {
  it("walks the demo path: sent → accepted → paid_held → delivered → released", () => {
    expect(canTransition("sent", "accepted", "creator")).toBe(true);
    expect(canTransition("accepted", "paid_held", "business")).toBe(true);
    expect(canTransition("paid_held", "delivered", "creator")).toBe(true);
    expect(canTransition("delivered", "released", "business")).toBe(true);
  });

  it("only lets the right side act", () => {
    expect(canTransition("sent", "accepted", "business")).toBe(false);
    expect(canTransition("accepted", "paid_held", "creator")).toBe(false);
    expect(canTransition("paid_held", "released", "business")).toBe(false);
  });

  it("blocks withdrawing after payment", () => {
    expect(canTransition("paid_held", "withdrawn", "business")).toBe(false);
  });

  it("has no way out of final statuses", () => {
    for (const status of ["declined", "withdrawn", "released"] as const) {
      expect(nextStatuses(status, "business")).toEqual([]);
      expect(nextStatuses(status, "creator")).toEqual([]);
    }
  });

  it("gives the creator accept/decline on a new offer", () => {
    expect(nextStatuses("sent", "creator")).toEqual(["accepted", "declined"]);
  });

  it("only targets known statuses", () => {
    for (const targets of Object.values(OFFER_TRANSITIONS)) {
      for (const to of Object.keys(targets)) expect(OFFER_STATUSES).toContain(to);
    }
  });
});

describe("commission", () => {
  it("is 10% in whole lei", () => {
    expect(commissionFor(900)).toBe(90);
    expect(commissionFor(455)).toBe(46);
  });
});
