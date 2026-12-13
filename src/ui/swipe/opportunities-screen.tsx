"use client";
/** /afaceri — a seller sees the businesses that fit, applies in one tap, and follows the answers. */
import Link from "next/link";
import { useState } from "react";
import type { Me } from "@contract/api";
import { Button } from "../components/button";
import { Avatar, EmptyState, Panel, StateBadge } from "../components/states";
import { formatDate, formatLei, formatNumber } from "../format";
import type { Goal } from "@contract/domain";
import { DELIVERABLE_LABELS, NICHE_LABELS, PLATFORM_LABELS } from "../onboarding/labels";
import { businessById, opportunitiesFor, sellerFor, type Opportunity, type SellerRole } from "./logic";
import { Chip, Tabs } from "./parts";
import { openChat } from "./chat";
import { chatKey, requestsForSeller, swipe, useSwipe, type SwipeRequest } from "./store";

/** The business's goals, said from the creator's side (onboarding labels are in the business's first person). */
const INTEREST: Record<Goal, string> = { awareness: "să fie cunoscută", sales: "vânzări", "product-launch": "lansare de produs", "event-promotion": "promovare eveniment", "content-production": "conținut pentru reclame" };

const STATUS: Record<SwipeRequest["status"], { tone: "info" | "success" | "neutral"; label: string }> = {
  pending: { tone: "info", label: "Trimisă" },
  accepted: { tone: "success", label: "Acceptată" },
  declined: { tone: "neutral", label: "Refuzată" },
};

function OpportunityCard({ o, onApply, onPass }: { o: Opportunity; onApply: () => void; onPass: () => void }) {
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <Avatar name={o.business.name} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-lg font-semibold"><Link href={`/afaceri/${o.business.id}`} className="underline-offset-4 hover:underline">{o.business.name}</Link></h2>
          <span className="text-sm text-muted-foreground">{o.business.location.city} · {NICHE_LABELS[o.business.industry]}</span>
        </div>
        <span className="flex flex-col items-end">
          <span className="font-mono text-lg font-semibold tabular-nums">{o.score}%</span>
          <span className="text-sm text-muted-foreground">potrivire</span>
        </span>
      </div>
      <p className="text-base">{o.brief.idea}</p>
      <div className="flex flex-wrap gap-2">
        {o.brief.deliverables.map((d) => <Chip key={d}>{DELIVERABLE_LABELS[d]}</Chip>)}
        {o.brief.platforms.map((p) => <Chip key={p} outline>{PLATFORM_LABELS[p]}</Chip>)}
      </div>
      <p className="text-sm text-muted-foreground">Îi interesează: {o.business.goals.map((g) => INTEREST[g]).join(", ")}</p>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
        <span className="text-sm text-muted-foreground">
          Buget <span className="font-mono tabular-nums text-foreground">{formatNumber(o.brief.budget.min)}–{formatLei(o.brief.budget.max)}</span> · Prețul dvs.{" "}
          <span className="font-mono tabular-nums text-foreground">{formatLei(o.priceLei)}</span>
        </span>
        <div className="flex w-full gap-2 sm:w-auto">
          <Button variant="secondary" onClick={onPass} className="flex-1 sm:flex-none">Treci</Button>
          <Button onClick={onApply} className="flex-1 sm:flex-none">Aplică</Button>
        </div>
      </div>
    </Panel>
  );
}

function RequestRow({ r }: { r: SwipeRequest }) {
  const business = businessById(r.businessId);
  const s = STATUS[r.status];
  return (
    <li className="flex flex-wrap items-center gap-4 border-b border-border pb-4 last:border-0 last:pb-0">
      <Avatar name={business?.name ?? "?"} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-base font-semibold">{business ? <Link href={`/afaceri/${business.id}`} className="underline-offset-4 hover:underline">{business.name}</Link> : null}</span>
        <span className="text-sm text-muted-foreground">
          {DELIVERABLE_LABELS[r.deliverable]} · <span className="font-mono tabular-nums">{formatLei(r.priceLei)}</span> · {formatDate(r.createdAt)}
        </span>
      </span>
      <StateBadge tone={s.tone}>{s.label}</StateBadge>
      {r.status !== "declined" && <Button variant="secondary" onClick={() => openChat(chatKey(r.businessId, r.creatorId))}>Mesaj</Button>}
    </li>
  );
}

export function OpportunitiesScreen({ me }: { me: Me }) {
  const role = me.role as SellerRole;
  const seller = sellerFor(role, me.profileId);
  const state = useSwipe();
  const [tab, setTab] = useState<"open" | "mine">("open");
  const [sent, setSent] = useState<string | null>(null);
  const mine = requestsForSeller(state, seller.id);
  const applied = new Set(mine.map((r) => r.briefId));
  const passed = new Set(state.passed[seller.id] ?? []);
  const all = opportunitiesFor(seller).filter((o) => !applied.has(o.brief.id));
  const open = all.filter((o) => !passed.has(o.brief.id));
  const apply = (o: Opportunity) => {
    swipe.apply(seller.id, o.brief.id, o.deliverable, o.priceLei);
    setSent(o.business.name);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Afaceri pentru dumneavoastră</h1>
        <Tabs tabs={[{ id: "open", label: "Potrivite", count: open.length }, { id: "mine", label: "Cererile mele", count: mine.length }]} value={tab} onChange={setTab} />
        <div aria-live="polite">{sent && tab === "open" && <StateBadge tone="success">Cerere trimisă către {sent}</StateBadge>}</div>
      </div>
      {tab === "open" ? (
        <div className="flex flex-col gap-4">
          {open.length === 0 && <EmptyState title="Ați văzut tot ce se potrivește acum." />}
          {open.map((o) => <OpportunityCard key={o.brief.id} o={o} onApply={() => apply(o)} onPass={() => swipe.pass(seller.id, o.brief.id)} />)}
          {passed.size > 0 && all.length > open.length && (
            <Button variant="ghost" onClick={() => swipe.unpassAll(seller.id)} className="self-start">Arătați din nou ce am trecut ({all.length - open.length})</Button>
          )}
        </div>
      ) : (
        <Panel>
          {mine.length === 0 ? <p className="text-base text-muted-foreground">Încă nicio cerere.</p> : <ul className="flex flex-col gap-4">{mine.map((r) => <RequestRow key={r.id} r={r} />)}</ul>}
        </Panel>
      )}
      {seller.isDemo && <p className="text-sm text-muted-foreground">Profil demo: {seller.name}. Date fictive.</p>}
    </div>
  );
}
