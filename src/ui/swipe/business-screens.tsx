"use client";
/** /cereri (accept or decline who applied) and /creatori (who brought what, relative to cost) — the business side. */
import Link from "next/link";
import { useState } from "react";
import type { Me } from "@contract/api";
import { Button } from "../components/button";
import { EmptyState, Panel, StateBadge } from "../components/states";
import { formatLei, formatNumber, formatPercent } from "../format";
import { DELIVERABLE_LABELS, NICHE_LABELS } from "../onboarding/labels";
import { briefById, businessById, creatorRowById, sellerById, trackRecord } from "./logic";
import { AdVersus } from "./ad-versus";
import { openChat } from "./chat";
import { Portrait } from "./portrait";
import { CollabHistory, FOOTNOTE, ResultsGrid, Tabs } from "./parts";
import { chatKey, requestsForBusiness, swipe, useSwipe, type SwipeRequest } from "./store";

const DEMO_BUSINESS = "bz-01";
const businessOf = (me: Me) => (me.profileId && businessById(me.profileId) ? me.profileId : DEMO_BUSINESS);

function RequestCard({ r, businessId }: { r: SwipeRequest; businessId: string }) {
  const seller = sellerById(r.creatorId);
  const { collabs, results } = trackRecord(r.creatorId);
  const brief = briefById(r.briefId);
  const creatorRow = seller.role === "creator" ? creatorRowById(r.creatorId) : undefined;
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <Portrait id={seller.id} name={seller.name} className="size-12 shrink-0 rounded-full" textClass="text-base" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-lg font-semibold">{seller.role === "creator" ? <Link href={`/creatori/${seller.id}`} className="underline-offset-4 hover:underline">{seller.name}</Link> : seller.name}</h2>
          <span className="text-sm text-muted-foreground">{seller.city} · {seller.niches.slice(0, 2).map((n) => NICHE_LABELS[n]).join(", ")}</span>
          {seller.followers > 0 && (
            <span className="text-sm text-muted-foreground">
              {formatNumber(seller.followers)} urmăritori{seller.engagementRate !== null && <> · {formatPercent(seller.engagementRate)} engagement</>}
            </span>
          )}
        </div>
        <span className="flex flex-col items-end">
          <span className="font-mono text-lg font-semibold tabular-nums">{formatLei(r.priceLei)}</span>
          <span className="text-sm text-muted-foreground">{DELIVERABLE_LABELS[r.deliverable]}</span>
        </span>
      </div>
      {brief && <p className="truncate text-sm text-muted-foreground">Pentru: {brief.idea}</p>}
      <ResultsGrid results={results} />
      <CollabHistory collabs={collabs} />
      {creatorRow && <AdVersus row={creatorRow} niche={businessById(businessId)?.industry ?? "local-life"} />}
      {r.status === "pending" ? (
        <div className="flex gap-2 border-t border-border pt-4">
          <Button variant="secondary" onClick={() => swipe.decide(r.id, businessId, "declined")} className="flex-1 sm:flex-none">Refuz</Button>
          <Button onClick={() => swipe.decide(r.id, businessId, "accepted")} className="flex-1 sm:flex-none">Accept</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <StateBadge tone={r.status === "accepted" ? "success" : "neutral"}>{r.status === "accepted" ? "Acceptată" : "Refuzată"}</StateBadge>
          {r.status === "accepted" && <Button variant="secondary" onClick={() => openChat(chatKey(businessId, r.creatorId))}>Mesaj</Button>}
        </div>
      )}
    </Panel>
  );
}

export function RequestsScreen({ me }: { me: Me }) {
  const businessId = businessOf(me);
  const state = useSwipe();
  const [tab, setTab] = useState<SwipeRequest["status"]>("pending");
  const all = requestsForBusiness(state, businessId);
  const count = (s: SwipeRequest["status"]) => all.filter((r) => r.status === s).length;
  const shown = all.filter((r) => r.status === tab);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Cereri</h1>
        <Tabs
          tabs={[{ id: "pending", label: "Noi", count: count("pending") }, { id: "accepted", label: "Acceptate", count: count("accepted") }, { id: "declined", label: "Refuzate", count: count("declined") }]}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div className="flex flex-col gap-4">
        {shown.length === 0 && <EmptyState title={tab === "pending" ? "Nicio cerere nouă." : "Nimic aici încă."} />}
        {shown.map((r) => <RequestCard key={r.id} r={r} businessId={businessId} />)}
      </div>
      <p className="text-sm text-muted-foreground">{FOOTNOTE}</p>
    </div>
  );
}
