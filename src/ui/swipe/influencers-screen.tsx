"use client";
/** /creatori — every creator as a photo card: three numbers, Refuz (gone) or Interesat (then a message). Details on tap. */
import Link from "next/link";
import { useState } from "react";
import type { Me } from "@contract/api";
import type { Niche } from "@contract/domain";
import { Button } from "../components/button";
import { Icon } from "../icons";
import { formatPercent } from "../format";
import { NICHE_LABELS, PLATFORM_LABELS } from "../onboarding/labels";
import { openChat } from "./chat";
import { businessById, creatorRows, resultFocus, type CreatorRow, type CreatorSort, type ResultFocus } from "./logic";
import { CollabHistory, collabWord, FOOTNOTE, ResultsGrid, Tabs } from "./parts";
import { AdVersus, EngagementVsAd, times } from "./ad-versus";
import { compareWithAd } from "./ad-compare";
import { Portrait } from "./portrait";
import { chatKey, swipe, useSwipe } from "./store";
import styles from "./influencers.module.css";

const DEMO_BUSINESS = "bz-01";
const SORTS: { id: CreatorSort; label: string }[] = [
  { id: "roas", label: "Rezultate" },
  { id: "revenue", label: "Bani aduși" },
  { id: "followers", label: "Urmăritori" },
];

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(".", ",").replace(",0", "")}k` : String(n));
const perLeu = (r: CreatorRow) => (r.results.roas === null ? "–" : r.results.roas.toFixed(1).replace(".", ","));

/** The card's third number: what this business measures. */
function FocusNumber({ row, focus, niche }: { row: CreatorRow; focus: ResultFocus; niche: Niche }) {
  if (focus === "views") return <Number3 label="vizualizări" value={row.results.collabs ? compact(row.results.views) : "–"} />;
  if (focus === "engagement") return <Number3 label="vs reclamă" value={times(compareWithAd(row, niche).engagementTimes)} />;
  return <Number3 label="lei la 1 leu" value={perLeu(row)} />;
}

function Number3({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-col">
      <span className="font-mono text-lg font-semibold tabular-nums">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </span>
  );
}

function Actions({ row, businessId, interested, onRefuse }: { row: CreatorRow; businessId: string; interested: boolean; onRefuse: () => void }) {
  if (interested) {
    return (
      <Button onClick={() => openChat(chatKey(businessId, row.id))} className="w-full">
        <Icon name="send" /> Mesaj
      </Button>
    );
  }
  return (
    <div className="flex gap-2">
      <button type="button" onClick={onRefuse} aria-label={`Refuz ${row.name}`} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground">
        <Icon name="x" size={20} />
      </button>
      <Button onClick={() => swipe.interest(businessId, row.id, "yes")} className="flex-1">Interesat</Button>
    </div>
  );
}

function Card({ row, businessId, focus, niche, interested, onOpen }: { row: CreatorRow; businessId: string; focus: ResultFocus; niche: Niche; interested: boolean; onOpen: () => void }) {
  const main = row.handles[0];
  const [leaving, setLeaving] = useState(false);
  const refuse = () => {
    setLeaving(true);
    window.setTimeout(() => swipe.interest(businessId, row.id, "no"), 250);
  };
  return (
    <article className={`${styles.card} ${leaving ? styles.leaving : ""} flex flex-col overflow-hidden rounded-lg border border-border bg-card`}>
      <button type="button" onClick={onOpen} aria-label={`Detalii ${row.name}`} className="block">
        <Portrait id={row.id} name={row.name} className={styles.photo} textClass="text-2xl" />
      </button>
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col">
          <span className="flex items-center gap-2">
            <Link href={`/creatori/${row.id}`} className="text-lg font-semibold underline-offset-4 hover:underline">{row.name}</Link>
            {row.bestValue && <span className="rounded-full bg-primary/15 px-2 text-xs font-medium text-primary-text">Top raport</span>}
          </span>
          <span className="text-sm text-muted-foreground">{row.city} · {NICHE_LABELS[row.niches[0]!]}</span>
          {main && <span className="truncate font-mono text-xs text-muted-foreground" title={PLATFORM_LABELS[main.platform]}>@{main.handle}</span>}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Number3 label="urmăritori" value={compact(row.followers)} />
          <Number3 label="engagement" value={formatPercent(row.engagementRate)} />
          <FocusNumber row={row} focus={focus} niche={niche} />
        </div>
        {focus !== "engagement" && <EngagementVsAd row={row} niche={niche} />}
        <Actions row={row} businessId={businessId} interested={interested} onRefuse={refuse} />
      </div>
    </article>
  );
}

function Sheet({ row, businessId, niche, interested, onClose }: { row: CreatorRow; businessId: string; niche: Niche; interested: boolean; onClose: () => void }) {
  return (
    <>
      <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      <section role="dialog" aria-label={row.name} className={styles.sheet}>
        <div className="flex flex-col gap-6 p-6">
          <div className="flex items-center gap-4">
            <Portrait id={row.id} name={row.name} className="size-16 rounded-full" textClass="text-lg" />
            <div className="flex flex-1 flex-col">
              <h2 className="text-xl font-semibold">{row.name}</h2>
              <span className="text-sm text-muted-foreground">{row.city} · {row.niches.map((n) => NICHE_LABELS[n]).join(", ")}</span>
            </div>
            <button type="button" onClick={onClose} aria-label="Închideți" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted">
              <Icon name="x" size={20} />
            </button>
          </div>
          {row.handles.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Conturi">
              {row.handles.map((h) => (
                <li key={h.platform} className="rounded-full border border-border px-3 py-1 text-sm">
                  <span className="text-muted-foreground">{PLATFORM_LABELS[h.platform]}</span> <span className="font-mono">@{h.handle}</span>
                </li>
              ))}
            </ul>
          )}
          <ResultsGrid results={row.results} />
          {row.results.collabs > 0 && <p className="text-sm text-muted-foreground">{collabWord(row.results.collabs)} · profit adus {row.results.profitLei.toLocaleString("ro-RO")} lei</p>}
          <AdVersus row={row} niche={niche} />
          <CollabHistory collabs={row.collabs} />
          <Actions row={row} businessId={businessId} interested={interested} onRefuse={() => { swipe.interest(businessId, row.id, "no"); onClose(); }} />
          <Link href={`/creatori/${row.id}`} className="self-center text-base font-medium text-primary-text underline-offset-4 hover:underline">Vezi profilul</Link>
        </div>
      </section>
    </>
  );
}

export function InfluencersScreen({ me }: { me: Me }) {
  const businessId = me.profileId && businessById(me.profileId) ? me.profileId : DEMO_BUSINESS;
  const state = useSwipe();
  const [sort, setSort] = useState<CreatorSort>("roas");
  const [openId, setOpenId] = useState<string | null>(null);
  const interest = state.interest[businessId] ?? {};
  const rows = creatorRows(sort, undefined, true).filter((r) => interest[r.id] !== "no");
  const refused = Object.values(interest).filter((v) => v === "no").length;
  const open = rows.find((r) => r.id === openId);
  const focus = resultFocus(businessId);
  const niche: Niche = businessById(businessId)?.industry ?? "local-life";
  return (
    <div className="flex flex-col gap-8 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold">Influenceri <span className="font-mono text-muted-foreground tabular-nums">{rows.length}</span></h1>
        <Tabs tabs={SORTS} value={sort} onChange={setSort} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {rows.map((row) => <Card key={row.id} row={row} businessId={businessId} focus={focus} niche={niche} interested={interest[row.id] === "yes"} onOpen={() => setOpenId(row.id)} />)}
      </div>
      {refused > 0 && <p className="text-sm text-muted-foreground">Ați refuzat {refused}. Reîncepeți demo-ul ca să-i vedeți din nou.</p>}
      <p className="text-sm text-muted-foreground">{FOOTNOTE}</p>
      {open && <Sheet row={open} businessId={businessId} niche={niche} interested={interest[open.id] === "yes"} onClose={() => setOpenId(null)} />}
    </div>
  );
}
