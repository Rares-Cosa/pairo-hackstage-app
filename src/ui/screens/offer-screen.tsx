"use client";
import { useState } from "react";
import type { Me } from "@contract/api";
import { nextStatuses, offerActor, type Offer, type OfferStatus } from "@contract/offers";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { demoAccountFor } from "../demo-accounts";
import { formatDate, formatLei } from "../format";
import { Icon } from "../icons";
import { DELIVERABLE_LABEL, OFFER_ACTION_LABEL } from "../labels";
import { AppShell } from "../components/app-shell";
import { Button, ButtonLink } from "../components/button";
import { PartyName } from "../components/party-name";
import { ErrorState, Loading, Panel } from "../components/states";
import { useAsync } from "../use-async";
import { OfferMoney, OfferSteps, OfferTracking } from "./offer-money";

const FORWARD: OfferStatus[] = ["accepted", "paid_held", "delivered", "released"];

export function OfferScreen({ offerId }: { offerId: string }) {
  return <AppShell>{(me) => <OfferBody me={me} offerId={offerId} />}</AppShell>;
}

function OfferBody({ me, offerId }: { me: Me; offerId: string }) {
  const { state, reload, replace } = useAsync(`offer-${offerId}-${me.profileId}`, () => api.offer(offerId));
  if (state.status === "loading") return <Loading label="Se încarcă oferta…" />;
  if (state.status === "error") return <ErrorState message={state.error} onRetry={reload} />;
  return <OfferDetail me={me} offer={state.data} onChange={replace} />;
}

function OfferDetail({ me, offer, onChange }: { me: Me; offer: Offer; onChange: (offer: Offer) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const actor = offerActor(offer, me.profileId ?? "");
  const actions = actor ? nextStatuses(offer, actor) : [];
  const otherSide = actor === "business" ? offer.creatorId : offer.businessId;
  const switchTo = demoAccountFor(otherSide);
  const canCheck = ["paid_held", "revision_requested", "delivered"].includes(offer.status);

  const move = async (to: OfferStatus) => {
    setBusy(to);
    setError(null);
    try {
      onChange(await api.setOfferStatus(offer.id, to));
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(null);
    }
  };

  const viewAsOther = async () => {
    if (!switchTo) return;
    setBusy("switch");
    try {
      await api.login(switchTo.email, switchTo.role);
      window.location.reload();
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(null);
    }
  };

  const label = (to: OfferStatus) => (to === "paid_held" ? `Plătiți ${formatLei(offer.businessTotal)} (simulat)` : OFFER_ACTION_LABEL[to]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PartyName id={offer.creatorId} deliverable={offer.deliverable} detail={`${DELIVERABLE_LABEL[offer.deliverable]} · termen ${formatDate(offer.deadline)}`} />
        {switchTo && (
          <Button variant="ghost" onClick={viewAsOther} busy={busy === "switch"} busyLabel="Se schimbă contul…">
            Vedeți ca {switchTo.role === "business" ? "firma" : "creatorul"} <Icon name="arrow-right" />
          </Button>
        )}
      </div>
      <OfferSteps offer={offer} />
      {actions.length > 0 && (
        <Panel className="flex flex-col gap-4">
          <p className="text-base text-muted-foreground">{actor === "business" ? "Sunteți firma care plătește." : "Sunteți partea care livrează."} Pasul următor:</p>
          <div className="flex flex-wrap gap-2">
            {actions.map((to) => (
              <Button key={to} variant={FORWARD.includes(to) ? "primary" : "secondary"} onClick={() => void move(to)} busy={busy === to} busyLabel="Se salvează…" disabled={busy !== null && busy !== to}>
                {label(to)}
              </Button>
            ))}
          </div>
        </Panel>
      )}
      {error && <ErrorState message={error} />}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <OfferMoney offer={offer} />
        <div className="flex flex-col gap-6">
          <OfferTracking offer={offer} />
          <Panel className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold">Condiții</h2>
            <p className="text-base">Drept de folosire în reclame: {offer.usageRights ? "da" : "nu"}</p>
            <p className="text-base">O revizie inclusă, apoi dispută.</p>
            {offer.message && <p className="text-base text-muted-foreground">{offer.message}</p>}
          </Panel>
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        {canCheck && <ButtonLink href={`/oferte/${offer.id}/verificare`} variant="secondary">Verificare înainte de postare</ButtonLink>}
        {offer.status === "released" && <ButtonLink href={`/colaborari/${offer.id}`}>Vedeți rezultatele colaborării</ButtonLink>}
      </div>
    </div>
  );
}
