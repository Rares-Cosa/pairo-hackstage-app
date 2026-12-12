"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Me } from "@contract/api";
import type { Brief, Match } from "@contract/domain";
import { CAMPAIGN_CREATORS, commissionFor } from "@contract/offers";
import { compareMatches } from "@contract/scoring";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { formatDate, formatLei } from "../format";
import { Icon } from "../icons";
import { DELIVERABLE_LABEL } from "../labels";
import { AppShell } from "../components/app-shell";
import { Button, ButtonLink } from "../components/button";
import { EmptyState, ErrorState, Loading } from "../components/states";
import { useAsync } from "../use-async";
import { MatchCard } from "./match-card";

export function MatchesScreen({ briefId }: { briefId: string }) {
  return <AppShell>{(me) => <MatchesBody me={me} briefId={briefId} />}</AppShell>;
}

function MatchesBody({ me, briefId }: { me: Me; briefId: string }) {
  const { state, reload } = useAsync(`matches-${briefId}`, async () => {
    const [brief, result] = await Promise.all([api.brief(briefId), api.matches(briefId)]);
    return { brief, result };
  });
  if (state.status === "loading") return <Loading label="Căutăm potrivirile…" />;
  if (state.status === "error") return <ErrorState message={state.error} onRetry={reload} />;
  const { brief, result } = state.data;
  const businessId = me.profileId ?? brief.businessId;
  return (
    <div className="flex flex-col gap-8 pb-32">
      <BriefSummary brief={brief} />
      {result.matches.length === 0 ? (
        <ZeroResults closest={result.closest} suggestions={result.suggestions.map((s) => s.text)} brief={brief} businessId={businessId} />
      ) : (
        <Results matches={result.matches} brief={brief} businessId={businessId} />
      )}
    </div>
  );
}

function BriefSummary({ brief }: { brief: Brief }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">Potrivirile pentru brief-ul dumneavoastră</h1>
      <p className="max-w-prose text-base text-muted-foreground">
        {brief.deliverables.map((d) => DELIVERABLE_LABEL[d]).join(" + ")} · buget până la {formatLei(brief.budget.max)}
        {brief.location ? ` · ${brief.location.city}` : ""} · {formatDate(brief.createdAt)}
      </p>
    </div>
  );
}

function Results({ matches, brief, businessId }: { matches: Match[]; brief: Brief; businessId: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sorted = [...matches].sort(compareMatches);
  const people = sorted.filter((m) => m.partyRole === "creator" || m.partyRole === "videographer");
  const forEvent = sorted.filter((m) => m.partyRole === "artist" || m.partyRole === "event");
  const toggle = (id: string) =>
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length >= CAMPAIGN_CREATORS.max ? list : [...list, id]));
  const asked = matches.filter((m) => selected.includes(m.creatorId)).reduce((sum, m) => sum + m.price + commissionFor(m.price, "free"), 0);

  const create = async () => {
    if (selected.length < CAMPAIGN_CREATORS.min) {
      setError(`Alegeți cel puțin ${CAMPAIGN_CREATORS.min} profiluri pentru campanie.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await api.createCampaign({ briefId: brief.id, name: "Lansarea de iarnă", budgetLei: brief.budget.max, creatorIds: selected });
      router.push(`/campanie/${response.campaign.id}`);
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  };

  const card = (m: Match) => (
    <MatchCard key={m.creatorId} match={m} briefId={brief.id} businessId={businessId} selected={selected.includes(m.creatorId)} onToggle={() => toggle(m.creatorId)} />
  );

  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Creatori și videografi</h2>
        <div className="grid items-start gap-4 lg:grid-cols-2">{people.map(card)}</div>
      </section>
      {forEvent.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Pentru eveniment</h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">{forEvent.map(card)}</div>
        </section>
      )}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-4 px-4 py-4 md:px-8">
          <p className="flex-1 text-base">
            {selected.length === 0 ? (
              "Bifați 3–5 profiluri pentru o campanie."
            ) : (
              <>
                <span className="font-semibold">{selected.length} în campanie</span>
                <span className="text-muted-foreground"> · cer {formatLei(asked)} cu comisionul, din {formatLei(brief.budget.max)}</span>
              </>
            )}
          </p>
          {error && <p className="flex items-center gap-1 text-sm text-destructive-text"><Icon name="circle-alert" /> {error}</p>}
          <Button onClick={create} busy={busy} busyLabel="AI împarte bugetul…" disabled={selected.length === 0}>
            Creează campania
          </Button>
        </div>
      </div>
    </>
  );
}

function ZeroResults({ closest, suggestions, brief, businessId }: { closest: Match[]; suggestions: string[]; brief: Brief; businessId: string }) {
  return (
    <div className="flex flex-col gap-6">
      <EmptyState title="Nimeni nu se potrivește exact" action={<ButtonLink href="/brief" variant="secondary">Schimbați brief-ul</ButtonLink>}>
        <p>Ce puteți schimba:</p>
        <ul className="flex flex-col gap-1 pt-2">
          {suggestions.map((text) => (
            <li key={text} className="flex items-center gap-2 text-foreground">
              <Icon name="arrow-right" /> {text}
            </li>
          ))}
        </ul>
      </EmptyState>
      {closest.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Cei mai apropiați</h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {closest.map((m) => (
              <MatchCard key={m.creatorId} match={m} briefId={brief.id} businessId={businessId} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
