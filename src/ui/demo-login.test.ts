import { describe, expect, it } from "vitest";
import { demoRoleFor, isDemoEmail } from "./demo-accounts";
import { login, signIn } from "./mock-server";

describe("mock login behaves like the api", () => {
  it("demo addresses open without a password, with the seeded role and profile", () => {
    expect(isDemoEmail(" Pasul@Demo.Collably.Test ")).toBe(true);
    expect(demoRoleFor("pasul@demo.collably.test")).toBe("business");
    const me = login("Pasul@demo.collably.test", "business");
    expect(me).toMatchObject({ email: "pasul@demo.collably.test", role: "business", profileId: "bz-01" });
  });

  it("a new demo address gets a fresh creator account", () => {
    expect(demoRoleFor("noua@demo.collably.test")).toBe("creator");
    expect(login("noua@demo.collably.test", "creator").profileId).toBeNull();
  });

  it("any other address still needs the password; a seeded demo account keeps its role", () => {
    expect(isDemoEmail("ana@firma.ro")).toBe(false);
    expect(() => login("ana@firma.ro", "creator")).toThrow(/parola/i);
    expect(() => login("pasul@demo.collably.test", "creator")).toThrow(/alt rol/);
  });

  it("a demo address with a password is refused, as on the api (no password set)", async () => {
    await expect(signIn("pasul@demo.collably.test", "orice")).rejects.toThrow(/greșită/);
  });
});
