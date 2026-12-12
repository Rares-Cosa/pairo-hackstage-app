"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CampaignResponse } from "@contract/api";
import type { Allocation } from "@contract/offers";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { formatLei } from "../format";
import { Icon } from "../icons";
import { DELIVERABLE_LABEL, OFFER_STATUS_LABEL } from "../labels";
import { AppShell } from "../components/app-shell";
import { PartyName } from "../components/party-name";
import { ErrorState, Loading, StateBadge } from "../components/states";
import { useAsync } from "../use-async";
import { CampaignSplit } from "./campaign-split";
import { CampaignThreads } from "./campaign-threads";

export function CampaignScreen({ campaignId }: { campaignId: string }) {
  return <AppShell>{() => <CampaignBody campaignId={campaignId} />}</AppShell>;
}

const STEPS = ["Bugetul", "Negocierea", "Ofertele"];

function CampaignBody({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const { state, reload, replace } = useAsync(`campaign-${campaignId}`, () => api.campaign(campaignId));
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (key: string, action: () => Promise<CampaignResponse>) => {
    setBusy(key);
    setError(null);
    try {
      const next = await action();
      replace(next);
      return next;
    } catch (failure) {
      setError(errorMessage(failure));
      return null;
    } finally {
      setBusy(null);
    }
  };

  if (state.status === "loading") return <Loading label="Se încarcă campania…" />;
  if (state.status === "error") return <ErrorState message={state.error} onRetry={reload} />;
  const data = state.data;
  const step = data.offers.length > 0 ? 2 : data.threads.length > 0 ? 1 : 0;

  const send = (allocations: Allocation[], changed: boolean) =>
    void run("send", async () => {
      const { campaign } = data;
      const target = changed
        ? (await api.createCampaign({ briefId: campaign.briefId, name: campaign.name, budgetLei: campaign.budgetLei, creatorIds: allocations.map((a) => a.creatorId), allocations })).campaign.id
        : campaign.id;
      const negotiated = await api.negotiateCampaign(target);
      if (target !== campaign.id) router.replace(`/campanie/${target}`);
      return negotiated;
    });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href={`/potriviri/${data.campaign.briefId}`} className="flex items-center gap-1 text-base text-muted-foreground hover:text-foreground">
          <Icon name="arrow-left" /> Înapoi la potriviri
        </Link>
        <h1 className="text-2xl font-semibold">{data.campaign.name}</h1>
        <ol className="flex flex-wrap gap-2" aria-label="Pașii campaniei">
          {STEPS.map((label, index) => (
            <li key={label} aria-current={index === step ? "step" : undefined} className={`rounded-full px-3 py-1 text-sm ${index === step ? "bg-primary text-primary-foreground" : index < step ? "bg-muted text-foreground" : "text-muted-foreground"}`}>
              {index + 1}. {label}
            </li>
          ))}
        </ol>
      </div>
      {step === 0 && <CampaignSplit data={data} busy={busy === "send"} error={error} onSend={send} />}
      {step === 1 && (
        <CampaignThreads
          data={data}
          busy={busy}
          error={error}
          onApprove={() => void run("approve", () => api.approveCampaign(data.campaign.id))}
          onReplace={(declinedId) => void run(declinedId, () => api.approveReplacement(data.campaign.id, declinedId))}
        />
      )}
      {step === 2 && <CampaignOffers data={data} />}
    </div>
  );
}

function CampaignOffers({ data }: { data: CampaignResponse }) {
  return (
    <div className="appear flex flex-col gap-4">
      <p className="text-lg">
        {data.offers.length} oferte trimise. Fiecare creator acceptă oferta lui; plata se blochează separat pentru fiecare.
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {data.offers.map((offer) => (
          <li key={offer.id}>
            <Link href={`/oferte/${offer.id}`} className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-6 hover:bg-muted">
              <PartyName id={offer.creatorId} deliverable={offer.deliverable} detail={`${DELIVERABLE_LABEL[offer.deliverable]} · ${formatLei(offer.amount)}`} />
              <StateBadge tone="info">{OFFER_STATUS_LABEL[offer.status]}</StateBadge>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
