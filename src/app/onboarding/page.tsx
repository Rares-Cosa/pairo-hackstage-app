import type { Metadata } from "next";
import { Onboarding } from "@/ui/onboarding/Onboarding";
import "./onboarding.css";

export const metadata: Metadata = { title: "Collably — profilul tău" };

/** `/onboarding?rol=<creator|brand|business|videographer|artist|event>` — the account without a profile lands here after login. */
export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ rol?: string | string[] }> }) {
  const { rol } = await searchParams;
  return <Onboarding roleParam={Array.isArray(rol) ? rol[0] : rol} />;
}
