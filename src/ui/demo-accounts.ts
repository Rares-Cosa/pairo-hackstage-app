/**
 * FICTIONAL demo accounts. Email, role and profile come from the seed (demo/seed.ts → DEMO_ACCOUNTS), the single
 * list the api loads too; only the UI wording lives here. The artist has no dashboard, so there is no artist account.
 */
import type { Role } from "@contract/domain";
import { DEMO_ACCOUNTS as SEED_ACCOUNTS } from "../../demo/seed";

export type DemoAccount = { email: string; role: Role; profileId: string; label: string; detail: string };

/** UI wording per seeded profile (buttons that switch side, e.g. on the offer screen). */
const WORDING: Record<string, { label: string; detail: string }> = {
  "bz-01": { label: "Intrați ca firmă", detail: "Pasul Sneakers, magazin de sneakers din Botoșani" },
  "cr-02": { label: "Intrați ca creator", detail: "Bianca Toma, Botoșani: oferta și verificarea înainte de postare" },
  "cr-01": { label: "Intrați ca Vlad Mocanu", detail: "Creatorul colaborării încheiate" },
};

export const DEMO_ACCOUNTS: DemoAccount[] = SEED_ACCOUNTS.flatMap((a) =>
  "role" in a ? [{ email: a.email, role: a.role, profileId: a.profileId, label: WORDING[a.profileId]?.label ?? a.label, detail: WORDING[a.profileId]?.detail ?? a.label }] : [],
);

export function demoAccountFor(profileId: string): DemoAccount | undefined {
  return DEMO_ACCOUNTS.find((account) => account.profileId === profileId);
}

/** Same rule as the api (src/api/accounts/auth.ts → isDemoEmail): these addresses log in without a password. */
export const DEMO_EMAIL_DOMAIN = "@demo.collably.test";
export const isDemoEmail = (email: string) => email.trim().toLowerCase().endsWith(DEMO_EMAIL_DOMAIN);

/** The role a demo address logs in with: the seeded account's, or creator for a new demo address. */
export const demoRoleFor = (email: string): Role => DEMO_ACCOUNTS.find((a) => a.email === email.trim().toLowerCase())?.role ?? "creator";
