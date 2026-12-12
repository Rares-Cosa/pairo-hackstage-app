"use client";
import type { CollabKpi, CollabMetrics, CpmBenchmark } from "@contract/collabs";
import type { Offer } from "@contract/offers";
import { api } from "../api-client";
import { formatLei, formatLeiPrecise, formatNumber, formatPercent } from "../format";
import { DELIVERABLE_LABEL, PLATFORM_LABEL } from "../labels";
import { AppShell } from "../components/app-shell";
import { LineChart } from "../components/line-chart";
import { PartyName } from "../components/party-name";
import { EmptyState, ErrorState, Loading, Panel, StateBadge } from "../components/states";
import { useAsync } from "../use-async";
import { OfferTracking } from "./offer-money";

/** Market engagement per follower, RO 2026 (docs/MARKET.md, MOCAPP + HypeAuditor): compared ONLY with engagementPerFollower. */
const MARKET = { creators: 0.0171, brands: 0.0057 };
const CHECKPOINT_LABEL: Record<CollabMetrics["at"], string> = { "24h": "24 h", "7d": "7 zile", "30d": "30 zile" };

export function CollabScreen({ offerId }: { offerId: string }) {
  return <AppShell>{() => <CollabBody offerId={offerId} />}</AppShell>;
}

function CollabBody({ offerId }: { offerId: string }) {
  const { state, reload } = useAsync(`collab-${offerId}`, async () => {
    const [offer, collab] = await Promise.all([api.offer(offerId), api.collab(offerId)]);
    return { offer, collab };
  });
  if (state.status === "loading") return <Loading label="Se încarcă rezultatele…" />;
  if (state.status === "error") {
    return state.error.startsWith("Încă") ? <EmptyState title="Încă nu sunt cifre">{state.error}</EmptyState> : <ErrorState message={state.error} onRetry={reload} />;
  }
  const { offer, collab } = state.data;
  const latest = collab.metrics.at(-1);
  const chart = collab.dailyViews
    ? collab.dailyViews.map((value, i) => ({ label: `Ziua ${i + 1}`, value }))
    : collab.metrics.map((m) => ({ label: CHECKPOINT_LABEL[m.at], value: m.views }));
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PartyName id={offer.creatorId} deliverable={offer.deliverable} detail={`${DELIVERABLE_LABEL[offer.deliverable]} · ${formatLei(offer.amount)}`} />
        <StateBadge tone="success">Colaborare încheiată</StateBadge>
      </div>
      <KpiCard kpi={collab.kpi} sales={latest?.codeSales ?? 0} benchmarks={collab.benchmarks} offer={offer} />
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <LineChart points={chart} title={collab.dailyViews ? "Vizualizări pe zi, primele 7 zile" : "Vizualizări cumulate"} />
        </Panel>
        <div className="flex flex-col gap-6 lg:col-span-2">
          <OfferTracking offer={offer} />
          <Checkpoints metrics={collab.metrics} />
        </div>
      </div>
    </div>
  );
}

/** Order is binding: sales with the code → cost per sale → cost per interaction → engagement → CPM last. */
function KpiCard({ kpi, sales, benchmarks, offer }: { kpi: CollabKpi; sales: number; benchmarks: CpmBenchmark[]; offer: Offer }) {
  const benchmark = benchmarks[0];
  return (
    <Panel className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold">Ce a adus colaborarea</h2>
      <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Vânzări cu codul" value={formatNumber(sales)} note={offer.discountCode ?? undefined} />
        <Kpi label="Cost pe vânzare" value={kpi.costPerSale !== null ? formatLeiPrecise(kpi.costPerSale) : "–"} />
        <Kpi label="Cost pe interacțiune" value={kpi.cpe !== null ? formatLeiPrecise(kpi.cpe) : "–"} />
        <Kpi
          label="Engagement față de urmăritori"
          value={kpi.engagementPerFollower !== null ? formatPercent(kpi.engagementPerFollower) : "–"}
          note={`Media în România: creatori ${formatPercent(MARKET.creators)}, branduri ${formatPercent(MARKET.brands)}`}
        />
      </dl>
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <p className="text-base">
          Cost la 1.000 de vizualizări: <span className="font-mono font-semibold tabular-nums">{kpi.cpm !== null ? formatLeiPrecise(kpi.cpm) : "–"}</span>
          {benchmark && (
            <span className="text-muted-foreground">
              {" "}· reclamele pe {PLATFORM_LABEL[benchmark.platform]} în România: ~{formatLei(benchmark.cpmLei)} (
              <a href={benchmark.sourceUrl} target="_blank" rel="noreferrer" className="underline">sursa</a>)
            </span>
          )}
        </p>
        <p className="max-w-prose text-sm text-muted-foreground">
          Reclamele dau afișări. Colaborarea a adus vânzări cu cod, recomandarea unui om în care publicul are încredere și un clip pe care îl puteți folosi în reclame{offer.usageRights ? "" : " (cu acordul creatorului)"}.
        </p>
      </div>
    </Panel>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-mono text-2xl font-bold tabular-nums">{value}</dd>
      {note && <dd className="text-sm text-muted-foreground">{note}</dd>}
    </div>
  );
}

function Checkpoints({ metrics }: { metrics: CollabMetrics[] }) {
  const rows: [string, (m: CollabMetrics) => number][] = [
    ["Vizualizări", (m) => m.views],
    ["Reach", (m) => m.reach],
    ["Interacțiuni", (m) => m.likes + m.comments + m.shares + m.saves],
    ["Clicuri pe link", (m) => m.linkClicks],
    ["Vânzări cu codul", (m) => m.codeSales],
  ];
  return (
    <Panel>
      <table className="w-full text-base">
        <caption className="pb-4 text-left text-lg font-semibold">Cifrele, pe etape</caption>
        <thead>
          <tr className="border-b border-border text-sm text-muted-foreground">
            <th scope="col" className="py-2 text-left font-medium">Indicator</th>
            {metrics.map((m) => (
              <th key={m.at} scope="col" className="py-2 text-right font-medium">{CHECKPOINT_LABEL[m.at]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-border last:border-0">
              <th scope="row" className="py-2 text-left font-normal">{label}</th>
              {metrics.map((m) => (
                <td key={m.at} className="py-2 text-right font-mono tabular-nums">{formatNumber(value(m))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
