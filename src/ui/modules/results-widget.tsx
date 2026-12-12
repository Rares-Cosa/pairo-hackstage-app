"use client";
/** "Buget și rezultate": the money (spent / held / left) and what it brought, each figure with "De unde vine". */
import { Panel } from "../components/states";
import { formatLei, formatNumber } from "../format";
import { KpiTile, SectionTitle } from "./parts";
import type { Results } from "./results-data";

const formatDecimal = (n: number) => n.toLocaleString("ro-RO", { maximumFractionDigits: 1 });

function Bar({ budget }: { budget: Results["budget"] }) {
  const part = (n: number) => `${Math.min(100, (n / Math.max(1, budget.budgetLei)) * 100)}%`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label={`${formatLei(budget.spentLei)} cheltuiți, ${formatLei(budget.heldLei)} ținuți, ${formatLei(budget.leftLei)} rămași`}>
        <span className="h-full bg-primary" style={{ width: part(budget.spentLei) }} />
        <span className="h-full bg-highlight" style={{ width: part(budget.heldLei) }} />
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-primary" />Cheltuit <span className="font-mono tabular-nums text-foreground">{formatLei(budget.spentLei)}</span></li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-highlight" />Ținut până la livrare <span className="font-mono tabular-nums text-foreground">{formatLei(budget.heldLei)}</span></li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-muted-foreground" />Rămas <span className="font-mono tabular-nums text-foreground">{formatLei(budget.leftLei)}</span></li>
      </ul>
    </div>
  );
}

export function ResultsWidget({ results, role }: { results: Results; role: "business" | "creator" }) {
  const { budget, tiles, per100, estimated, basis } = results;
  return (
    <Panel className="flex flex-col gap-6">
      <SectionTitle featureId="m5">{role === "business" ? "Buget și rezultate" : "Câștiguri și rezultate"}</SectionTitle>
      <div className="flex flex-col gap-1">
        <span className="text-sm text-muted-foreground">{budget.label}</span>
        <span className="font-mono text-2xl font-semibold tabular-nums">
          {formatLei(budget.spentLei)}
          <span className="text-base font-normal text-muted-foreground"> {role === "business" ? "cheltuiți, cu comisionul" : "câștigați"}</span>
        </span>
      </div>
      {role === "business" && <Bar budget={budget} />}
      {per100 && (
        <p className="text-base">
          Fiecare {formatLei(100)} {role === "business" ? "dați creatorului" : "primiți"} au adus{" "}
          <span className="font-mono tabular-nums">{formatNumber(per100.views)}</span> vizualizări,{" "}
          <span className="font-mono tabular-nums">{formatNumber(per100.engagements)}</span> interacțiuni și{" "}
          <span className="font-mono tabular-nums">{formatDecimal(per100.sales)}</span> vânzări.
        </p>
      )}
      {basis && <p className="text-sm text-muted-foreground">{basis}</p>}
      {estimated && <p className="text-sm text-muted-foreground">Încă nicio colaborare încheiată: cifrele sunt estimate pentru un reel la prețul vostru.</p>}
      <div className={`grid gap-4 sm:grid-cols-2 ${tiles.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {tiles.map((k) => <KpiTile key={k.id} kpi={k} />)}
      </div>
    </Panel>
  );
}
