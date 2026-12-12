/**
 * FICTIONAL demo accounts for the one-click login, as in demo/seed.ts → DEMO_ACCOUNTS.
 * The artist has no dashboard (results + offer only), so there is no artist account.
 */
import type { Role } from "@contract/domain";

export type DemoAccount = { email: string; role: Role; profileId: string; label: string; detail: string };

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: "pasul@demo.collably.test", role: "business", profileId: "bz-01", label: "Intrați ca firmă", detail: "Pasul Sneakers, magazin de sneakers din Bacău" },
  { email: "bianca.toma@demo.collably.test", role: "creator", profileId: "cr-02", label: "Intrați ca creator", detail: "Bianca Toma, Bacău: oferta și verificarea înainte de postare" },
  { email: "vlad.mocanu@demo.collably.test", role: "creator", profileId: "cr-01", label: "Intrați ca Vlad Mocanu", detail: "Creatorul colaborării încheiate" },
];

export function demoAccountFor(profileId: string): DemoAccount | undefined {
  return DEMO_ACCOUNTS.find((account) => account.profileId === profileId);
}

/** Same rule as the api (src/api/accounts/auth.ts → isDemoEmail): these addresses log in without a password. */
export const DEMO_EMAIL_DOMAIN = "@demo.collably.test";
export const isDemoEmail = (email: string) => email.trim().toLowerCase().endsWith(DEMO_EMAIL_DOMAIN);

/** The role a demo address logs in with: the seeded account's, or creator for a new demo address. */
export const demoRoleFor = (email: string): Role => DEMO_ACCOUNTS.find((a) => a.email === email.trim().toLowerCase())?.role ?? "creator";
