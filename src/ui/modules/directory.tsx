"use client";
/** The full list under the dashboard: search, niche and city filters, 12 rows at a time. */
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Niche } from "@contract/domain";
import { EmptyState, Panel } from "../components/states";
import { Button } from "../components/button";
import { Icon } from "../icons";
import { NICHE_LABEL } from "../labels";
import { filterOptions, filterRows, type DirectoryFilter, type DirectoryRow } from "./directory-data";
import { Face } from "./home-widgets";
import { SectionTitle } from "./parts";
import { profileHrefFor } from "../profile/profile-data";

const PAGE = 12;
const FIELD = "h-11 rounded-full border border-input bg-card px-4 text-base";

export function Directory({ title, rows, noun, more }: { title: string; rows: DirectoryRow[]; noun: string; more?: { href: string; label: string } }) {
  const [filter, setFilter] = useState<DirectoryFilter>({ text: "", niche: "", city: "" });
  const [shown, setShown] = useState(PAGE);
  const options = useMemo(() => filterOptions(rows), [rows]);
  const visible = useMemo(() => filterRows(rows, filter), [rows, filter]);
  const set = (patch: Partial<DirectoryFilter>) => {
    setFilter((f) => ({ ...f, ...patch }));
    setShown(PAGE);
  };

  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <SectionTitle>{title}</SectionTitle>
        {more && <Link href={more.href} className="text-base font-medium text-primary underline-offset-4 hover:underline">{more.label}</Link>}
      </div>
      <div className="flex flex-col gap-2 md:flex-row">
        <label className="flex flex-1 flex-col gap-1">
          <span className="text-sm font-medium">Căutați</span>
          <input type="search" value={filter.text} onChange={(e) => set({ text: e.target.value })} placeholder="Nume, oraș sau nișă" className={FIELD} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Nișă</span>
          <select value={filter.niche} onChange={(e) => set({ niche: e.target.value as Niche | "" })} className={FIELD}>
            <option value="">Toate</option>
            {options.niches.map((n) => <option key={n} value={n}>{NICHE_LABEL[n]}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Oraș</span>
          <select value={filter.city} onChange={(e) => set({ city: e.target.value })} className={FIELD}>
            <option value="">Toate</option>
            {options.cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">{visible.length} {noun} din {rows.length}</p>
      {visible.length === 0 ? (
        <EmptyState title="Niciun rezultat">Schimbați căutarea sau filtrele.</EmptyState>
      ) : (
        <ul className="grid gap-x-8 md:grid-cols-2">
          {visible.slice(0, shown).map((r) => (
            <li key={r.id} className="flex items-start gap-4 border-b border-border py-4">
              <Face id={r.id} name={r.name} />
              <div className="flex min-w-0 flex-col gap-1">
                <Link href={profileHrefFor(r.id)} className="font-semibold underline-offset-4 hover:underline">{r.name}</Link>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Icon name="map-pin" /> {r.city} · {r.niches.map((n) => NICHE_LABEL[n]).join(", ")}
                </span>
                {r.facts.map((f) => <span key={f} className="text-sm">{f}</span>)}
              </div>
            </li>
          ))}
        </ul>
      )}
      {shown < visible.length && (
        <div>
          <Button variant="secondary" onClick={() => setShown((n) => n + PAGE)}>Arătați încă {Math.min(PAGE, visible.length - shown)}</Button>
        </div>
      )}
    </Panel>
  );
}
