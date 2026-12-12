"use client";
import type { ReactNode } from "react";
import { DELIVERABLES, NICHES, PLATFORMS, REACHES, type BriefDraft, type Deliverable, type Platform } from "@contract/domain";
import { Icon } from "../icons";
import { DELIVERABLE_LABEL, NICHE_LABEL, PLATFORM_LABEL, REACH_LABEL } from "../labels";

export type BriefFieldName = "niche" | "deliverables" | "platforms" | "budget" | "reach" | "location";

const chip = (on: boolean) =>
  `h-11 rounded-full border px-4 text-base transition-transform duration-150 active:scale-98 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`;

function toggle<T>(list: T[] | undefined, item: T, max: number): T[] {
  const current = list ?? [];
  if (current.includes(item)) return current.filter((value) => value !== item);
  return current.length >= max ? current : [...current, item];
}

function Field({ label, missing, children }: { label: string; missing: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-base font-semibold">{label}</span>
        {missing && (
          <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-3 py-1 text-sm font-medium text-warning-text">
            <Icon name="triangle-alert" /> Lipsește: alegeți
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

const digits = (text: string) => Number(text.replace(/\D/g, "")) || 0;

/** The extracted brief as editable chips; missing fields are marked and asked for. */
export function BriefFields({ draft, missing, onChange }: { draft: BriefDraft; missing: Set<BriefFieldName>; onChange: (next: BriefDraft) => void }) {
  const set = (patch: Partial<BriefDraft>) => onChange({ ...draft, ...patch });
  return (
    <div className="flex flex-col gap-6">
      <Field label="Ce vă trebuie (până la 4)" missing={missing.has("deliverables")}>
        {DELIVERABLES.map((d: Deliverable) => (
          <button key={d} type="button" aria-pressed={draft.deliverables?.includes(d) ?? false} className={chip(draft.deliverables?.includes(d) ?? false)} onClick={() => set({ deliverables: toggle(draft.deliverables, d, 4) })}>
            {DELIVERABLE_LABEL[d]}
          </button>
        ))}
      </Field>
      <Field label="Nișa" missing={missing.has("niche")}>
        <select value={draft.niche ?? ""} onChange={(e) => set({ niche: e.target.value as BriefDraft["niche"] })} className="h-11 rounded-full border border-input bg-card px-4 text-base">
          <option value="" disabled>
            Alegeți nișa
          </option>
          {NICHES.map((n) => (
            <option key={n} value={n}>
              {NICHE_LABEL[n]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Platforme" missing={missing.has("platforms")}>
        {PLATFORMS.map((p: Platform) => (
          <button key={p} type="button" aria-pressed={draft.platforms?.includes(p) ?? false} className={chip(draft.platforms?.includes(p) ?? false)} onClick={() => set({ platforms: toggle(draft.platforms, p, 4) })}>
            {PLATFORM_LABEL[p]}
          </button>
        ))}
      </Field>
      <Field label="Buget total (lei)" missing={missing.has("budget")}>
        <label className="flex items-center gap-2 text-base">
          de la
          <input inputMode="numeric" value={draft.budget?.min ?? ""} onChange={(e) => set({ budget: { min: digits(e.target.value), max: draft.budget?.max ?? 0 } })} className="h-11 w-28 rounded-md border border-input bg-card px-4 text-right font-mono text-base tabular-nums" />
        </label>
        <label className="flex items-center gap-2 text-base">
          până la
          <input inputMode="numeric" value={draft.budget?.max ?? ""} onChange={(e) => set({ budget: { min: draft.budget?.min ?? 0, max: digits(e.target.value) } })} className="h-11 w-28 rounded-md border border-input bg-card px-4 text-right font-mono text-base tabular-nums" />
        </label>
      </Field>
      <Field label="Acoperire" missing={missing.has("reach")}>
        {REACHES.map((r) => (
          <button key={r} type="button" aria-pressed={draft.reach === r} className={chip(draft.reach === r)} onClick={() => set({ reach: r })}>
            {REACH_LABEL[r]}
          </button>
        ))}
      </Field>
      {draft.reach === "local" && (
        <Field label="Orașul" missing={missing.has("location")}>
          <input value={draft.location?.city ?? ""} onChange={(e) => set({ location: { city: e.target.value, country: "RO" } })} placeholder="de exemplu Botoșani" className="h-11 w-64 rounded-md border border-input bg-card px-4 text-base" />
        </Field>
      )}
    </div>
  );
}

/** Which fields still block saving, from the current draft. */
export function missingFields(draft: BriefDraft): Set<BriefFieldName> {
  const missing = new Set<BriefFieldName>();
  if (!draft.niche) missing.add("niche");
  if (!draft.deliverables?.length) missing.add("deliverables");
  if (!draft.platforms?.length) missing.add("platforms");
  if (!draft.budget || draft.budget.max <= 0 || draft.budget.min > draft.budget.max) missing.add("budget");
  if (!draft.reach) missing.add("reach");
  if (draft.reach === "local" && !draft.location?.city.trim()) missing.add("location");
  return missing;
}
