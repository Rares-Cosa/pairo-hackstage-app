"use client";
import { api } from "../api-client";
import { formatLei, formatNumber } from "../format";
import { CAMPAIGN_TYPE_LABEL, DELIVERABLE_LABEL, PLATFORM_LABEL } from "../labels";
import { ErrorState, Loading } from "../components/states";
import { useAsync } from "../use-async";

/** M1: 3 campaign ideas for this business × this party. The KPI row only shows when the formula has numbers. */
export function CampaignIdeas({ briefId, creatorId }: { briefId: string; creatorId: string }) {
  const { state, reload } = useAsync(`ideas-${briefId}-${creatorId}`, () => api.campaignIdeas(briefId, creatorId));
  if (state.status === "loading") return <Loading label="Gândim 3 campanii pentru acest profil…" />;
  if (state.status === "error") return <ErrorState message={state.error} onRetry={reload} />;
  return (
    <ol className="appear flex flex-col divide-y divide-border">
      {state.data.ideas.map((idea, index) => (
        <li key={idea.type} className="flex flex-col gap-2 py-4 md:flex-row md:items-start md:gap-6">
          <span className="font-mono text-lg text-muted-foreground">{index + 1}</span>
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-base font-semibold">{CAMPAIGN_TYPE_LABEL[idea.type]}</p>
            <p className="text-base">{idea.concept}</p>
            <p className="text-sm text-muted-foreground">
              {DELIVERABLE_LABEL[idea.format]} pe {PLATFORM_LABEL[idea.platform]}. {idea.why}
            </p>
            {idea.estimatedViews !== null && (
              <p className="text-sm text-muted-foreground">
                Estimat: <span className="font-mono tabular-nums text-foreground">~{formatNumber(idea.estimatedViews)}</span> vizualizări
                {idea.estimatedEngagements !== null && (
                  <>
                    , <span className="font-mono tabular-nums text-foreground">~{formatNumber(idea.estimatedEngagements)}</span> interacțiuni
                  </>
                )}
              </p>
            )}
          </div>
          <span className="font-mono text-lg font-semibold tabular-nums">{formatLei(idea.priceLei)}</span>
        </li>
      ))}
    </ol>
  );
}
