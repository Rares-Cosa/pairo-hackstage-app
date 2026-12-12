import type { DatabaseSync } from "node:sqlite";
import { CollabMetrics, METRIC_CHECKPOINTS } from "@contract/collabs";
import { nowIso } from "../ids";

/** Saves (or replaces) one checkpoint's numbers for a collaboration (M5). */
export function saveMetrics(db: DatabaseSync, offerId: string, m: CollabMetrics): void {
  const now = nowIso();
  db.prepare(
    `INSERT INTO collab_metrics (offer_id, checkpoint, views, reach, likes, comments, shares, saves, link_clicks,
       code_sales, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (offer_id, checkpoint) DO UPDATE SET views = excluded.views, reach = excluded.reach,
       likes = excluded.likes, comments = excluded.comments, shares = excluded.shares, saves = excluded.saves,
       link_clicks = excluded.link_clicks, code_sales = excluded.code_sales, updated_at = excluded.updated_at`,
  ).run(offerId, m.at, m.views, m.reach, m.likes, m.comments, m.shares, m.saves, m.linkClicks, m.codeSales, now, now);
}

/** All checkpoints of a collaboration, in 24h → 7d → 30d order. */
export function listMetrics(db: DatabaseSync, offerId: string): CollabMetrics[] {
  const rows = db.prepare("SELECT * FROM collab_metrics WHERE offer_id = ?").all(offerId);
  return rows
    .map((r) =>
      CollabMetrics.parse({
        at: r.checkpoint, views: r.views, reach: r.reach, likes: r.likes, comments: r.comments,
        shares: r.shares, saves: r.saves, linkClicks: r.link_clicks, codeSales: r.code_sales,
      }),
    )
    .sort((a, b) => METRIC_CHECKPOINTS.indexOf(a.at) - METRIC_CHECKPOINTS.indexOf(b.at));
}
