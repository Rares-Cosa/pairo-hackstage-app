"use client";
/** /cereri (accept or decline who applied) and /creatori (who brought what, relative to cost) — the business side. */
import { useState } from "react";
import type { Me } from "@contract/api";
import { Button } from "../components/button";
import { Avatar, EmptyState, Panel, StateBadge } from "../components/states";
import { formatLei, formatNumber, formatPercent } from "../format";
import { DELIVERABLE_LABELS, NICHE_LABELS } from "../onboarding/labels";
import { briefById, businessById, creatorRows, CREATOR_SORTS, sellerById, trackRecord, type CreatorRow, type CreatorSort } from "./logic";
import { CollabHistory, collabWord, FOOTNOTE, ResultsGrid, RoasBadge, Tabs } from "./parts";
import { requestsForBusiness, swipe, useSwipe, type SwipeRequest } from "./store";

const DEMO_BUSINESS = "bz-01";
const businessOf = (me: Me) => (me.profileId && businessById(me.profileId) ? me.profileId : DEMO_BUSINESS);

function RequestCard({ r, businessId }: { r: SwipeRequest; businessId: string }) {
  const seller = sellerById(r.creatorId);
  const { collabs, results } = trackRecord(r.creatorId);
  const brief = briefById(r.briefId);
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <Avatar name={seller.name} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-lg font-semibold">{seller.name}</h2>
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
      {r.status === "pending" ? (
        <div className="flex gap-2 border-t border-border pt-4">
          <Button variant="secondary" onClick={() => swipe.decide(r.id, businessId, "declined")} className="flex-1 sm:flex-none">Refuz</Button>
          <Button onClick={() => swipe.decide(r.id, businessId, "accepted")} className="flex-1 sm:flex-none">Accept</Button>
        </div>
      ) : (
        <span className="self-start">
          <StateBadge tone={r.status === "accepted" ? "success" : "neutral"}>{r.status === "accepted" ? "Acceptată" : "Refuzată"}</StateBadge>
        </span>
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

const SORT_LABEL: Record<CreatorSort, string> = { roas: "La 1 leu dat", revenue: "Bani aduși", sales: "Vânzări", costPerSale: "Cost / vânzare" };

function CreatorCard({ row, businessId, interest }: { row: CreatorRow; businessId: string; interest?: "yes" | "no" }) {
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={row.name} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-lg font-semibold">{row.name}</h2>
          <span className="text-sm text-muted-foreground">
            {row.city} · {row.niches.map((n) => NICHE_LABELS[n]).join(", ")} · {formatNumber(row.followers)} urmăritori
          </span>
        </div>
        <span className="flex flex-wrap gap-2">
          {row.bestValue && <StateBadge tone="info">Cel mai bun raport</StateBadge>}
          <RoasBadge roas={row.results.roas} />
        </span>
      </div>
      <ResultsGrid results={row.results} />
      <p className="text-sm text-muted-foreground">
        A costat <span className="font-mono tabular-nums text-foreground">{formatLei(row.results.costLei)}</span> în {collabWord(row.results.collabs)} · profit{" "}
        <span className="font-mono tabular-nums text-foreground">{formatLei(row.results.profitLei)}</span>
      </p>
      <CollabHistory collabs={row.collabs} />
      <div className="flex gap-2 border-t border-border pt-4">
        {interest ? (
          <StateBadge tone={interest === "yes" ? "success" : "neutral"}>{interest === "yes" ? "Interesat" : "Nu acum"}</StateBadge>
        ) : (
          <>
            <Button variant="secondary" onClick={() => swipe.interest(businessId, row.id, "no")} className="flex-1 sm:flex-none">Nu</Button>
            <Button onClick={() => swipe.interest(businessId, row.id, "yes")} className="flex-1 sm:flex-none">Interesat</Button>
          </>
        )}
      </div>
    </Panel>
  );
}

export function CreatorsScreen({ me }: { me: Me }) {
  const businessId = businessOf(me);
  const state = useSwipe();
  const [sort, setSort] = useState<CreatorSort>("roas");
  const [onlyNiche, setOnlyNiche] = useState(false);
  const niche = businessById(businessId)?.industry;
  const rows = creatorRows(sort, onlyNiche ? niche : undefined);
  const interest = state.interest[businessId] ?? {};
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Creatori și rezultate</h1>
        <Tabs tabs={CREATOR_SORTS.map((id) => ({ id, label: SORT_LABEL[id] }))} value={sort} onChange={setSort} />
        {niche && (
          <label className="flex items-center gap-2 text-base">
            <input type="checkbox" checked={onlyNiche} onChange={(e) => setOnlyNiche(e.target.checked)} className="size-5 accent-primary" />
            Doar {NICHE_LABELS[niche]}
          </label>
        )}
      </div>
      <div className="flex flex-col gap-4">
        {rows.length === 0 && <EmptyState title="Niciun creator cu rezultate în nișa asta." />}
        {rows.map((row) => <CreatorCard key={row.id} row={row} businessId={businessId} interest={interest[row.id]} />)}
      </div>
      <p className="text-sm text-muted-foreground">{FOOTNOTE}</p>
    </div>
  );
}
