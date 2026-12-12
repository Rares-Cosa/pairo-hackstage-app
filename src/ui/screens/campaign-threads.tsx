"use client";
import { useEffect, useState } from "react";
import type { CampaignResponse } from "@contract/api";
import type { Thread } from "@contract/negotiation";
import type { Deliverable } from "@contract/domain";
import { campaignCost } from "@contract/offers";
import { formatLei, formatTime } from "../format";
import { Icon } from "../icons";
import { DELIVERABLE_LABEL } from "../labels";
import { Button } from "../components/button";
import { PartyName, usePartyName } from "../components/party-name";
import { ErrorState, StateBadge } from "../components/states";

/** Messages appear one by one, all lanes in parallel: lane i, message j shows at tick j·4 + i. */
function useReveal(total: number): number {
  const [tick, setTick] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? total : 0,
  );
  useEffect(() => {
    if (tick >= total) return;
    const timer = setTimeout(() => setTick((t) => t + 1), 450);
    return () => clearTimeout(timer);
  }, [tick, total]);
  return tick;
}

export function CampaignThreads({
  data,
  busy,
  error,
  onApprove,
  onReplace,
}: {
  data: CampaignResponse;
  busy: string | null;
  error: string | null;
  onApprove: () => void;
  onReplace: (declinedId: string) => void;
}) {
  const lastTick = Math.max(0, ...data.threads.map((t, i) => (t.messages.length - 1) * 4 + i)) + 1;
  const tick = useReveal(lastTick);
  const done = tick >= lastTick;
  const agreed = data.threads.filter((t) => t.status === "awaiting_approval");
  const agreedAllocations = agreed.map((t) => ({ amountLei: t.messages.at(-1)?.proposalLei ?? 0 }));
  const pending = (data.campaign.replacements ?? []).filter((r) => !r.approved);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data.threads.map((thread, lane) => (
          <ThreadLane key={thread.id} thread={thread} visible={(j) => tick >= j * 4 + lane} done={done} deliverable={data.campaign.allocations.find((a) => a.creatorId === thread.creatorId)?.deliverable} />
        ))}
      </div>

      {done &&
        pending.map((r) => (
          <ReplacementRow key={r.declinedId} declinedId={r.declinedId} suggestedId={r.suggestedId} amount={r.amountLei} busy={busy === r.declinedId} onApprove={() => onReplace(r.declinedId)} />
        ))}

      {error && <ErrorState message={error} />}
      {done && (
        <div className="appear flex flex-wrap items-center gap-6 rounded-lg border border-border bg-card p-6">
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-xl font-semibold">Aprobați ofertele?</p>
            <p className="text-base text-muted-foreground">
              {agreed.length} acorduri · {formatLei(campaignCost(agreedAllocations, "free"))} cu comisionul, din {formatLei(data.campaign.budgetLei)}. Fiecare primește oferta lui, cu plata blocată separat.
            </p>
          </div>
          <Button onClick={onApprove} busy={busy === "approve"} busyLabel="Se creează ofertele…" disabled={agreed.length === 0}>
            <Icon name="check" /> Aprobați toate
          </Button>
        </div>
      )}
    </div>
  );
}

function ThreadLane({ thread, visible, done, deliverable }: { thread: Thread; visible: (index: number) => boolean; done: boolean; deliverable?: Deliverable }) {
  const shown = thread.messages.filter((_, j) => visible(j));
  const last = thread.messages.at(-1);
  const kind = deliverable ?? "reel-short-video";
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <PartyName id={thread.creatorId} deliverable={kind} detail={DELIVERABLE_LABEL[kind]} />
      <ol className="flex flex-col gap-2" aria-live="polite">
        {shown.map((message) => (
          <li key={message.aiRunId} className={`appear flex flex-col gap-1 rounded-md p-3 ${message.fromRole === "business" ? "bg-muted" : "bg-primary/15"}`}>
            <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Icon name="bot" /> {message.fromRole === "business" ? "Agentul firmei" : "Agentul creatorului"}
              </span>
              {formatTime(message.at)}
            </span>
            <p className="text-sm whitespace-pre-line">{message.body}</p>
            {message.proposalLei !== undefined && <span className="font-mono text-base font-semibold tabular-nums">{formatLei(message.proposalLei)}</span>}
          </li>
        ))}
        {!done && shown.length < thread.messages.length && (
          <li className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon name="loader" className="animate-spin" /> scrie…
          </li>
        )}
      </ol>
      {done && (
        <div className="mt-auto">
          {thread.status === "stopped" || last?.intent === "decline" ? (
            <StateBadge tone="danger">A refuzat</StateBadge>
          ) : thread.status === "approved" ? (
            <StateBadge tone="success">Ofertă trimisă</StateBadge>
          ) : (
            <StateBadge tone="success">Acord la {formatLei(last?.proposalLei ?? 0)}</StateBadge>
          )}
        </div>
      )}
    </section>
  );
}

function ReplacementRow({ declinedId, suggestedId, amount, busy, onApprove }: { declinedId: string; suggestedId: string; amount: number; busy: boolean; onApprove: () => void }) {
  const declined = usePartyName(declinedId, "reel-short-video");
  const suggested = usePartyName(suggestedId, "reel-short-video");
  return (
    <div className="appear flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-6">
      <StateBadge tone="info">Înlocuitor propus</StateBadge>
      <p className="flex-1 text-base">
        {declined} a refuzat. Propunem pe <span className="font-semibold">{suggested}</span>, pentru aceeași sumă: {formatLei(amount)}.
      </p>
      <Button variant="secondary" onClick={onApprove} busy={busy} busyLabel="Negociază…">
        Aprobați înlocuitorul
      </Button>
    </div>
  );
}
