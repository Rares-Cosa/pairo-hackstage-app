"use client";
/** M7 command centre: business and creator. Other roles get their own home (party-home.tsx). */
import Link from "next/link";
import { useMemo } from "react";
import type { Me } from "@contract/api";
import { ButtonLink } from "../components/button";
import { Panel, StateBadge } from "../components/states";
import { formatLei, formatNumber } from "../format";
import { BUSINESS, FINISHED_METRICS } from "../mock";
import { Assistant, type QA } from "./assistant";
import { businessFeed, businessToday, launchOptimum, partyName } from "./business-data";
import { creatorData } from "./creator-data";
import { OptimumCard } from "./optimum-card";
import { businessResults, creatorResults } from "./results-data";
import { ResultsWidget } from "./results-widget";
import { businessRows, creatorRows } from "./directory-data";
import { Directory } from "./directory";
import { BusinessRecommended, BusinessRequests, CreatorRecommended, CreatorRequests } from "./home-widgets";
import { canApprove, checksSummary } from "@/engine/checks";
import { DemoNote, SectionTitle, VoiceCard } from "./parts";
import type { AgentNote, TodayAction } from "./types";

function Today({ actions }: { actions: TodayAction[] }) {
  return (
    <Panel className="flex flex-col gap-4">
      <SectionTitle featureId="m7">De făcut azi</SectionTitle>
      <ol className="flex flex-col gap-4">
        {actions.map((a) => (
          <li key={a.id} className="flex flex-col gap-2 border-b border-border pb-4 last:border-0 last:pb-0">
            <span className="text-lg font-semibold">{a.title}</span>
            <span className="text-base text-muted-foreground">{a.why}</span>
            {a.votes && <span className="self-start"><StateBadge tone={canApprove(a.votes) ? "success" : "danger"}>{checksSummary(a.votes)}</StateBadge></span>}
            <Link href={a.href} className="self-start text-base font-medium text-primary underline-offset-4 hover:underline">{a.cta}</Link>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Feed({ notes }: { notes: AgentNote[] }) {
  return (
    <Panel className="flex flex-col gap-4">
      <SectionTitle featureId="m8">Ce au făcut agenții</SectionTitle>
      <ul className="flex flex-col gap-3">
        {notes.map((n) => (
          <li key={n.agent} className="flex flex-col">
            <span className="text-sm text-muted-foreground">{n.agent}</span>
            <span className="text-base">{n.text}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Header({ hello, title, action }: { hello: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-base text-muted-foreground">{hello}</span>
        <h1 className="text-2xl font-semibold">{title}</h1>
      </div>
      {action}
    </div>
  );
}

export function BusinessCentre() {
  const optimum = useMemo(() => launchOptimum(), []);
  const results = useMemo(() => businessResults(), []);
  const creators = useMemo(() => creatorRows(), []);
  const today = useMemo(() => businessToday(optimum), [optimum]);
  const feed = useMemo(() => businessFeed(optimum), [optimum]);
  const last = FINISHED_METRICS[FINISHED_METRICS.length - 1];
  const qa: QA[] = [
    { question: "Cât am cheltuit?", keywords: ["cheltuit", "buget", "bani"], answer: `${formatLei(results.budget.spentLei)} cheltuiți, comisionul inclus; ${formatLei(results.budget.heldLei)} ținuți până la livrare, ${formatLei(results.budget.leftLei)} rămași din buget.` },
    { question: "Ce a adus colaborarea?", keywords: ["vanzari", "rezultat", "colaborare"], answer: `${formatNumber(last?.codeSales ?? 0)} vânzări cu codul în 30 de zile; ${results.tiles[0]?.detail ?? ""}.` },
    { question: "Ce fac cu +200 lei?", keywords: ["200", "buget mai mare", "in plus"], answer: optimum.steps[0] && optimum.steps[0].extraValue > 0 ? `+${formatNumber(optimum.steps[0].extraValue)} vizualizări estimate cu echipa ${optimum.steps[0].pick?.ids.map(partyName).join(", ")}.` : "Cu 200 lei în plus echipa optimă rămâne aceeași." },
  ];
  return (
    <div className="flex flex-col gap-8">
      <Header hello="Centrul de comandă" title={BUSINESS.name} action={<span className="flex flex-wrap gap-2"><ButtonLink href="/afacere" variant="secondary">Analiza afacerii</ButtonLink><ButtonLink href="/brief">Brief nou</ButtonLink></span>} />
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <BusinessRequests businessId={BUSINESS.id} />
        <BusinessRecommended businessId={BUSINESS.id} />
      </div>
      <ResultsWidget results={results} role="business" />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <Today actions={today} />
          <OptimumCard optimum={optimum} />
        </div>
        <div className="flex flex-col gap-8">
          <Assistant items={qa} />
          <Feed notes={feed} />
          <VoiceCard />
          <Link href="/centru/calculator" className="text-base text-primary underline-offset-4 hover:underline">Ce primiți pentru {formatLei(1000)}: creator sau reclamă</Link>
        </div>
      </div>
      <Directory title="Toți creatorii" rows={creators} noun="creatori" more={{ href: "/creatori", label: "Vedeți-i cu poze și rezultate" }} />
      <DemoNote />
    </div>
  );
}

export function CreatorCentre({ me }: { me: Me }) {
  const data = useMemo(() => creatorData(me.profileId), [me.profileId]);
  const businesses = useMemo(() => businessRows(), []);
  const results = useMemo(() => creatorResults(data.creator?.id ?? ""), [data.creator?.id]);
  return (
    <div className="flex flex-col gap-8">
      <Header hello="Centrul de comandă" title={data.creator?.displayName ?? "Creator"} action={<ButtonLink href="/oferte" variant="secondary">Ofertele mele</ButtonLink>} />
      {data.isDemo && <DemoNote>Contul nou nu are încă oferte: vedeți centrul unui creator demo (date fictive).</DemoNote>}
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <CreatorRequests me={me} />
        <CreatorRecommended me={me} />
      </div>
      <ResultsWidget results={results} role="creator" />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2"><Today actions={data.today} /></div>
        <div className="flex flex-col gap-8">
          <Assistant items={data.assistant} />
          <Feed notes={data.feed} />
          <VoiceCard />
        </div>
      </div>
      <Directory title="Toate firmele" rows={businesses} noun="firme" />
      <DemoNote />
    </div>
  );
}
