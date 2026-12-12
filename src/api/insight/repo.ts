import type { DatabaseSync } from "node:sqlite";
import type { AgeRange } from "@contract/domain";
import { BusinessInsight } from "@contract/insight";
import { recordStoredRun } from "../ai-runs";
import { nowIso } from "../ids";

/** Stores an M3 report generated beforehand (demo: in the seed). Its personas get searchable rows. */
export function saveStoredInsight(db: DatabaseSync, insight: BusinessInsight): void {
  recordStoredRun(db, insight.aiRunId, "business-insight@seed", `business:${insight.businessId}`);
  const now = nowIso();
  db.prepare(
    `INSERT OR REPLACE INTO business_insights (business_id, online_presence_score, own_engagement_rate, report, ai_run_id,
       created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(insight.businessId, insight.onlinePresenceScore, insight.ownEngagementRate, JSON.stringify(insight), insight.aiRunId, insight.createdAt, now);
  const persona = db.prepare("INSERT INTO personas (business_id, position, name, age_range, city) VALUES (?, ?, ?, ?, ?)");
  insight.personas.forEach((p, i) => persona.run(insight.businessId, i + 1, p.name, p.ageRange, p.city));
}

/** M3: the stored report, served as is. */
export function getInsight(db: DatabaseSync, businessId: string): BusinessInsight | undefined {
  const row = db.prepare("SELECT report FROM business_insights WHERE business_id = ?").get(businessId);
  return row ? BusinessInsight.parse(JSON.parse(String(row.report))) : undefined;
}

export function personaAges(db: DatabaseSync, businessId: string): AgeRange[] {
  return db.prepare("SELECT age_range FROM personas WHERE business_id = ? ORDER BY position").all(businessId).map((r) => r.age_range as AgeRange);
}
