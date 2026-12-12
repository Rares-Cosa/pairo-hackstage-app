/** Shared pieces of the profile pages: a section, a fact list, a KPI card with its formula, the price and history tables. */
import Link from "next/link";
import type { ReactNode } from "react";
import { Panel } from "../components/states";
import { formatDate, formatLei, formatNumber } from "../format";
import { DELIVERABLE_LABEL, PLATFORM_LABEL } from "../labels";
import type { CollabResult } from "../swipe/logic";
import { KPI_DICTIONARY } from "./kpi-dictionary";
import { formatDecimal, type PriceRow, type ProfileKpi } from "./profile-data";

export function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </Panel>
  );
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-1">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="text-base">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The KPI's name, its value and, always visible, the formula with this profile's numbers and the market reference. */
export function KpiCard({ kpi }: { kpi: ProfileKpi }) {
  const def = KPI_DICTIONARY[kpi.id];
  return (
    <div className="flex flex-col gap-2 rounded-md border border-border p-4">
      <span className="text-sm text-muted-foreground">{def.label}</span>
      <span className="font-mono text-2xl font-semibold tabular-nums">
        {kpi.value ?? "–"}
      </span>
      {kpi.value ? (
        <span className="font-mono text-sm text-muted-foreground">
          = {kpi.working}
        </span>
      ) : (
        <span className="text-sm text-muted-foreground">
          Fără colaborări măsurate încă
        </span>
      )}
      {def.reference && (
        <span className="text-sm text-muted-foreground">
          Referință: {def.reference}
        </span>
      )}
    </div>
  );
}

export function KpiGrid({ kpis }: { kpis: ProfileKpi[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpis.map((k) => (
        <KpiCard key={k.id} kpi={k} />
      ))}
    </div>
  );
}

export type Column<T> = {
  label: string;
  cell: (row: T) => ReactNode;
  numeric?: boolean;
  strong?: boolean;
};

/** A table on desktop; on a phone each row becomes a small card (first column = its title), nothing scrolls sideways. */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
}) {
  const [first, ...rest] = columns;
  const align = (c: Column<T>) =>
    `${c.numeric ? "text-right font-mono tabular-nums" : "text-left"} ${c.strong ? "font-semibold" : ""}`;
  return (
    <>
      <table className="hidden w-full text-base md:table">
        <thead className="text-sm text-muted-foreground">
          <tr className="border-b border-border">
            {columns.map((c) => (
              <th
                key={c.label}
                className={`py-2 pr-4 font-medium last:pr-0 ${c.numeric ? "text-right" : "text-left"}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={rowKey(r)}
              className="border-b border-border last:border-0"
            >
              {columns.map((c) => (
                <td key={c.label} className={`py-3 pr-4 last:pr-0 ${align(c)}`}>
                  {c.cell(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="flex flex-col md:hidden">
        {rows.map((r) => (
          <li
            key={rowKey(r)}
            className="flex flex-col gap-2 border-b border-border py-3 last:border-0"
          >
            <span className="font-semibold">{first?.cell(r)}</span>
            <dl className="grid grid-cols-2 gap-2">
              {rest.map((c) => (
                <div key={c.label} className="flex flex-col">
                  <dt className="text-sm text-muted-foreground">{c.label}</dt>
                  <dd className={c.numeric ? "font-mono tabular-nums" : ""}>
                    {c.cell(r)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Price per deliverable: the creator gets their full price; the commission is paid by the business on top. */
export function PriceTable({
  rows,
  ratePct,
}: {
  rows: PriceRow[];
  ratePct: string;
}) {
  return (
    <DataTable
      rows={rows}
      rowKey={(r) => r.deliverable}
      columns={[
        { label: "Ce livrează", cell: (r) => r.label },
        {
          label: "Creatorul primește",
          cell: (r) => formatLei(r.priceLei),
          numeric: true,
        },
        {
          label: `Comision Collably (${ratePct})`,
          cell: (r) => `+${formatLei(r.commissionLei)}`,
          numeric: true,
        },
        {
          label: "Firma plătește",
          cell: (r) => formatLei(r.totalLei),
          numeric: true,
          strong: true,
        },
        {
          label: "Prețul pieței",
          cell: (r) =>
            r.market
              ? `${formatNumber(r.market.min)}–${formatLei(r.market.max)}`
              : "–",
          numeric: true,
        },
      ]}
    />
  );
}

/** Past collaborations: who, what, paid, views, sales, money back. `party` = the other side's name and link. */
export function CollabTable({
  collabs,
  party,
}: {
  collabs: CollabResult[];
  party: (c: CollabResult) => { name: string; href?: string };
}) {
  return (
    <DataTable
      rows={collabs}
      rowKey={(c) => c.id}
      columns={[
        {
          label: "Cu cine",
          cell: (c) => {
            const p = party(c);
            return p.href ? (
              <Link
                href={p.href}
                className="text-primary underline-offset-4 hover:underline"
              >
                {p.name}
              </Link>
            ) : (
              p.name
            );
          },
        },
        {
          label: "Ce",
          cell: (c) =>
            `${DELIVERABLE_LABEL[c.deliverable]} · ${PLATFORM_LABEL[c.platform]}`,
        },
        { label: "Data", cell: (c) => formatDate(c.date) },
        { label: "Plătit", cell: (c) => formatLei(c.costLei), numeric: true },
        {
          label: "Vizualizări",
          cell: (c) => formatNumber(c.views),
          numeric: true,
        },
        {
          label: "Vânzări",
          cell: (c) => formatNumber(c.codeSales),
          numeric: true,
        },
        {
          label: "Bani aduși",
          cell: (c) => formatLei(c.revenueLei),
          numeric: true,
        },
        {
          label: "La 1 leu",
          cell: (c) => (c.roas == null ? "–" : `${formatDecimal(c.roas)} lei`),
          numeric: true,
          strong: true,
        },
      ]}
    />
  );
}

/** A plain fact chip (rating, tier, goal): no icon, it is not a state. */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm">
      {children}
    </span>
  );
}
