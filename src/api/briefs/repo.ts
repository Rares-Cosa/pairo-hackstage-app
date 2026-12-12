import type { DatabaseSync } from "node:sqlite";
import { Brief } from "@contract/domain";
import { transaction } from "../db";
import { AppError } from "../errors";
import { newId, nowIso } from "../ids";

type Row = Record<string, unknown>;

/** Saves a validated brief. The seed passes its fixed id and time; the app gets new ones. */
export function insertBrief(db: DatabaseSync, brief: Omit<Brief, "id" | "createdAt"> & Partial<Brief>): Brief {
  const saved = Brief.parse({ ...brief, id: brief.id ?? newId(), createdAt: brief.createdAt ?? nowIso() });
  const duplicate = db.prepare("SELECT 1 FROM briefs WHERE business_id = ? AND idea = ?").get(saved.businessId, saved.idea);
  if (duplicate) throw new AppError(409, "duplicate_brief", "Aveți deja un brief cu exact același text.");
  return transaction(db, () => writeBrief(db, saved));
}

function writeBrief(db: DatabaseSync, saved: Brief): Brief {
  db.prepare(
    `INSERT INTO briefs (id, business_id, idea, niche, budget_min, budget_max, reach, city, country, is_public,
       created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    saved.id, saved.businessId, saved.idea, saved.niche, saved.budget.min, saved.budget.max, saved.reach,
    saved.location?.city ?? null, saved.location?.country ?? null, saved.isPublic ? 1 : 0, saved.createdAt,
    saved.createdAt,
  );
  const deliverable = db.prepare("INSERT INTO brief_deliverables (brief_id, deliverable, position) VALUES (?, ?, ?)");
  saved.deliverables.forEach((d, i) => deliverable.run(saved.id, d, i + 1));
  const seeking = db.prepare("INSERT INTO brief_seeking (brief_id, role) VALUES (?, ?)");
  for (const role of saved.seeking) seeking.run(saved.id, role);
  const platform = db.prepare("INSERT INTO brief_platforms (brief_id, platform) VALUES (?, ?)");
  for (const p of saved.platforms) platform.run(saved.id, p);
  return saved;
}

function toBrief(db: DatabaseSync, row: Row): Brief {
  const id = String(row.id);
  const list = (sql: string, column: string) => db.prepare(sql).all(id).map((r) => r[column]);
  return Brief.parse({
    id,
    businessId: row.business_id,
    idea: row.idea,
    niche: row.niche,
    deliverables: list("SELECT deliverable FROM brief_deliverables WHERE brief_id = ? ORDER BY position", "deliverable"),
    seeking: list("SELECT role FROM brief_seeking WHERE brief_id = ?", "role"),
    platforms: list("SELECT platform FROM brief_platforms WHERE brief_id = ?", "platform"),
    budget: { min: row.budget_min, max: row.budget_max },
    reach: row.reach,
    location: row.city ? { city: row.city, country: row.country ?? "RO" } : undefined,
    isPublic: row.is_public === 1,
    createdAt: row.created_at,
  });
}

export function getBrief(db: DatabaseSync, id: string): Brief | undefined {
  const row = db.prepare("SELECT * FROM briefs WHERE id = ?").get(id) as Row | undefined;
  return row ? toBrief(db, row) : undefined;
}

/** "mine": the owner's briefs; "open": every public brief (what creators can apply to). Newest first. */
export function listBriefs(db: DatabaseSync, scope: "mine" | "open", ownerId: string | null): Brief[] {
  const rows = (
    scope === "mine"
      ? db.prepare("SELECT * FROM briefs WHERE business_id = ? ORDER BY created_at DESC").all(ownerId ?? "")
      : db.prepare("SELECT * FROM briefs WHERE is_public = 1 ORDER BY created_at DESC").all()
  ) as Row[];
  return rows.map((row) => toBrief(db, row));
}

/** Briefs this owner created since the start of the current UTC month (Free plan: 3 per month). */
export function briefsThisMonth(db: DatabaseSync, ownerId: string, now: Date = new Date()): number {
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const row = db.prepare("SELECT COUNT(*) AS n FROM briefs WHERE business_id = ? AND created_at >= ?").get(ownerId, monthStart);
  return Number(row?.n ?? 0);
}
