"use client";
/** Client entry points for /afaceri, /cereri and /creatori (AppShell takes a render prop). */
import type { Me } from "@contract/api";
import { AppShell } from "../components/app-shell";
import { ButtonLink } from "../components/button";
import { EmptyState } from "../components/states";
import { RequestsScreen } from "./business-screens";
import { InfluencersScreen } from "./influencers-screen";
import { OpportunitiesScreen } from "./opportunities-screen";

const SELLERS: Me["role"][] = ["creator", "artist", "videographer"];

const WrongRole = ({ forBusiness }: { forBusiness: boolean }) => (
  <EmptyState title={forBusiness ? "Pagina e pentru firme." : "Pagina e pentru creatori, artiști și videografi."} action={<ButtonLink href="/centru">Mergeți la pagina Acasă</ButtonLink>} />
);

export const OpportunitiesRoute = () => <AppShell>{(me) => (SELLERS.includes(me.role) ? <OpportunitiesScreen me={me} /> : <WrongRole forBusiness={false} />)}</AppShell>;
export const RequestsRoute = () => <AppShell>{(me) => (me.role === "business" ? <RequestsScreen me={me} /> : <WrongRole forBusiness />)}</AppShell>;
export const CreatorsRoute = () => <AppShell>{(me) => (me.role === "business" ? <InfluencersScreen me={me} /> : <WrongRole forBusiness />)}</AppShell>;
