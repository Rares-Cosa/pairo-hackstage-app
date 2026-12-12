"use client";
/**
 * Building blocks of the onboarding screens, after the approved Collably prototype (_landing-local/app.html):
 * press = quick squeeze + spring back, chips whose tick grows in, buttons text → dots → tick, steppers.
 * Tokens only (src/ui/styles); motion classes live in src/app/onboarding/onboarding.css.
 */
import { useId, useState, type ReactNode } from "react";
import { RO_CITIES, fold } from "./cities";

/** Collably mark: two overlapping circles (the logo keeps its own colours — the allowed exception). */
export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size * 1.5} height={size} viewBox="0 0 120 80" aria-hidden="true">
      <circle cx="40" cy="40" r="40" fill="#7C5CFF" />
      <circle cx="80" cy="40" r="40" fill="#FF6B4A" />
      <path d="M60 5.36 A40 40 0 0 1 60 74.64 A40 40 0 0 1 60 5.36 Z" fill="#F4F1EA" />
    </svg>
  );
}

export function Tick({ size = 16, draw = false }: { size?: number; draw?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={draw ? "ob-draw" : undefined}>
      <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Lucide "circle-alert" (ISC): states always carry an icon next to the text. */
export function AlertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

export type Tone = "violet" | "coral";

type ButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  variant?: Tone | "ghost";
  state?: "idle" | "loading" | "done";
  block?: boolean;
  disabled?: boolean;
  id?: string;
};

const BUTTON_VARIANT = {
  violet: "bg-primary text-primary-foreground",
  coral: "bg-highlight text-primary-foreground",
  ghost: "border border-input text-foreground hover:border-foreground",
} as const;

/** Pill button; `state` swaps the text for three dots, then a drawn tick (same width the whole time). */
export function Button({ children, onClick, variant = "violet", state = "idle", block, disabled, id }: ButtonProps) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      disabled={disabled || state !== "idle"}
      aria-busy={state === "loading"}
      className={`ob-press ob-btn relative inline-flex h-14 items-center justify-center gap-2 rounded-full px-8 text-base font-bold whitespace-nowrap ${
        BUTTON_VARIANT[variant]
      } ${block ? "w-full" : ""} ${disabled ? "opacity-40" : ""}`}
      data-state={state}
    >
      <span className="ob-btn-text inline-flex items-center gap-2">{children}</span>
      <span className="ob-btn-dots absolute inline-flex gap-1" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="ob-btn-tick absolute" aria-hidden="true">
        {state === "done" && <Tick size={22} draw />}
      </span>
    </button>
  );
}

type ChipProps = { selected: boolean; onClick: () => void; children: ReactNode; tone?: Tone };

/**
 * A pill answer. The tick grows in when chosen; the chip pops once, only when the person picks it: a chip already
 * chosen (going back, answers restored) shows up still, so a new screen never looks like it is shaking.
 */
export function Chip({ selected, onClick, children, tone = "violet" }: ChipProps) {
  const [picked, setPicked] = useState(false);
  const on = tone === "coral" ? "border-highlight bg-highlight text-primary-foreground" : "border-primary bg-primary text-primary-foreground";
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => {
        setPicked(!selected);
        onClick();
      }}
      className={`ob-press ob-chip inline-flex h-12 items-center gap-2 rounded-full border px-4 text-sm font-medium ${
        selected ? `${on}${picked ? " ob-pop" : ""}` : "border-border bg-card text-foreground hover:border-input"
      }`}
    >
      <span className="ob-chip-tick inline-flex overflow-hidden" data-on={selected}>
        <Tick />
      </span>
      {children}
    </button>
  );
}

/** Number with − / + (clicks only) that can also be typed, Romanian grouping ("12.500"). */
export function Stepper({ id, value, onChange, step, min = 0, max = 10_000_000, unit, label }: {
  id: string;
  value: number | null;
  onChange: (v: number | null) => void;
  step: number;
  min?: number;
  max?: number;
  unit?: string;
  label: string;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const shown = value === null ? "" : new Intl.NumberFormat("ro-RO").format(value);
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-card">
      <button type="button" className="ob-press size-11 rounded-full text-xl text-muted-foreground hover:text-foreground" aria-label={`${label}: mai puțin`} onClick={() => onChange(clamp((value ?? 0) - step))}>
        −
      </button>
      <input
        id={id}
        aria-label={label}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={shown}
        placeholder="0"
        onChange={(e) => {
          const v = parseWhole(e.target.value);
          onChange(v === null ? null : clamp(v));
        }}
        className="h-11 w-24 bg-transparent text-center font-mono text-base font-semibold tabular-nums placeholder:text-muted-foreground"
      />
      {unit && <span className="pr-1 text-sm text-muted-foreground">{unit}</span>}
      <button type="button" className="ob-press size-11 rounded-full text-xl text-muted-foreground hover:text-foreground" aria-label={`${label}: mai mult`} onClick={() => onChange(clamp((value ?? 0) + step))}>
        +
      </button>
    </span>
  );
}

/** A label + control on one line, separated by a fine line (prototype `.row`). */
export function Row({ label, children, htmlFor }: { label: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3 first:border-t-0">
      <label htmlFor={htmlFor} className="text-base">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="mt-6 flex flex-col gap-3">
      <legend className="ob-label">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export function Badge({ children, tone = "violet" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-full px-3 text-xs font-semibold ${tone === "coral" ? "ob-badge-coral" : "ob-badge-violet"}`}>
      {children}
    </span>
  );
}

const inputClass =
  "ob-input h-14 w-full rounded-md border border-border bg-card px-4 text-base text-foreground placeholder:text-muted-foreground";

export function TextInput(props: { id: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; autoComplete?: string; inputMode?: "email" | "text"; list?: string; maxLength?: number }) {
  const { onChange, ...rest } = props;
  return <input {...rest} className={inputClass} onChange={(e) => onChange(e.target.value)} />;
}

export function Field({ label, children, id }: { label: string; children: ReactNode; id: string }) {
  return (
    <div className="mt-6 flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Whole numbers typed the Romanian way ("12.500" or "12500"); no type="number" (it loses input silently). */
export function parseWhole(text: string): number | null {
  const digits = text.replace(/[.\s ]/g, "");
  if (!/^\d{1,9}$/.test(digits)) return null;
  return Number(digits);
}

/** City as chips (quick picks) + "alt oraș" typed with suggestions; diacritics optional while typing. */
export function CityPicker({ value, onChange, quick, tone }: { value: string; onChange: (v: string) => void; quick: readonly string[]; tone?: Tone }) {
  const listId = useId();
  const inputId = useId();
  const isQuick = quick.includes(value);
  return (
    <div className="flex flex-col">
      <div className="mt-6 flex flex-wrap gap-2">
        {quick.map((c) => (
          <Chip key={c} tone={tone} selected={value === c} onClick={() => onChange(value === c ? "" : c)}>
            {c}
          </Chip>
        ))}
      </div>
      <Field id={inputId} label="Alt oraș">
        <TextInput
          id={inputId}
          value={isQuick ? "" : value}
          list={listId}
          autoComplete="address-level2"
          placeholder="Scrie orașul"
          onChange={(v) => onChange(RO_CITIES.find((c) => fold(c) === fold(v)) ?? v)}
        />
        <datalist id={listId}>
          {RO_CITIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>
    </div>
  );
}
