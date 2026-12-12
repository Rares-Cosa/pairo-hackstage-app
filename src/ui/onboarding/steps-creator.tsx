"use client";
/** Creator screens (Rafael, 12.12): city · platforms (+ handle) · interactions · niches · audience (optional) · deliverables · how you work (optional). */
import { useEffect, useId, useRef, useState } from "react";
import { AGE_RANGES, NICHES, PLATFORMS, type Deliverable, type Platform } from "@contract/domain";
import { COLLAB_TERMS, parseHandle } from "@contract/profile";
import { FOLLOWER_BANDS, engagementBand } from "@contract/onboarding";
import { QUICK_CITIES } from "./cities";
import { CREATOR_DELIVERABLES, mainFollowers, type PlatformAnswer } from "./flow";
import { AGE_LABELS, DELIVERABLE_LABELS, FOLLOWER_LABELS, GENDER_CHOICES, NICHE_LABELS, PLATFORM_LABELS, TERM_LABELS, lei } from "./labels";
import { Badge, Chip, CityPicker, Field, Group, Row, Stepper } from "./parts";
import { suggestPrice } from "./price";
import { engagementRate } from "./profile";
import { toggle, type StepProps, type StepScreens } from "./steps-shared";

/** A typical value inside the band (editable after); "150k+" starts at 200.000. */
function bandStart(id: string): number {
  const band = FOLLOWER_BANDS.find((b) => b.id === id);
  if (!band) return 0;
  if (band.max === null) return 200_000;
  return Math.round((band.min + band.max) / 2 / 1_000) * 1_000 || 2_000;
}

export function PlatformsBody({ a, set, tone, role }: StepProps) {
  const find = (p: string) => a.platforms.find((x) => x.platform === p);
  const choose = (platform: PlatformAnswer["platform"], band: string | null) => {
    const rest = a.platforms.filter((p) => p.platform !== platform);
    const handle = find(platform)?.handle ?? "";
    set({ platforms: band ? [...rest, { platform, band, followers: bandStart(band), handle }] : rest });
  };
  return (
    <div>
      {PLATFORMS.map((p) => {
        const current = find(p);
        return (
          <div key={p}>
            <Group label={PLATFORM_LABELS[p]}>
              {FOLLOWER_BANDS.map((b) => (
                <Chip key={b.id} tone={tone} selected={current?.band === b.id} onClick={() => choose(p, current?.band === b.id ? null : b.id)}>
                  {FOLLOWER_LABELS[b.id]}
                </Chip>
              ))}
            </Group>
            {current && (
              <div className="ob-enter mt-2">
                <Row label="Exact, dacă știi" htmlFor={`f-${p}`}>
                  <Stepper
                    id={`f-${p}`}
                    label={`Urmăritori pe ${PLATFORM_LABELS[p]}`}
                    value={current.followers}
                    step={current.followers < 15_000 ? 500 : 5_000}
                    onChange={(v) => set({ platforms: a.platforms.map((x) => (x.platform === p ? { ...x, followers: v ?? 0 } : x)) })}
                  />
                </Row>
                <HandleRow platform={p} value={current.handle} optional={role === "artist"} onChange={(handle) => set({ platforms: a.platforms.map((x) => (x.platform === p ? { ...x, handle } : x)) })} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** "@ana.pop" or a pasted profile link; shows the cleaned handle or why it is not one. Never opened or fetched. */
export function HandleRow({ platform, value, onChange, optional = false }: { platform: Platform; value: string; onChange: (v: string) => void; optional?: boolean }) {
  const id = `h-${platform}`;
  const handle = value.trim() ? parseHandle(platform, value) : null;
  const bad = value.trim() !== "" && handle === null;
  return (
    <Row label={`Numele pe ${PLATFORM_LABELS[platform]}${optional ? " (opțional)" : ""}`} htmlFor={id}>
      <span className="flex flex-col items-end gap-1">
        <input
          id={id}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="@nume sau link"
          aria-invalid={bad}
          aria-describedby={bad ? `${id}-err` : undefined}
          className="h-11 w-56 rounded-full border border-input bg-card px-4 text-base"
        />
        {bad && <span id={`${id}-err`} className="text-sm text-destructive-text">Doar numele, fără spații, sau linkul de pe {PLATFORM_LABELS[platform]}.</span>}
        {handle && handle !== value.trim() && <span className="text-sm text-muted-foreground">Salvăm: @{handle}</span>}
      </span>
    </Row>
  );
}

/** Animates the shown percentage to the real value (already in the DOM as text for readers). */
function useCountTo(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(target);
      from.current = target;
      return;
    }
    const start = performance.now();
    const begin = from.current;
    let frame = requestAnimationFrame(function tick(now) {
      const k = Math.min(1, (now - start) / 400);
      const v = begin + (target - begin) * (1 - (1 - k) ** 3);
      setShown(v);
      if (k < 1) frame = requestAnimationFrame(tick);
      else from.current = target;
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

function InteractionsBody({ a, set }: StepProps) {
  const followers = mainFollowers(a);
  const rate = engagementRate(a);
  const shown = useCountTo(rate * 100);
  const band = engagementBand(rate);
  const step = followers < 15_000 ? 10 : followers < 100_000 ? 50 : 250;
  return (
    <div className="mt-6">
      <Row label="Aprecieri + comentarii la o postare obișnuită" htmlFor="interactions">
        <Stepper id="interactions" label="Aprecieri și comentarii" value={a.interactions} step={step} onChange={(v) => set({ interactions: v })} />
      </Row>
      <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-6" aria-live="polite">
        <div className="flex flex-col gap-1">
          <span className="ob-label">Engagement calculat</span>
          <span className="font-mono text-2xl font-bold tabular-nums">
            {shown.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
          </span>
        </div>
        {(a.interactions ?? 0) > 0 && <Badge tone={rate >= 0.03 ? "coral" : "violet"}>{band.label}</Badge>}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Rata = aprecieri și comentarii ÷ {new Intl.NumberFormat("ro-RO").format(followers)} urmăritori. Se salvează rata; eticheta e doar pentru afișare.
      </p>
    </div>
  );
}

export function NichesBody({ a, set, tone, hint, role }: StepProps) {
  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
      {NICHES.map((n) => (
        <Chip
          key={n}
          tone={tone}
          selected={a.niches.includes(n)}
          onClick={() => {
            const { next, full } = toggle(a.niches, n, 3);
            if (full) return hint("Maximum 3. Scoate una ca să alegi alta.");
            set({ niches: next });
            hint(next.length ? `${next.length} din 3 alese` : "");
          }}
        >
          {NICHE_LABELS[n]}
        </Chip>
      ))}
      </div>
      {role === "creator" && <BioField value={a.bio} onChange={(bio) => set({ bio })} />}
    </>
  );
}

/** Same cap as the profile's bio (contract/domain.ts → CreatorProfile.bio). */
const BIO_MAX = 280;

/** "Ce faci exact?": optional, in the creator's own words; brands see it on the public profile. */
function BioField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <Field id={id} label="Ce faci exact? (opțional)">
      <textarea
        id={id}
        value={value}
        rows={3}
        maxLength={BIO_MAX}
        placeholder="ex. Recenzii de sneakers și ținute de stradă, în clipuri scurte"
        onChange={(e) => onChange(e.target.value)}
        className="ob-input w-full resize-none rounded-md border border-border bg-card p-4 text-base text-foreground placeholder:text-muted-foreground"
      />
      <span className="self-end font-mono text-xs tabular-nums text-muted-foreground">
        {value.length}/{BIO_MAX}
      </span>
    </Field>
  );
}

export function AgeGender({ a, set, tone }: StepProps) {
  return (
    <>
      <Group label="Vârsta majorității">
        {AGE_RANGES.map((r) => (
          <Chip key={r} tone={tone} selected={a.ageRange === r} onClick={() => set({ ageRange: a.ageRange === r ? null : r })}>
            {AGE_LABELS[r]} ani
          </Chip>
        ))}
      </Group>
      <Group label="Mai mult">
        {GENDER_CHOICES.map((g) => (
          <Chip key={g.id} tone={tone} selected={a.gender === g.id} onClick={() => set({ gender: a.gender === g.id ? null : g.id })}>
            {g.label}
          </Chip>
        ))}
      </Group>
    </>
  );
}

function AudienceBody(props: StepProps) {
  const { a, set, tone, hint } = props;
  useEffect(() => {
    if (a.topCities.length === 0 && a.city.trim()) set({ topCities: [a.city.trim()] });
    // prefill once, with the creator's own city (decision 5)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const cities = [...new Set([a.city.trim(), ...QUICK_CITIES].filter(Boolean))];
  return (
    <div>
      <AgeGender {...props} />
      <Group label="Orașele publicului tău (până la 3)">
        {cities.map((c) => (
          <Chip
            key={c}
            tone={tone}
            selected={a.topCities.includes(c)}
            onClick={() => {
              const { next, full } = toggle(a.topCities, c, 3);
              if (full) return hint("Maximum 3 orașe.");
              set({ topCities: next });
            }}
          >
            {c}
          </Chip>
        ))}
      </Group>
    </div>
  );
}

/** Choose what you deliver; each choice gets a price row (− / +) prefilled with the suggestion when there is one. */
export function PriceList({ a, set, tone, list, suggest }: StepProps & { list: Deliverable[]; suggest?: (d: Deliverable) => { low: number; high: number } }) {
  const chosen = list.filter((d) => a.prices[d] !== undefined);
  const pick = (d: Deliverable) => {
    const next = { ...a.prices };
    if (next[d] !== undefined) delete next[d];
    else next[d] = suggest ? suggest(d).low : 0;
    set({ prices: next });
  };
  return (
    <div>
      <div className="mt-6 flex flex-wrap gap-2">
        {list.map((d) => (
          <Chip key={d} tone={tone} selected={a.prices[d] !== undefined} onClick={() => pick(d)}>
            {DELIVERABLE_LABELS[d]}
          </Chip>
        ))}
      </div>
      <div className="mt-4">
        {chosen.map((d) => {
          const range = suggest?.(d);
          return (
            <div key={d} className="ob-enter">
              <Row
                htmlFor={`p-${d}`}
                label={
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {DELIVERABLE_LABELS[d]}
                    {range && <Badge>sugerat {lei(range.low)}</Badge>}
                  </span>
                }
              >
                <Stepper id={`p-${d}`} label={`Preț ${DELIVERABLE_LABELS[d]}`} unit="lei" value={a.prices[d] || null} step={50} onChange={(v) => set({ prices: { ...a.prices, [d]: v ?? 0 } })} />
              </Row>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const CREATOR_SCREENS: StepScreens = {
  city: {
    title: () => "Din ce oraș creezi?",
    line: () => "Briefurile locale caută creatori din același oraș.",
    Body: ({ a, set, tone }) => <CityPicker value={a.city} onChange={(city) => set({ city })} quick={QUICK_CITIES} tone={tone} />,
  },
  platforms: {
    title: ({ role }) => (role === "artist" ? "Ai și o comunitate online?" : "Unde ai cea mai mare comunitate?"),
    line: ({ role }) =>
      role === "artist" ? "Opțional. Brandurile văd cât de cunoscut ești." : "Alege câți urmăritori ai și scrie numele contului. Nu deschidem linkul.",
    Body: PlatformsBody,
  },
  interactions: {
    title: () => "Câte aprecieri și comentarii strânge o postare obișnuită?",
    line: () => "Calculăm noi engagement-ul. E cel mai important criteriu din potrivire.",
    Body: InteractionsBody,
  },
  niches: {
    title: ({ role }) => (role === "event" ? "Ce fel de public vine?" : "Despre ce creezi?"),
    line: () => "Până la 3.",
    Body: NichesBody,
  },
  audience: {
    title: () => "Cine te urmărește?",
    line: () => "Opțional. Te potrivim și cu brandurile din orașele publicului tău.",
    Body: AudienceBody,
  },
  deliverables: {
    title: () => "Ce poți livra și de la cât?",
    line: () => "Prețul vine precompletat din grila pieței. Îl poți ajusta.",
    Body: (p) => <PriceList {...p} list={CREATOR_DELIVERABLES} suggest={(d) => suggestPrice(mainFollowers(p.a), engagementRate(p.a), d)} />,
  },
  terms: {
    title: () => "Cum lucrezi?",
    line: () => "Opțional. Bifează ce accepți; agentul tău negociază după asta.",
    Body: ({ a, set, tone }) => (
      <div className="mt-6 flex flex-wrap gap-2">
        {COLLAB_TERMS.map((t) => (
          <Chip key={t} tone={tone} selected={a.collabTerms.includes(t)} onClick={() => set({ collabTerms: toggle(a.collabTerms, t).next })}>
            {TERM_LABELS[t]}
          </Chip>
        ))}
      </div>
    ),
  },
};
