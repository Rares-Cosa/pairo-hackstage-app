"use client";
/** M5 "Ce primiți pentru 1.000 lei": both columns, honestly; only figures sourced in docs/MARKET.md. */
import { useState } from "react";
import { computeKpi } from "@contract/collabs";
import { Panel } from "../components/states";
import { formatLei, formatLeiPrecise, formatNumber, formatPercent } from "../format";
import { CREATORS, FINISHED_METRICS, FINISHED_OFFER } from "../mock";
import { parseWhole } from "../onboarding/parts";
import { DemoNote, SectionTitle } from "./parts";

const SOURCES = {
  metaCpm: { lei: 27, label: "Meta, România (Lebesgue 2026)", url: "https://lebesgue.io/facebook-ads/facebook-cpm-by-country" },
  reelsCpm: { low: 74, high: 222, label: "Creatori, Instagram Reels, SUA/UK (Modash)", url: "https://www.modash.io/blog/influencer-marketing-cpm" },
  engagement: { creators: 0.0171, brands: 0.0057, label: "MOCAPP + HypeAuditor 2026", url: "https://www.revistabiz.ro/piata-de-influencer-marketing-din-romania-atinge-un-nou-maxim-istoric-121-de-mil-de-euro/" },
};

const views = (lei: number, cpm: number) => Math.round((lei / cpm) * 1000);

function Source({ label, url }: { label: string; url: string }) {
  return <a href={url} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground underline underline-offset-4">Sursa: {label}</a>;
}

export function Calculator() {
  const [text, setText] = useState("1000");
  const lei = parseWhole(text) ?? 0;
  const last = FINISHED_METRICS[FINISHED_METRICS.length - 1];
  const followers = Math.max(0, ...(CREATORS.find((c) => c.id === FINISHED_OFFER.creatorId)?.platforms.map((p) => p.followers) ?? [0]));
  const demo = last ? computeKpi(FINISHED_OFFER.amount, last, followers) : null;
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Ce primiți pentru {formatLei(lei)}</h1>
        <label className="flex items-center gap-3 text-base">
          Suma
          <input inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)} className="h-11 w-36 rounded-full border border-input bg-background px-4 font-mono tabular-nums" />
          lei
        </label>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Panel className="flex flex-col gap-3">
          <SectionTitle>Reclamă plătită</SectionTitle>
          <span className="font-mono text-3xl font-semibold tabular-nums">~{formatNumber(views(lei, SOURCES.metaCpm.lei))}</span>
          <span className="text-base text-muted-foreground">afișări, la ~{formatLei(SOURCES.metaCpm.lei)} pe 1.000</span>
          <Source label={SOURCES.metaCpm.label} url={SOURCES.metaCpm.url} />
          <p className="text-base">Primiți afișări. Când bugetul se termină, nu rămâne nimic.</p>
        </Panel>
        <Panel className="flex flex-col gap-3">
          <SectionTitle featureId="m5">Creator</SectionTitle>
          <span className="font-mono text-3xl font-semibold tabular-nums">{formatNumber(views(lei, SOURCES.reelsCpm.high))}–{formatNumber(views(lei, SOURCES.reelsCpm.low))}</span>
          <span className="text-base text-muted-foreground">vizualizări, la {formatLei(SOURCES.reelsCpm.low)}–{formatLei(SOURCES.reelsCpm.high)} pe 1.000</span>
          <Source label={SOURCES.reelsCpm.label} url={SOURCES.reelsCpm.url} />
          <ul className="flex list-disc flex-col gap-1 pl-6 text-base">
            <li>Clipul rămâne al vostru (cu drepturi de folosire) și îl puteți promova apoi cu reclamă.</li>
            <li>Recomandarea unui om în care publicul are încredere: engagement {formatPercent(SOURCES.engagement.creators)} la creatori, față de {formatPercent(SOURCES.engagement.brands)} la branduri.</li>
            <li>Publicul local, din orașul vostru.</li>
          </ul>
          <Source label={SOURCES.engagement.label} url={SOURCES.engagement.url} />
        </Panel>
      </div>
      <Panel className="flex flex-col gap-2">
        <SectionTitle>Spus cinstit</SectionTitle>
        <p className="text-base">La preț pe 1.000 de afișări, un creator costă mai mult decât o reclamă. De aceea Collably arată, pentru fiecare colaborare, întâi costul pe vânzare.</p>
        {demo && (
          <p className="text-base text-muted-foreground">
            În colaborarea demo: {formatLeiPrecise(demo.costPerSale ?? 0)} pe vânzare, {formatLeiPrecise(demo.cpm ?? 0)} pe 1.000 de vizualizări.
          </p>
        )}
        <p className="text-sm text-muted-foreground">Cifrele pentru creatori sunt din SUA/UK; pentru micro-creatorii din România nu avem încă o sursă.</p>
      </Panel>
      <DemoNote />
    </div>
  );
}
