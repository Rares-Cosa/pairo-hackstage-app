import { describe, expect, it } from "vitest";
import { RegisterRequest } from "@contract/api";
import { seededDb } from "../testing";
import { currentUser, login, register, SESSION_COOKIE } from "./auth";
import { hashPassword, verifyPassword } from "./password";

const withCookie = (token: string) => new Request("http://x/api/me", { headers: { cookie: `${SESSION_COOKIE}=${token}` } });
const NEW = { email: "ana@exemplu.test", password: "parola-buna-1", role: "creator" as const };

describe("password hashing", () => {
  it("matches only the same password, with a new salt each time", () => {
    const stored = hashPassword("parola-buna-1");
    expect(stored).not.toContain("parola-buna-1");
    expect(verifyPassword("parola-buna-1", stored)).toBe(true);
    expect(verifyPassword("parola-buna-2", stored)).toBe(false);
    expect(hashPassword("parola-buna-1")).not.toBe(stored);
  });

  it("never matches a malformed hash", () => {
    expect(verifyPassword("x", "")).toBe(false);
    expect(verifyPassword("x", "md5$abc")).toBe(false);
  });
});

describe("accounts with a password", () => {
  it("registers without a profile and opens a session", () => {
    const db = seededDb();
    const { me, token } = register(db, NEW);
    expect(me.role).toBe("creator");
    expect(me.profileId).toBeNull();
    expect(currentUser(db, withCookie(token))?.userId).toBe(me.userId);
  });

  it("logs in with the right password only, with one message for every failure", () => {
    const db = seededDb();
    const { me } = register(db, NEW);
    expect(login(db, { email: "ANA@exemplu.test", password: NEW.password }).me.userId).toBe(me.userId);
    expect(() => login(db, { email: NEW.email, password: "gresita-123" })).toThrow("Email sau parolă greșită.");
    expect(() => login(db, { email: "nimeni@exemplu.test", password: NEW.password })).toThrow("Email sau parolă greșită.");
  });

  it("refuses a second account with the same email", () => {
    const db = seededDb();
    register(db, NEW);
    expect(() => register(db, { ...NEW, role: "business" })).toThrow("Există deja un cont");
  });

  it("never opens a password account without its password", () => {
    const db = seededDb();
    register(db, NEW);
    expect(() => login(db, { email: NEW.email, role: "creator" })).toThrow("are parolă");
  });

  it("keeps demo emails for the demo buttons", () => {
    expect(() => register(seededDb(), { ...NEW, email: "nou@demo.collably.test" })).toThrow("demo");
  });

  it("offers only influencer and business at sign-up, with a password of at least 8 characters", () => {
    expect(RegisterRequest.safeParse({ ...NEW, role: "artist" }).success).toBe(false);
    expect(RegisterRequest.safeParse({ ...NEW, password: "scurta" }).success).toBe(false);
    expect(RegisterRequest.safeParse(NEW).success).toBe(true);
  });
});
