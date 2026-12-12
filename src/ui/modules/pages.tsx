"use client";
/** Client entry points for the module routes (AppShell takes a render prop, so it cannot be used from a server page). */
import { AppShell } from "../components/app-shell";
import { AgentRules } from "./agent-rules";
import { Calculator } from "./calculator";
import { BusinessCentre, CreatorCentre } from "./command-centre";
import { FeaturesPage, VoicePage } from "./features-page";
import { PartyHome, type PartyRoleHome } from "./party-home";

/** /centru: the command centre of whoever is logged in. */
export function CentreRoute() {
  return (
    <AppShell>
      {(me) => (me.role === "business" ? <BusinessCentre /> : me.role === "creator" ? <CreatorCentre me={me} /> : <PartyHome role={me.role} me={me} />)}
    </AppShell>
  );
}

export function PartyRoute({ role }: { role: PartyRoleHome }) {
  return <AppShell>{(me) => <PartyHome role={role} me={me} />}</AppShell>;
}

export const AgentRulesRoute = () => <AppShell>{(me) => <AgentRules me={me} />}</AppShell>;
export const CalculatorRoute = () => <AppShell>{() => <Calculator />}</AppShell>;
export const FeaturesRoute = () => <AppShell>{() => <FeaturesPage />}</AppShell>;
export const VoiceRoute = () => <AppShell>{() => <VoicePage />}</AppShell>;
