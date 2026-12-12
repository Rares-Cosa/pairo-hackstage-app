"use client";
import Link from "next/link";
import type { Me } from "@contract/api";
import { api } from "../api-client";
import { formatDate, formatLei } from "../format";
import { Icon } from "../icons";
import { DELIVERABLE_LABEL } from "../labels";
import { AppShell } from "../components/app-shell";
import { ButtonLink } from "../components/button";
import { EmptyState, ErrorState, Loading, Panel } from "../components/states";
import { useAsync } from "../use-async";
import { BrandDnaPanel } from "./brand-dna-panel";
import { InsightPanel } from "./insight-panel";

export function BusinessHome() {
  return <AppShell>{(me) => <HomeBody me={me} />}</AppShell>;
}

function HomeBody({ me }: { me: Me }) {
  const businessId = me.profileId;
  const { state } = useAsync(`business-${businessId}`, () => (businessId ? api.business(businessId) : Promise.reject(new Error("no profile"))));
  if (me.role !== "business" || !businessId) {
    return <EmptyState title="Ecranul e pentru firme">Contul dumneavoastră vede ofertele primite în pagina Oferte.</EmptyState>;
  }
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-base text-muted-foreground">Bun venit</p>
          <h1 className="text-2xl font-semibold">{state.status === "ready" ? state.data.name : "Firma dumneavoastră"}</h1>
        </div>
        <ButtonLink href="/brief">
          <Icon name="pencil" /> Scrieți un brief
        </ButtonLink>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <InsightPanel businessId={businessId} />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-2">
          <BrandDnaPanel businessId={businessId} />
          <FinishedCollabs />
        </div>
      </div>
    </div>
  );
}

function FinishedCollabs() {
  const { state, reload } = useAsync("offers-home", api.offers);
  return (
    <Panel className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Colaborări încheiate</h2>
      {state.status === "loading" && <Loading label="Se încarcă colaborările…" />}
      {state.status === "error" && <ErrorState message={state.error} onRetry={reload} />}
      {state.status === "ready" && <FinishedList offers={state.data.offers.filter((o) => o.status === "released")} />}
    </Panel>
  );
}

function FinishedList({ offers }: { offers: Awaited<ReturnType<typeof api.offers>>["offers"] }) {
  if (offers.length === 0) return <p className="text-base text-muted-foreground">Nicio colaborare încheiată încă.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {offers.map((offer) => (
        <li key={offer.id}>
          <Link href={`/colaborari/${offer.id}`} className="flex items-center justify-between gap-4 rounded-md p-3 hover:bg-muted">
            <span className="flex flex-col">
              <span className="text-base font-medium">{DELIVERABLE_LABEL[offer.deliverable]}, {formatLei(offer.amount)}</span>
              <span className="text-sm text-muted-foreground">Termen {formatDate(offer.deadline)}</span>
            </span>
            <span className="flex items-center gap-1 text-base font-medium text-primary-text">
              Rezultate <Icon name="arrow-right" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
