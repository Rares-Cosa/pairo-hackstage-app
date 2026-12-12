import type { Metadata } from "next";
import { LoginScreen } from "@/ui/screens/login-screen";

export const metadata: Metadata = { title: "Intră în cont · Collably" };

/** Passwordless login (the ui chat's LoginScreen); the landing's CTAs link here with ?rol=creator|business. */
export default function IntraPage() {
  return <LoginScreen />;
}
