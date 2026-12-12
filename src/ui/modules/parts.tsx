"use client";
/** Shared bits of the demo modules: the M12 "i" button, M7 "De unde vine", a KPI tile, the M11 locked card. */
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { StateBadge } from "../components/states";
import { Icon } from "../icons";
import { featureById } from "./features";
import type { Confidence, DataSource, Feature, Kpi, Provenance } from "./types";

export const STATUS_LABEL: Record<Feature["status"], string> = { live: "Funcționează", demo: "Demo, date fictive", soon: "În curând" };
const CONFIDENCE_LABEL: Record<Confidence, string> = { high: "sigur", medium: "estimat", low: "orientativ" };
const SOURCE_LABEL: Record<DataSource, string> = { measured: "măsurat", declared: "declarat", estimated: "estimat" };

function Disclosure({ label, children, icon }: { label: string; children: ReactNode; icon?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="inline-flex min-h-6 items-center gap-1 self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        {icon}
        {label}
      </button>
      {open && (
        <div id={id} className="rounded-md bg-muted p-3 text-sm">
          {children}
        </div>
      )}
    </div>
  );
}

/** M12: what a feature does, how and what it saves. */
export function InfoButton({ featureId }: { featureId: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const feature = featureById(featureId);
  if (!feature) return null;
  return (
    <span className="relative inline-flex">
      <button type="button" aria-expanded={open} aria-controls={id} aria-label={`Ce face: ${feature.name}`} onClick={() => setOpen((v) => !v)} className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
        <Icon name="info" size={16} />
      </button>
      {open && (
        <span id={id} role="note" className="absolute top-10 right-0 z-50 flex w-72 flex-col gap-2 rounded-md border border-border bg-card p-4 text-left text-sm font-normal shadow-lg">
          <span className="font-semibold text-foreground">{feature.name}</span>
          <span className="text-muted-foreground">{feature.what}</span>
          <span><span className="font-medium">Cum: </span>{feature.how}</span>
          <span><span className="font-medium">Ce câștigați: </span>{feature.saves}</span>
          <Link href="/ce-face" className="text-primary underline-offset-4 hover:underline">Toate funcțiile</Link>
        </span>
      )}
    </span>
  );
}

/** M7: the formula, the data and how sure the number is. */
export function ProvenanceView({ provenance }: { provenance: Provenance }) {
  return (
    <Disclosure label="De unde vine" icon={<Icon name="info" size={16} />}>
      <p className="font-mono">{provenance.formula}</p>
      <ul className="mt-2 flex flex-col gap-1">
        {provenance.inputs.map((input) => (
          <li key={input.label} className="flex justify-between gap-4">
            <span className="text-muted-foreground">{input.label}</span>
            <span className="text-right">
              {input.value} <span className="text-muted-foreground">({SOURCE_LABEL[input.source]})</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-muted-foreground">Încredere: {CONFIDENCE_LABEL[provenance.confidence]}</p>
    </Disclosure>
  );
}

export function KpiTile({ kpi }: { kpi: Kpi }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-card p-4">
      <span className="text-sm text-muted-foreground">{kpi.label}</span>
      <span className="font-mono text-2xl font-semibold tabular-nums">{kpi.value}</span>
      <span className="text-sm text-muted-foreground">{kpi.detail}</span>
      <ProvenanceView provenance={kpi.provenance} />
    </div>
  );
}

export function SectionTitle({ children, featureId }: { children: ReactNode; featureId?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-xl font-semibold">{children}</h2>
      {featureId && <InfoButton featureId={featureId} />}
    </div>
  );
}

/** M11: only the locked card. */
export function VoiceCard() {
  return (
    <Link href="/voce" className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 hover:bg-muted">
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon name="lock" size={20} />
      </span>
      <span className="flex flex-1 flex-col items-start gap-1">
        <span className="font-semibold">Voce</span>
        <span className="text-sm text-muted-foreground">Vorbiți cu asistentul în loc să scrieți.</span>
        <StateBadge tone="neutral" icon="lock">Pro · în curând</StateBadge>
      </span>
    </Link>
  );
}

export function DemoNote({ children }: { children?: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children ?? "Date fictive (demo). Cifrele sunt calculate din profilurile de test."}</p>;
}
