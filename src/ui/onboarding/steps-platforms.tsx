"use client";
/** "Unde ai cea mai mare comunitate?": followers per platform + the account name (handle), never opened or fetched. */
import { PLATFORMS, type Platform } from "@contract/domain";
import { parseHandle } from "@contract/profile";
import { FOLLOWER_BANDS } from "@contract/onboarding";
import type { PlatformAnswer } from "./flow";
import { FOLLOWER_LABELS, PLATFORM_LABELS } from "./labels";
import { Chip, Group, Row, Stepper } from "./parts";
import type { StepProps } from "./steps-shared";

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

