/**
 * The KPI tiles of "Buget și rezultate", named as in the KPI dictionary (src/ui/profile/kpi-dictionary.ts).
 * Cost = what the creator was paid, commission excluded (as contract/collabs.ts → computeKpi); the commission sits in
 * the budget bar. The first tile is what the business said it measures (its `successMetric` → METRIC_FOCUS).
 */
import { computeKpi, type CollabMetrics } from "@contract/collabs";
import type { METRIC_FOCUS } from "@contract/profile";
import {
  formatLei,
  formatLeiPrecise,
  formatNumber,
  formatPercent,
} from "../format";
import { AD_COST_PER_SALE_LEI } from "./business-data";
import {
  ENGAGEMENT_BRANDS,
  ENGAGEMENT_CREATORS,
  KPI_DICTIONARY,
  META_RO_CPM_LEI,
  REELS_CPM,
} from "../profile/kpi-dictionary";
import type { Kpi } from "./types";

export type Focus = (typeof METRIC_FOCUS)[keyof typeof METRIC_FOCUS];
type TileId =
  "sales" | "roas" | "clicks" | "interactions" | "engagement" | "views";

const ORDER: Record<Focus, TileId[]> = {
  codeSales: ["sales", "roas", "engagement", "views"],
  linkClicks: ["clicks", "roas", "engagement", "views"],
  views: ["views", "engagement", "interactions", "sales"],
  engagements: ["interactions", "engagement", "views", "sales"],
};

export type TileInput = {
  costLei: number;
  m: CollabMetrics;
  followers: number;
  basketLei: number | null;
  focus: Focus;
  payer: string;
};

const decimal = (v: number) =>
  new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(v);
export const interactionsOf = (m: CollabMetrics) =>
  m.likes + m.comments + m.shares + m.saves;

function tile(id: TileId, t: TileInput): Kpi {
  const k = computeKpi(t.costLei, t.m, t.followers);
  const paid = {
    label: t.payer,
    value: formatLei(t.costLei),
    source: "measured" as const,
  };
  const interactions = interactionsOf(t.m);
  switch (id) {
    case "sales":
      return {
        id,
        label: "Vânzări cu codul",
        value: formatNumber(t.m.codeSales),
        detail:
          k.costPerSale != null
            ? `${KPI_DICTIONARY.costPerSale.label}: ${formatLeiPrecise(k.costPerSale)} · reclame ~${formatLei(AD_COST_PER_SALE_LEI)}`
            : "Încă nicio vânzare cu codul",
        provenance: {
          formula: KPI_DICTIONARY.costPerSale.formula,
          inputs: [
            paid,
            {
              label: "Vânzări cu codul, la 30 de zile",
              value: formatNumber(t.m.codeSales),
              source: "measured",
            },
            {
              label: "Reclame Meta (artă și colecții, global)",
              value: formatLei(AD_COST_PER_SALE_LEI),
              source: "estimated",
            },
          ],
          confidence: "high",
        },
      };
    case "roas": {
      const revenue = t.m.codeSales * (t.basketLei ?? 0);
      return {
        id,
        label: KPI_DICTIONARY.roas.label,
        value:
          t.basketLei && t.costLei > 0
            ? `${decimal(revenue / t.costLei)} lei`
            : "–",
        detail: t.basketLei
          ? `${formatLei(revenue)} aduși din ${formatLei(t.costLei)}`
          : "Firma nu a declarat coșul mediu",
        provenance: {
          formula: KPI_DICTIONARY.roas.formula,
          inputs: [
            {
              label: "Vânzări cu codul",
              value: formatNumber(t.m.codeSales),
              source: "measured",
            },
            {
              label: "Coșul mediu al firmei",
              value: t.basketLei ? formatLei(t.basketLei) : "–",
              source: "declared",
            },
            paid,
          ],
          confidence: "medium",
        },
      };
    }
    case "clicks": {
      const cpc = t.m.linkClicks > 0 ? t.costLei / t.m.linkClicks : null;
      return {
        id,
        label: "Clicuri pe link",
        value: formatNumber(t.m.linkClicks),
        detail:
          cpc != null
            ? `${KPI_DICTIONARY.costPerClick.label}: ${formatLeiPrecise(cpc)}`
            : "Încă niciun click",
        provenance: {
          formula: KPI_DICTIONARY.costPerClick.formula,
          inputs: [
            paid,
            {
              label: "Clicuri pe link, la 30 de zile",
              value: formatNumber(t.m.linkClicks),
              source: "measured",
            },
          ],
          confidence: "high",
        },
      };
    }
    case "interactions":
      return {
        id,
        label: "Interacțiuni",
        value: formatNumber(interactions),
        detail:
          k.cpe != null
            ? `${KPI_DICTIONARY.cpe.label}: ${formatLeiPrecise(k.cpe)}`
            : "–",
        provenance: {
          formula: KPI_DICTIONARY.cpe.formula,
          inputs: [
            paid,
            {
              label: "Aprecieri",
              value: formatNumber(t.m.likes),
              source: "measured",
            },
            {
              label: "Comentarii",
              value: formatNumber(t.m.comments),
              source: "measured",
            },
            {
              label: "Distribuiri",
              value: formatNumber(t.m.shares),
              source: "measured",
            },
            {
              label: "Salvări",
              value: formatNumber(t.m.saves),
              source: "measured",
            },
          ],
          confidence: "high",
        },
      };
    case "engagement":
      return {
        id,
        label: KPI_DICTIONARY.engagement.label,
        value:
          k.engagementPerFollower != null
            ? formatPercent(k.engagementPerFollower)
            : "–",
        detail: `Creatori ~${formatPercent(ENGAGEMENT_CREATORS)}, conturi de firmă ~${formatPercent(ENGAGEMENT_BRANDS)}`,
        provenance: {
          formula: KPI_DICTIONARY.engagement.formula,
          inputs: [
            {
              label: "Interacțiuni",
              value: formatNumber(interactions),
              source: "measured",
            },
            {
              label: "Urmăritori",
              value: formatNumber(t.followers),
              source: "declared",
            },
            {
              label: "Media RO (MOCAPP + HypeAuditor)",
              value: `${formatPercent(ENGAGEMENT_CREATORS)} / ${formatPercent(ENGAGEMENT_BRANDS)}`,
              source: "measured",
            },
          ],
          confidence: "medium",
        },
      };
    case "views":
      return {
        id,
        label: "Vizualizări",
        value: formatNumber(t.m.views),
        detail:
          k.cpm != null
            ? `${KPI_DICTIONARY.cpm.label}: ${formatLeiPrecise(k.cpm)} · reclame Meta RO ~${formatLei(META_RO_CPM_LEI)}`
            : "–",
        provenance: {
          formula: KPI_DICTIONARY.cpm.formula,
          inputs: [
            paid,
            {
              label: "Vizualizări la 30 de zile",
              value: formatNumber(t.m.views),
              source: "measured",
            },
            {
              label: "Reclame Meta, România (Lebesgue 2026)",
              value: formatLei(META_RO_CPM_LEI),
              source: "estimated",
            },
            {
              label: "Creatori Reels, SUA/UK (Modash)",
              value: `${REELS_CPM.low}–${REELS_CPM.high} lei`,
              source: "estimated",
            },
          ],
          confidence: "high",
        },
      };
  }
}

export const resultTiles = (t: TileInput): Kpi[] =>
  ORDER[t.focus].map((id) => tile(id, t));
