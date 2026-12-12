"use client";
/** Small pieces shared by /afaceri, /cereri and /creatori. */
import type { ReactNode } from "react";
import { StateBadge, type Tone } from "../components/states";
import { formatDate, formatLei, formatLeiPrecise, formatNumber } from "../format";
import { DELIVERABLE_LABELS, PLATFORM_LABELS } from "../onboarding/labels";
import type { CollabResult, Results } from "./logic";

/** Filled = what is asked (content); outline = where (platform). */
export function Chip({ children, outline = false }: { children: ReactNode; outline?: boolean }) {
  return <span className={`rounded-full px-3 py-1 text-sm ${outline ? "border border-border text-muted-foreground" : "bg-muted"}`}>{children}</span>;
}

export const formatRoas = (roas: number) => `×${roas.toFixed(1).replace(".", ",")}`;

/** Below 1 the business lost money; colour always comes with the words. */
export function RoasBadge({ roas }: { roas: number | null }) {
  if (roas === null) return null;
  const tone: Tone = roas < 1 ? "danger" : roas < 2 ? "warning" : "success";
  const word = roas < 1 ? "pierdere" : roas < 2 ? "acoperit" : "profit";
  return <StateBadge tone={tone}>{formatRoas(roas)} · {word}</StateBadge>;
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-mono text-xl font-semibold tabular-nums">{value}</span>
    </div>
  );
}

/** The four numbers a business decides on: money in, sales, return per leu, cost of one sale. */
export function ResultsGrid({ results }: { results: Results }) {
  if (results.collabs === 0) return <p className="text-sm text-muted-foreground">Fără colaborări încă.</p>;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <Figure label="Bani aduși" value={formatLei(results.revenueLei)} />
      <Figure label="Vânzări" value={formatNumber(results.sales)} />
      <Figure label="La 1 leu dat" value={results.roas === null ? "–" : `${results.roas.toFixed(1).replace(".", ",")} lei`} />
      <Figure label="Cost / vânzare" value={results.costPerSale === null ? "–" : formatLeiPrecise(results.costPerSale)} />
    </div>
  );
}

/** Each past collaboration: who, what, cost against money brought. */
export function CollabHistory({ collabs }: { collabs: CollabResult[] }) {
  if (collabs.length === 0) return null;
  return (
    <details className="group">
      <summary className="cursor-pointer text-sm font-medium text-muted-foreground hover:text-foreground">Istoric · {collabWord(collabs.length)}</summary>
      <ul className="mt-4 flex flex-col gap-4">
        {collabs.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4 last:border-0 last:pb-0">
            <span className="flex flex-col">
              <span className="text-base">{c.businessName}</span>
              <span className="text-sm text-muted-foreground">
                {DELIVERABLE_LABELS[c.deliverable]} · {PLATFORM_LABELS[c.platform]} · {formatDate(c.date)}
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-4 text-sm">
              <span className="font-mono tabular-nums">{formatLei(c.costLei)} → {formatLei(c.revenueLei)}</span>
              <span className="font-mono tabular-nums text-muted-foreground">{formatNumber(c.codeSales)} vânzări</span>
              <RoasBadge roas={c.roas} />
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-base ${value === t.id ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground"}`}
        >
          {t.label}
          {t.count !== undefined && <span className="font-mono tabular-nums">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export const collabWord = (n: number) => (n === 1 ? "o colaborare" : `${n} colaborări`);

export const FOOTNOTE = "Bani aduși = vânzări cu codul colaborării × coșul mediu al firmei. Date fictive.";
