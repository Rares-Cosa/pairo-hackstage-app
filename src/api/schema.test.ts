import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import {
  AGE_RANGES,
  DELIVERABLES,
  GOALS,
  NICHES,
  PARTY_ROLES,
  PLAN_IDS,
  PLATFORMS,
  REACHES,
  ROLES,
} from "@contract/domain";
import { Allocation, OFFER_STATUSES } from "@contract/offers";
import { CAMPAIGN_TYPES } from "@contract/campaigns";
import { ARTIST_KINDS, MUSIC_GENRES } from "@contract/artist";
import { EVENT_KINDS } from "@contract/event";
import { EQUIPMENT_LEVELS, VIDEO_SPECIALTIES } from "@contract/videographer";
import { NegotiationMessage, THREAD_STATUSES } from "@contract/negotiation";
import { METRIC_CHECKPOINTS } from "@contract/collabs";
import { NOTIFICATION_KINDS } from "@contract/notifications";
import { CONTENT_STYLES, StyleProfile, TONE_AXES } from "@contract/style";
import { migrate } from "./db";
import { BUSINESS_OFFERINGS, COLLAB_TERMS, SUCCESS_METRICS } from "@contract/profile";

const DIR = path.join(process.cwd(), "db", "migrations");
const SQL = readdirSync(DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(path.join(DIR, f), "utf8"))
  .join("\n");

/** The values of `CHECK (<column> IN (...))` in `CREATE TABLE <table> (...)` or an `ALTER TABLE … ADD COLUMN`. */
function checkList(table: string, column: string): string[] {
  const start = SQL.indexOf(`CREATE TABLE ${table} (`);
  if (start < 0) throw new Error(`no table ${table}`);
  const added = SQL.match(new RegExp(`ALTER TABLE ${table} ADD COLUMN ${column} [^\\n]*`))?.[0] ?? "";
  const body = SQL.slice(start, SQL.indexOf("\n);", start)) + added;
  const match = body.match(new RegExp(`CHECK \\(${column} IN \\(([^)]*)\\)\\)`));
  if (!match?.[1]) throw new Error(`no CHECK list for ${table}.${column}`);
  return match[1].split(",").map((v) => v.trim().replace(/^'|'$/g, ""));
}

const styleShape = StyleProfile.shape;
const unwrap = <T>(schema: { unwrap: () => T }) => schema.unwrap();

const EXPECTED: Record<string, readonly string[]> = {
  "users.role": ROLES,
  "creators.audience_age_range": AGE_RANGES,
  "creator_niches.niche": NICHES,
  "platform_presences.platform": PLATFORMS,
  "creator_prices.deliverable": DELIVERABLES,
  "videographers.equipment": EQUIPMENT_LEVELS,
  "videographer_specialties.specialty": VIDEO_SPECIALTIES,
  "videographer_niches.niche": NICHES,
  "businesses.industry": NICHES,
  "businesses.reach": REACHES,
  "businesses.plan": PLAN_IDS,
  "businesses.customer_age_range": AGE_RANGES,
  "email_skill_rules.niche": NICHES,
  "business_goals.goal": GOALS,
  "artists.kind": ARTIST_KINDS,
  "artist_genres.genre": MUSIC_GENRES,
  "artist_prices.deliverable": DELIVERABLES,
  "artist_platforms.platform": PLATFORMS,
  "events.kind": EVENT_KINDS,
  "event_niches.niche": NICHES,
  "event_seeking.role": PARTY_ROLES.filter((r) => r !== "event"),
  "briefs.niche": NICHES,
  "brief_deliverables.deliverable": DELIVERABLES,
  "brief_seeking.role": PARTY_ROLES,
  "briefs.reach": REACHES,
  "brief_platforms.platform": PLATFORMS,
  "campaign_allocations.deliverable": DELIVERABLES,
  "campaign_allocations.source": Allocation.shape.source.options,
  "offers.deliverable": DELIVERABLES,
  "offers.status": OFFER_STATUSES,
  "offer_events.status": OFFER_STATUSES,
  "offer_events.by_actor": ["creator", "business", "system"],
  "style_profiles.owner_type": styleShape.ownerType.options,
  "style_profiles.temperature": unwrap(styleShape.temperature).options,
  "style_profiles.saturation": unwrap(styleShape.saturation).options,
  "style_formats.format": DELIVERABLES,
  "style_content_styles.style": CONTENT_STYLES,
  "style_messages.kind": ["key", "mustSay", "neverSay"],
  "personas.age_range": AGE_RANGES,
  "campaign_ideas.type": CAMPAIGN_TYPES,
  "campaign_ideas.format": DELIVERABLES,
  "campaign_ideas.platform": PLATFORMS,
  "creator_refused_niches.niche": NICHES,
  "email_skill_custom_rules.niche": NICHES,
  "negotiation_threads.status": THREAD_STATUSES,
  "negotiation_messages.from_role": NegotiationMessage.shape.fromRole.options,
  "negotiation_messages.intent": NegotiationMessage.shape.intent.options,
  "collab_metrics.checkpoint": METRIC_CHECKPOINTS,
  "notifications.kind": NOTIFICATION_KINDS,
  "ai_runs.source": ["ai", "recorded", "rule"],
  "ai_runs.recording_kind": ["api", "claude-prepared"],
  "businesses.success_metric": SUCCESS_METRICS,
  "business_offerings.offering": BUSINESS_OFFERINGS,
  "business_socials.platform": PLATFORMS,
  "creator_collab_terms.term": COLLAB_TERMS,
};

describe("schema CHECK lists equal contract lists", () => {
  for (const [key, expected] of Object.entries(EXPECTED)) {
    it(key, () => {
      const [table, column] = key.split(".") as [string, string];
      expect(checkList(table, column)).toEqual([...expected]);
    });
  }

  it("style messages keys and tone axes match the contract", () => {
    const messages = unwrap(styleShape.messages).shape;
    expect(Object.keys(messages)).toEqual(expect.arrayContaining(["key", "mustSay", "neverSay"]));
    const snake = (axis: string) => axis.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
    for (const axis of TONE_AXES) expect(SQL).toContain(`${snake(axis)} `);
  });

  it("applies cleanly with foreign keys on", () => {
    const db = new DatabaseSync(":memory:");
    db.exec("PRAGMA foreign_keys = ON;");
    expect(migrate(db, DIR).length).toBeGreaterThanOrEqual(7);
    expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
  });
});
