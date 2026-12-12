"use client";
import type { BusinessInsight } from "@contract/insight";
import { api } from "../api-client";
import { formatPercent } from "../format";
import { Icon } from "../icons";
import { PLATFORM_LABEL } from "../labels";
import { ErrorState, Loading, Panel } from "../components/states";
import { useAsync } from "../use-async";

/** RO brands' average engagement (docs/MARKET.md, MOCAPP + HypeAuditor 2026). */
const RO_BRAND_ENGAGEMENT = 0.0057;

export function InsightPanel({ businessId }: { businessId: string }) {
  const { state, reload } = useAsync(`insight-${businessId}`, () => api.insight(businessId));
  return (
    <Panel className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold">Collably a analizat afacerea dumneavoastră</h2>
      {state.status === "loading" && <Loading label="Citim recenziile și prezența online…" />}
      {state.status === "error" && <ErrorState message={state.error} onRetry={reload} />}
      {state.status === "ready" && <InsightBody insight={state.data.insight} />}
    </Panel>
  );
}

function InsightBody({ insight }: { insight: BusinessInsight }) {
  return (
    <div className="appear flex flex-col gap-6">
      <p className="max-w-prose text-lg">{insight.summary}</p>
      <div className="grid gap-6 md:grid-cols-2">
        <Points title="Ce apreciază clienții" items={insight.strengths} icon="circle-check" tone="text-success-text" />
        <Points title="Ce vă ține pe loc" items={insight.weaknesses} icon="triangle-alert" tone="text-warning-text" />
      </div>
      <div className="flex flex-wrap gap-8 border-t border-border pt-6">
        <Figure value={`${insight.onlinePresenceScore} din 100`} label="Prezență online" />
        {insight.ownEngagementRate !== null && (
          <Figure value={formatPercent(insight.ownEngagementRate)} label={`Engagement propriu, față de ${formatPercent(RO_BRAND_ENGAGEMENT)} media brandurilor din România`} />
        )}
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">Clienții tipici</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {insight.personas.map((persona) => (
            <div key={persona.name} className="flex flex-col gap-2 rounded-md bg-muted p-4">
              <p className="text-base font-semibold">
                {persona.name}, {persona.ageRange.replace("-", "–")} ani, {persona.city}
              </p>
              <p className="text-sm text-muted-foreground">{persona.platforms.map((p) => PLATFORM_LABEL[p]).join(", ")}</p>
              <p className="text-base">Îl convinge: {persona.convincedBy.join("; ")}</p>
              <p className="text-base text-muted-foreground">Îl oprește: {persona.blockers.join("; ")}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Points({ title, items, icon, tone }: { title: string; items: string[]; icon: "circle-check" | "triangle-alert"; tone: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-lg font-semibold">{title}</h3>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-base">
            <span className={`pt-1 ${tone}`}>
              <Icon name={icon} />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex max-w-xs flex-col gap-1">
      <span className="font-mono text-2xl font-bold tabular-nums">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}
