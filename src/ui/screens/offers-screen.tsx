"use client";
import Link from "next/link";
import type { Me } from "@contract/api";
import type { Offer } from "@contract/offers";
import { api } from "../api-client";
import { formatDate, formatLei } from "../format";
import { DELIVERABLE_LABEL, OFFER_STATUS_LABEL } from "../labels";
import { AppShell } from "../components/app-shell";
import { ButtonLink } from "../components/button";
import { PartyName } from "../components/party-name";
import { EmptyState, ErrorState, Loading, StateBadge, type Tone } from "../components/states";
import { useAsync } from "../use-async";

const TONE: Partial<Record<Offer["status"], Tone>> = {
  released: "success",
  declined: "danger",
  withdrawn: "danger",
  disputed: "danger",
  revision_requested: "warning",
};

export function OffersScreen() {
  return <AppShell>{(me) => <OffersBody me={me} />}</AppShell>;
}

function OffersBody({ me }: { me: Me }) {
  const { state, reload } = useAsync(`offers-${me.profileId}`, api.offers);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Oferte</h1>
      {state.status === "loading" && <Loading label="Se încarcă ofertele…" />}
      {state.status === "error" && <ErrorState message={state.error} onRetry={reload} />}
      {state.status === "ready" && state.data.offers.length === 0 && (
        <EmptyState title="Nicio ofertă încă" action={me.role === "business" ? <ButtonLink href="/brief">Scrieți un brief</ButtonLink> : undefined}>
          {me.role === "business" ? "Scrieți un brief, alegeți creatorii și trimiteți oferta." : "Ofertele primite de la firme apar aici."}
        </EmptyState>
      )}
      {state.status === "ready" && state.data.offers.length > 0 && (
        <ul className="flex flex-col gap-2">
          {[...state.data.offers].reverse().map((offer) => (
            <li key={offer.id}>
              <Link href={`/oferte/${offer.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 hover:bg-muted">
                <PartyName id={offer.creatorId} deliverable={offer.deliverable} detail={`${DELIVERABLE_LABEL[offer.deliverable]} · termen ${formatDate(offer.deadline)}`} />
                <span className="flex items-center gap-4">
                  <span className="font-mono text-lg font-semibold tabular-nums">{formatLei(offer.amount)}</span>
                  <StateBadge tone={TONE[offer.status] ?? "info"}>{OFFER_STATUS_LABEL[offer.status]}</StateBadge>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
