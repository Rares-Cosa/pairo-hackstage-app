/**
 * FICTIONAL demo accounts for the one-click login. The business and creator emails match demo/seed.ts → DEMO_ACCOUNTS;
 * the artist and event ones are placeholders until the seed adds those roles.
 */
import type { Role } from "@contract/domain";

export type DemoAccount = { email: string; role: Role; profileId: string; label: string; detail: string };

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: "siret.lab@demo.scoupl.test", role: "business", profileId: "bz-01", label: "Intrați ca firmă", detail: "Șiret Lab, magazin de sneakers din Bacău" },
  { email: "vlad.mocanu@demo.scoupl.test", role: "creator", profileId: "cr-01", label: "Intrați ca creator", detail: "Vlad Mocanu, 15.400 de urmăritori" },
  { email: "dj.alin@demo.scoupl.test", role: "artist", profileId: "ar-01", label: "Intrați ca artist", detail: "DJ Alin Pricop, Bacău" },
  { email: "lansare.iarna@demo.scoupl.test", role: "event", profileId: "ev-01", label: "Intrați ca eveniment", detail: "Lansarea de iarnă, 20 decembrie" },
];

export function demoAccountFor(profileId: string): DemoAccount | undefined {
  return DEMO_ACCOUNTS.find((account) => account.profileId === profileId);
}
