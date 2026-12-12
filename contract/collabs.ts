/**
 * M5 — KPIs per collaboration (after release) and CPM compared with paid ads.
 * The KPI math is here so `ui` and `api` show the same numbers.
 * CPM benchmarks carry their source; no benchmark without one (no invented claims).
 * Only the `main/` chat edits this file. Design: docs/MODULES.md → M5.
 */
import { z } from "zod";
import { Platform } from "./domain";

export const METRIC_CHECKPOINTS = ["24h", "7d", "30d"] as const;

const Count = z.number().int().nonnegative();

/** Entered by the creator after delivery (demo: fictional); later from platform stats with their consent. */
export const CollabMetrics = z.object({
  at: z.enum(METRIC_CHECKPOINTS),
  views: Count,
  reach: Count,
  likes: Count,
  comments: Count,
  shares: Count,
  saves: Count,
  linkClicks: Count,
  /** Sales made with the collaboration's discount code. */
  codeSales: Count,
});

/** Null when the divisor is 0 (nothing to divide by yet). */
export const CollabKpi = z.object({
  engagementRate: z.number().nonnegative().nullable(),
  cpm: z.number().nonnegative().nullable(),
  cpe: z.number().nonnegative().nullable(),
  costPerSale: z.number().nonnegative().nullable(),
});

/** Average paid-ads CPM in Romania, per platform. `sourceUrl` is required: shown next to the comparison. */
export const CpmBenchmark = z.object({
  platform: Platform,
  cpmLei: z.number().positive(),
  sourceUrl: z.url(),
  retrievedAt: z.iso.date(),
});

const ratio = (top: number, bottom: number) => (bottom > 0 ? Math.round((top / bottom) * 100) / 100 : null);

/** cost = what the business paid the creator, in lei (commission excluded). */
export function computeKpi(costLei: number, m: CollabMetrics): CollabKpi {
  const engagements = m.likes + m.comments + m.shares + m.saves;
  return {
    engagementRate: m.reach > 0 ? Math.round((engagements / m.reach) * 10000) / 10000 : null,
    cpm: ratio(costLei * 1000, m.views),
    cpe: ratio(costLei, engagements),
    costPerSale: ratio(costLei, m.codeSales),
  };
}

export type CollabMetrics = z.infer<typeof CollabMetrics>;
export type CollabKpi = z.infer<typeof CollabKpi>;
export type CpmBenchmark = z.infer<typeof CpmBenchmark>;
