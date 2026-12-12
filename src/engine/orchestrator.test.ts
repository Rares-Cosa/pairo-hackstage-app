import { describe, expect, it } from "vitest";
import { AI_LIMITS } from "@contract/limits";
import { AGENT_IDS, AGENT_LABELS, EVENT_TYPES, MAX_DEPTH, ROUTES, aiGate, followUp, routeEvent, todayActions, type BusEvent } from "./orchestrator";
import { canApprove, checksSummary, moneyChecks, needsChecks, type CheckParty } from "./checks";

const ev = (depth: number): BusEvent => ({ id: `e${depth}`, type: "brief.created", profileId: "bz-01", subjectId: "br-01", depth, causedBy: null, at: "2026-12-12T10:00:00Z" });

describe("routing table", () => {
  it("routes every event type to at least one known agent", () => {
    for (const type of EVENT_TYPES) {
      expect(ROUTES[type].length).toBeGreaterThan(0);
      for (const agent of ROUTES[type]) expect(AGENT_IDS).toContain(agent);
    }
  });
  it("gives every agent a feed label and some event", () => {
    for (const agent of AGENT_IDS) {
      expect(AGENT_LABELS[agent].length).toBeGreaterThan(0);
      expect(Object.values(ROUTES).some((r) => r.includes(agent))).toBe(true);
    }
  });
  it("is fixed: the same event always reaches the same agents", () => {
    expect(routeEvent({ type: "offer.released" })).toEqual(["results", "updates"]);
    expect(routeEvent({ type: "user.asked" })).toEqual(["assistant"]);
  });
});

describe("followUp", () => {
  it("adds one level and keeps the owner and the cause", () => {
    expect(followUp(ev(0), "matches.ready")).toEqual({ type: "matches.ready", profileId: "bz-01", subjectId: "br-01", depth: 1, causedBy: "e0" });
  });
  it("stops the chain at depth 2", () => {
    expect(followUp(ev(1), "matches.ready")?.depth).toBe(MAX_DEPTH);
    expect(followUp(ev(MAX_DEPTH), "matches.ready")).toBeNull();
  });
});

describe("aiGate", () => {
  const ok = { agent: "matching" as const, callsLastMinute: 0, spentTodayUsd: 0, estimatedUsd: 0.01 };
  it("lets a normal call through", () => {
    expect(aiGate(ok)).toEqual({ mode: "ai" });
  });
  it("never lets the payments agent call a model", () => {
    expect(aiGate({ ...ok, agent: "payments" })).toEqual({ mode: "rule", reason: "rules-only" });
  });
  it("answers 429 above the per-user rate, with a Romanian message", () => {
    const gate = aiGate({ ...ok, callsLastMinute: AI_LIMITS.perUserPerMinute });
    expect(gate.mode).toBe("limited");
    expect(gate.mode === "limited" && gate.message).toMatch(/minut/);
  });
  it("switches to rule answers when the call would cross the daily cost", () => {
    expect(aiGate({ ...ok, spentTodayUsd: AI_LIMITS.dailyCostUsd - 0.005 })).toEqual({ mode: "rule", reason: "daily-cost" });
  });
});

describe("todayActions", () => {
  it("keeps 3, money first, then the earliest deadline", () => {
    const picked = todayActions([
      { kind: "setup", action: "limits" },
      { kind: "results", action: "results" },
      { kind: "check-delivery", dueAt: "2026-12-15", action: "late" },
      { kind: "check-delivery", dueAt: "2026-12-13", action: "soon" },
      { kind: "approve-money", action: "campaign" },
    ]);
    expect(picked).toEqual(["campaign", "soon", "late"]);
  });
  it("puts undated candidates after dated ones of the same kind", () => {
    expect(todayActions([{ kind: "reply", action: "b" }, { kind: "reply", dueAt: "2026-12-20", action: "a" }])).toEqual(["a", "b"]);
  });
});

describe("moneyChecks", () => {
  const parties: CheckParty[] = [
    { id: "a", name: "Ana (fictiv)", priceLei: 500, amountLei: 550 },
    { id: "b", name: "DJ Nor (fictiv)", priceLei: 800, amountLei: 800, busyOn: ["2026-12-20"] },
  ];
  const base = { parties, budgetLei: 1500, plan: "free" as const, date: "2026-12-19" };

  it("passes 3/3 when cost, prices and dates are fine", () => {
    const votes = moneyChecks(base);
    expect(votes.map((v) => v.validator)).toEqual(["budget", "value", "risk"]);
    expect(checksSummary(votes)).toBe("3/3 verificări ok");
    expect(canApprove(votes)).toBe(true);
  });
  it("vetoes over budget, commission included", () => {
    const votes = moneyChecks({ ...base, budgetLei: 1400 }); // 1350 + 135 = 1485
    expect(votes[0]).toMatchObject({ validator: "budget", ok: false });
    expect(canApprove(votes)).toBe(false);
  });
  it("vetoes paying anyone under their price", () => {
    const votes = moneyChecks({ ...base, parties: [{ ...parties[0]!, amountLei: 400 }, parties[1]!] });
    expect(votes[1]).toMatchObject({ ok: false, reason: "Sub preț: Ana (fictiv)" });
    expect(canApprove(votes)).toBe(false);
  });
  it("blocks when a party is booked on the date", () => {
    const votes = moneyChecks({ ...base, date: "2026-12-20" });
    expect(votes[2]).toMatchObject({ ok: false });
    expect(votes[2]!.advisory).toBeUndefined();
    expect(canApprove(votes)).toBe(false);
  });
  it("shows the AI risk warning without blocking, and it cannot override a rule", () => {
    const warned = moneyChecks({ ...base, aiRisk: { ok: false, reason: "Termen strâns pentru 2 reeluri" } });
    expect(warned[2]).toMatchObject({ ok: false, advisory: true });
    expect(checksSummary(warned)).toBe("2/3 verificări ok");
    expect(canApprove(warned)).toBe(true);
    const ruleNo = moneyChecks({ ...base, date: "2026-12-20", aiRisk: { ok: true, reason: "ok" } });
    expect(canApprove(ruleNo)).toBe(false);
  });
});

describe("needsChecks", () => {
  it("only money or irreversible actions get a vote", () => {
    expect(needsChecks("approve-campaign")).toBe(true);
    expect(needsChecks("release-payment")).toBe(true);
    expect(needsChecks("edit-brief")).toBe(false);
  });
});
