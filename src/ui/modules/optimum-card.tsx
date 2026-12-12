"use client";
/** M9 + M8: the best team in the budget, "+200 lei →", "Cel mai bun raport" and the 3 checks before approval. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { Button } from "../components/button";
import { ErrorState, Panel, StateBadge } from "../components/states";
import { formatLei, formatNumber } from "../format";
import { LAUNCH_BRIEF, partyName, type Optimum } from "./business-data";
import { SectionTitle } from "./parts";
import type { AgentVote } from "./types";
import { canApprove, checksSummary } from "@/engine/checks";

const VALIDATOR_LABEL: Record<AgentVote["validator"], string> = { budget: "Buget", value: "Preț minim", risk: "Disponibilitate" };

export function VoteList({ votes }: { votes: AgentVote[] }) {
  return (
    <div className="flex flex-col gap-2">
      <StateBadge tone={canApprove(votes) ? "success" : "danger"}>{checksSummary(votes)}</StateBadge>
      <ul className="flex flex-col gap-1 text-sm">
        {votes.map((v) => (
          <li key={v.validator} className="flex gap-2">
            <span className="font-medium">{VALIDATOR_LABEL[v.validator]}:</span>
            <span className={v.ok ? "text-muted-foreground" : "text-destructive-text"}>{v.reason}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OptimumCard({ optimum }: { optimum: Optimum }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { pick, votes } = optimum;

  const create = async () => {
    if (!pick || !LAUNCH_BRIEF) return;
    setBusy(true);
    setError(null);
    try {
      const response = await api.createCampaign({
        briefId: LAUNCH_BRIEF.id,
        name: "Lansarea colecției de iarnă",
        budgetLei: optimum.budgetLei,
        creatorIds: pick.ids,
        allocations: optimum.parties.map((p) => ({ creatorId: p.id, deliverable: p.deliverable, amountLei: p.amountLei, source: "ai" as const })),
      });
      router.push(`/campanie/${response.campaign.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Panel className="flex scroll-mt-24 flex-col gap-4">
      <div id="campania-optima" />
      <SectionTitle featureId="m9">Campania optimă</SectionTitle>
      {!pick ? (
        <p className="text-base text-muted-foreground">Nicio echipă de 2–5 profiluri nu încape în buget.</p>
      ) : (
        <>
          <p className="text-base text-muted-foreground">
            Din toate combinațiile de 2–5 profiluri, aceasta aduce cele mai multe vizualizări estimate în {formatLei(optimum.budgetLei)}, cu comisionul inclus. Publicul comun (același oraș, aceeași vârstă) se scade o singură dată.
          </p>
          <ul className="flex flex-col divide-y divide-border">
            {optimum.parties.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="flex items-center gap-2 font-medium">
                  {p.name}
                  {optimum.bestValueIds.includes(p.id) && <StateBadge tone="info" icon="circle-check">Cel mai bun raport</StateBadge>}
                </span>
                <span className="font-mono tabular-nums">{formatLei(p.amountLei)}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-6 text-sm">
            <span>Total cu comisionul: <span className="font-mono tabular-nums">{formatLei(optimum.totalLei)}</span></span>
            <span>Vizualizări estimate: <span className="font-mono tabular-nums">{optimum.views ? `${formatNumber(optimum.views.low)}–${formatNumber(optimum.views.high)}` : `~${formatNumber(pick.value)}`}</span></span>
          </div>
          <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
            {optimum.steps.map((s) => (
              <li key={s.deltaLei}>
                +{formatLei(s.deltaLei)} → {s.extraValue > 0 ? `+${formatNumber(s.extraValue)} vizualizări${s.extraParties > 0 ? `, +${s.extraParties} profil` : ""}` : "nimic în plus"}
              </li>
            ))}
          </ul>
          <VoteList votes={votes} />
          {error && <ErrorState message={error} />}
          <div className="flex flex-wrap gap-2">
            <Button onClick={create} busy={busy} busyLabel="Se creează…" disabled={!canApprove(votes)}>Creați campania</Button>
            <Button variant="secondary" onClick={() => router.push(`/potriviri/${LAUNCH_BRIEF?.id ?? ""}`)}>Alegeți voi echipa</Button>
          </div>
          <p className="text-sm text-muted-foreground">Agenții negociază după ce creați campania; plata pleacă doar după aprobarea voastră. Profiluri: {pick.ids.map(partyName).join(", ")}.</p>
        </>
      )}
    </Panel>
  );
}
