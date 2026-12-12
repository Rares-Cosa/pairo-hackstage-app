"use client";
import { useState } from "react";
import type { CampaignResponse } from "@contract/api";
import { campaignCost, commissionFor, type Allocation } from "@contract/offers";
import { formatLei } from "../format";
import { DELIVERABLE_LABEL } from "../labels";
import { Button } from "../components/button";
import { PartyName, usePartyName } from "../components/party-name";
import { ErrorState, Panel, StateBadge } from "../components/states";

const PLAN = "free" as const;

/** The highest amount (in tens) for the smallest allocation that brings the campaign within budget. */
function fixFor(allocations: Allocation[], budget: number): { index: number; amount: number; cost: number } | null {
  if (campaignCost(allocations, PLAN) <= budget) return null;
  const index = allocations.reduce((min, a, i, list) => (a.amountLei < (list[min]?.amountLei ?? Infinity) ? i : min), 0);
  const start = Math.floor((allocations[index]?.amountLei ?? 0) / 10) * 10;
  for (let amount = start; amount >= 10; amount -= 10) {
    const fixed = allocations.map((a, i) => (i === index ? { ...a, amountLei: amount } : a));
    const cost = campaignCost(fixed, PLAN);
    if (cost <= budget) return { index, amount, cost };
  }
  return null;
}

/** Step 1: the AI split with one slider per party; the cost includes each commission (`campaignCost`). */
export function CampaignSplit({
  data,
  busy,
  error,
  onSend,
}: {
  data: CampaignResponse;
  busy: boolean;
  error: string | null;
  onSend: (allocations: Allocation[], changed: boolean) => void;
}) {
  const initial = data.campaign.allocations;
  const [allocations, setAllocations] = useState<Allocation[]>(initial);
  const [warning, setWarning] = useState<string | null>(null);
  const budget = data.campaign.budgetLei;
  const cost = campaignCost(allocations, PLAN);
  const over = cost - budget;
  const changed = allocations.some((a, i) => a.amountLei !== initial[i]?.amountLei);
  const fix = fixFor(allocations, budget);

  const setAmount = (index: number, amountLei: number) =>
    setAllocations((list) => list.map((a, i) => (i === index ? { ...a, amountLei, source: "manual" } : a)));

  const send = () => {
    if (over > 0) {
      setWarning("Reduceți sumele până în buget, apoi trimiteți.");
      return;
    }
    setWarning(null);
    onSend(allocations, changed);
  };

  return (
    <div className="flex flex-col gap-6">
      <Panel className="flex flex-col gap-2">
        <p className="text-base text-muted-foreground">AI a împărțit bugetul după prețul și potrivirea fiecăruia. Mutați orice sumă.</p>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
          <span className="flex flex-col">
            <span className="text-sm text-muted-foreground">Cost total, cu comisionul de 10 %</span>
            <span className={`font-mono text-2xl font-bold tabular-nums ${over > 0 ? "text-warning-text" : ""}`}>{formatLei(cost)}</span>
          </span>
          <span className="flex flex-col">
            <span className="text-sm text-muted-foreground">Buget</span>
            <span className="font-mono text-2xl font-bold tabular-nums">{formatLei(budget)}</span>
          </span>
          {over > 0 ? <StateBadge tone="warning">Peste buget cu {formatLei(over)}</StateBadge> : <StateBadge tone="success">În buget</StateBadge>}
        </div>
        {fix && (
          <div className="mt-2 flex flex-wrap items-center gap-4 rounded-md bg-warning-soft p-4">
            <p className="flex-1 text-base text-warning-text">
              {!changed && data.overBudgetHint ? data.overBudgetHint : <FixText allocation={allocations[fix.index]} amount={fix.amount} cost={fix.cost} />}
            </p>
            <Button variant="secondary" onClick={() => setAmount(fix.index, fix.amount)}>
              Aplicați propunerea
            </Button>
          </div>
        )}
      </Panel>

      <ul className="grid gap-4 md:grid-cols-2">
        {allocations.map((a, index) => {
          const base = initial[index]?.amountLei ?? a.amountLei;
          return (
            <li key={a.creatorId} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-4">
                <PartyName id={a.creatorId} deliverable={a.deliverable} detail={DELIVERABLE_LABEL[a.deliverable]} />
                <StateBadge tone={a.source === "ai" ? "info" : "neutral"}>{a.source === "ai" ? "Propus de AI" : "Modificat"}</StateBadge>
              </div>
              <label className="flex flex-col gap-2">
                <span className="flex items-baseline justify-between">
                  <span className="text-sm text-muted-foreground">Suma pentru creator</span>
                  <span className="font-mono text-xl font-semibold tabular-nums">{formatLei(a.amountLei)}</span>
                </span>
                <input
                  type="range"
                  min={Math.round(base * 0.5)}
                  max={Math.round(base * 1.5)}
                  step={10}
                  value={a.amountLei}
                  onChange={(event) => setAmount(index, Number(event.target.value))}
                  aria-valuetext={formatLei(a.amountLei)}
                  className="h-11 w-full"
                />
                <span className="text-sm text-muted-foreground">+ comision {formatLei(commissionFor(a.amountLei, PLAN))}</span>
              </label>
            </li>
          );
        })}
      </ul>

      {(warning || error) && <ErrorState message={warning ?? error ?? ""} />}
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={send} busy={busy} busyLabel="Agenții încep negocierea…">
          Trimite tuturor
        </Button>
        <p className="text-sm text-muted-foreground">Agenții AI negociază în paralel, în limitele fiecăruia. Nu plătesc și nu acceptă nimic în locul dumneavoastră.</p>
      </div>
    </div>
  );
}

function FixText({ allocation, amount, cost }: { allocation: Allocation | undefined; amount: number; cost: number }) {
  const name = usePartyName(allocation?.creatorId ?? "", allocation?.deliverable ?? "reel-short-video");
  return <>Propunere: {formatLei(amount)} pentru {name} → {formatLei(cost)} în total, în buget.</>;
}
