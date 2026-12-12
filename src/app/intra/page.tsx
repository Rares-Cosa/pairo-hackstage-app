import type { Metadata } from "next";
import { ROLES } from "@contract/domain";
import { LoginScreen } from "@/ui/screens/login-screen";

export const metadata: Metadata = { title: "Intră în cont · Collably" };

/** Passwordless login; the landing's CTAs link here with ?rol=<role> ("brand" is an alias for business). */
export default async function IntraPage({ searchParams }: { searchParams: Promise<{ rol?: string }> }) {
  const { rol } = await searchParams;
  const role = rol === "brand" ? "business" : ROLES.find((r) => r === rol);
  return <LoginScreen initialRole={role} />;
}
