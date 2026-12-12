import { describe, expect, it } from "vitest";
import { seededDb } from "../testing";
import { currentUser, login, logout, SESSION_COOKIE } from "./auth";

const withCookie = (token: string) => new Request("http://x/api/me", { headers: { cookie: `${SESSION_COOKIE}=${token}` } });

describe("passwordless auth", () => {
  it("creates a new user without a profile, then finds them again", () => {
    const db = seededDb();
    const first = login(db, { email: "nou@demo.collably.test", role: "creator" });
    expect(first.me.profileId).toBeNull();
    const second = login(db, { email: "NOU@demo.collably.test", role: "creator" });
    expect(second.me.userId).toBe(first.me.userId);
  });

  it("logs into a seeded demo account with its profile", () => {
    const { me, token } = login(seededDb(), { email: "demo-firma@demo.collably.test", role: "business" });
    expect(me.profileId).toBe("bz-01");
    expect(token.length).toBeGreaterThan(30);
  });

  it("refuses the same email with another role", () => {
    expect(() => login(seededDb(), { email: "demo-firma@demo.collably.test", role: "creator" })).toThrow("alt rol");
  });

  it("session cookie identifies the user until logout", () => {
    const db = seededDb();
    const { token } = login(db, { email: "demo-creator@demo.collably.test", role: "creator" });
    expect(currentUser(db, withCookie(token))?.profileId).toBe("cr-01");
    logout(db, withCookie(token));
    expect(currentUser(db, withCookie(token))).toBeNull();
    expect(currentUser(db, withCookie("forged"))).toBeNull();
  });
});
