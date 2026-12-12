import { beforeEach, describe, expect, it } from "vitest";
import { clear, clientIp, hit, resetRateLimits } from "./rate-limit";

const limit = { max: 5, windowMs: 15 * 60_000 };

describe("auth rate limit", () => {
  beforeEach(resetRateLimits);

  it("allows 5 tries, blocks the 6th with 429 and a Romanian message", () => {
    for (let i = 0; i < 5; i++) hit("k", limit, 0);
    expect(() => hit("k", limit, 0)).toThrow(/Prea multe încercări/);
    try {
      hit("k", limit, 0);
    } catch (e) {
      expect((e as { status?: number }).status).toBe(429);
    }
  });

  it("opens again when the window ends, and after a successful login", () => {
    for (let i = 0; i < 4; i++) hit("a", limit, 0);
    clear("a");
    for (let i = 0; i < 5; i++) expect(() => hit("a", limit, 0)).not.toThrow();
    for (let i = 0; i < 5; i++) hit("b", limit, 0);
    expect(() => hit("b", limit, limit.windowMs)).not.toThrow();
  });

  it("keys are separate per account", () => {
    for (let i = 0; i < 5; i++) hit("x", limit, 0);
    expect(() => hit("y", limit, 0)).not.toThrow();
  });

  it("reads the first forwarded address, else local", () => {
    expect(clientIp(new Request("http://t", { headers: { "x-forwarded-for": "10.0.0.1, 10.0.0.2" } }))).toBe("10.0.0.1");
    expect(clientIp(new Request("http://t"))).toBe("local");
  });
});
