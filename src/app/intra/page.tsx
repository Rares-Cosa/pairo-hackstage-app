import type { Metadata } from "next";
import { SIGNUP_ROLES } from "@contract/api";
import { LoginScreen } from "@/ui/screens/login-screen";

export const metadata: Metadata = { title: "Intră în cont · Collably" };

/**
 * Sign in or create an account. The landing's CTAs link here with ?rol=<role> ("brand" is an alias for business):
 * influencer or business opens "Cont nou" with that role picked; any other role just opens sign-in.
 */
export default async function IntraPage({ searchParams }: { searchParams: Promise<{ rol?: string }> }) {
  const { rol } = await searchParams;
  const role = rol === "brand" ? "business" : SIGNUP_ROLES.find((r) => r === rol);
  return <LoginScreen initialRole={role} />;
}
