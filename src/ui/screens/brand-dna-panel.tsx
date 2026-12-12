"use client";
import { useState } from "react";
import { TONE_AXES, type StyleProfile } from "@contract/style";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { formatPercent } from "../format";
import { DELIVERABLE_LABEL, TONE_AXIS_LABEL } from "../labels";
import { Button } from "../components/button";
import { ErrorState, Loading, Panel, StateBadge } from "../components/states";
import { useAsync } from "../use-async";

/** M6 brand DNA, compact: palette, the 6 tone axes, and "Analizează automat" (AI never overwrites manual fields). */
export function BrandDnaPanel({ businessId }: { businessId: string }) {
  const { state, reload, replace } = useAsync(`style-${businessId}`, () => api.brandStyle(businessId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = async () => {
    setBusy(true);
    setError(null);
    try {
      replace(await api.analyzeBrandStyle(businessId));
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">ADN-ul brandului</h2>
        <Button variant="secondary" onClick={analyze} busy={busy} busyLabel="Se analizează…">
          Analizează automat
        </Button>
      </div>
      {state.status === "loading" && <Loading label="Se încarcă stilul brandului…" />}
      {state.status === "error" && <ErrorState message={state.error} onRetry={reload} />}
      {error && <ErrorState message={error} />}
      {state.status === "ready" && <DnaBody style={state.data} />}
    </Panel>
  );
}

function SourceBadge({ style, field }: { style: StyleProfile; field: keyof StyleProfile["fieldSources"] }) {
  const source = style.fieldSources[field];
  if (source !== "ai") return null;
  const confidence = style.confidence[field];
  return <StateBadge tone="info">Sugerat de AI{confidence !== undefined ? `, ${formatPercent(confidence)} sigur` : ""}</StateBadge>;
}

function DnaBody({ style }: { style: StyleProfile }) {
  return (
    <div className="appear flex flex-col gap-6">
      {style.palette && (
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2" aria-label="Paleta brandului">
            {style.palette.map((hex) => (
              <span key={hex} title={hex} className="size-10 rounded-full border border-border" style={{ backgroundColor: hex }} />
            ))}
          </div>
          <SourceBadge style={style} field="palette" />
        </div>
      )}
      {style.description && <p className="max-w-prose text-base text-muted-foreground">{style.description}</p>}
      {style.tone && (
        <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
          {TONE_AXES.map((axis) => {
            const value = style.tone?.[axis];
            if (value === undefined) return null;
            const [left, right] = TONE_AXIS_LABEL[axis];
            return (
              <div key={axis} className="flex flex-col gap-2">
                <dt className="flex justify-between text-sm text-muted-foreground">
                  <span>{left}</span>
                  <span>{right}</span>
                </dt>
                <dd className="grid grid-cols-5 gap-1" aria-label={`${left} – ${right}: ${value} din 5`}>
                  {[1, 2, 3, 4, 5].map((step) => (
                    <span key={step} className={`h-2 rounded-full ${step === value ? "bg-primary" : "bg-muted"}`} />
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
      {style.messages && (
        <div className="flex flex-col gap-2 border-t border-border pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">Mesaje</h3>
            <SourceBadge style={style} field="messages" />
          </div>
          <p className="text-base">De spus: {[...style.messages.key, ...style.messages.mustSay].join("; ")}</p>
          <p className="text-base text-muted-foreground">De evitat: {style.messages.neverSay.join("; ")}</p>
        </div>
      )}
      {style.content && (
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold">Formate</h3>
          <span className="text-base">{style.content.formats.map((f) => DELIVERABLE_LABEL[f]).join(", ")}</span>
          <SourceBadge style={style} field="content" />
        </div>
      )}
    </div>
  );
}
