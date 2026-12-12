import type { DatabaseSync } from "node:sqlite";
import { StyleProfile, TONE_AXES } from "@contract/style";
import { nowIso } from "../ids";

type Row = Record<string, unknown>;
const snake = (axis: string) => axis.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const MESSAGE_KINDS = ["key", "mustSay", "neverSay"] as const;

function writeLists(db: DatabaseSync, p: StyleProfile): void {
  const key = [p.ownerType, p.ownerId] as const;
  for (const table of ["style_colors", "style_formats", "style_content_styles", "style_messages"]) {
    db.prepare(`DELETE FROM ${table} WHERE owner_type = ? AND owner_id = ?`).run(...key);
  }
  const color = db.prepare("INSERT INTO style_colors (owner_type, owner_id, position, hex) VALUES (?, ?, ?, ?)");
  p.palette?.forEach((hex, i) => color.run(...key, i + 1, hex));
  const format = db.prepare("INSERT INTO style_formats (owner_type, owner_id, format) VALUES (?, ?, ?)");
  for (const f of p.content?.formats ?? []) format.run(...key, f);
  const style = db.prepare("INSERT INTO style_content_styles (owner_type, owner_id, style) VALUES (?, ?, ?)");
  for (const s of p.content?.styles ?? []) style.run(...key, s);
  const message = db.prepare("INSERT INTO style_messages (owner_type, owner_id, kind, position, text) VALUES (?, ?, ?, ?, ?)");
  for (const kind of MESSAGE_KINDS) p.messages?.[kind].forEach((text, i) => message.run(...key, kind, i + 1, text));
}

/** Saves (or replaces) a style profile with its lists. Caller wraps it in a transaction. */
export function saveStyle(db: DatabaseSync, p: StyleProfile): void {
  const now = nowIso();
  const tone = TONE_AXES.map((axis) => p.tone?.[axis] ?? null);
  const c = p.content;
  db.prepare(
    `INSERT OR REPLACE INTO style_profiles (owner_type, owner_id, temperature, saturation, ${TONE_AXES.map(snake).join(", ")},
       has_messages, cta, has_content, pace, face_on_camera, on_screen_text, music, description, field_sources, confidence,
       created_at, updated_at) VALUES (${Array(22).fill("?").join(", ")})`,
  ).run(
    p.ownerType, p.ownerId, p.temperature ?? null, p.saturation ?? null, ...tone, p.messages ? 1 : 0, p.messages?.cta ?? null,
    c ? 1 : 0, c?.pace ?? null, c ? Number(c.faceOnCamera) : null, c ? Number(c.onScreenText) : null, c?.music ?? null,
    p.description ?? null, JSON.stringify(p.fieldSources), JSON.stringify(p.confidence), now, now,
  );
  writeLists(db, p);
}

function lists(db: DatabaseSync, type: string, id: string) {
  const all = (sql: string) => db.prepare(sql).all(type, id);
  const where = "WHERE owner_type = ? AND owner_id = ?";
  return {
    palette: all(`SELECT hex FROM style_colors ${where} ORDER BY position`).map((r) => r.hex),
    formats: all(`SELECT format FROM style_formats ${where}`).map((r) => r.format),
    styles: all(`SELECT style FROM style_content_styles ${where}`).map((r) => r.style),
    messages: all(`SELECT kind, text FROM style_messages ${where} ORDER BY position`),
  };
}

function toStyle(db: DatabaseSync, row: Row): StyleProfile {
  const l = lists(db, String(row.owner_type), String(row.owner_id));
  const byKind = (kind: string) => l.messages.filter((m) => m.kind === kind).map((m) => m.text);
  const hasTone = TONE_AXES.some((axis) => row[snake(axis)] != null);
  return StyleProfile.parse({
    ownerType: row.owner_type,
    ownerId: row.owner_id,
    palette: l.palette.length ? l.palette : undefined,
    temperature: row.temperature ?? undefined,
    saturation: row.saturation ?? undefined,
    tone: hasTone ? Object.fromEntries(TONE_AXES.map((axis) => [axis, row[snake(axis)]]).filter(([, v]) => v != null)) : undefined,
    messages: row.has_messages
      ? { key: byKind("key"), mustSay: byKind("mustSay"), neverSay: byKind("neverSay"), cta: row.cta ?? "" }
      : undefined,
    content: row.has_content
      ? { formats: l.formats, styles: l.styles, pace: row.pace, faceOnCamera: row.face_on_camera === 1, onScreenText: row.on_screen_text === 1, music: row.music }
      : undefined,
    description: row.description ?? undefined,
    fieldSources: JSON.parse(String(row.field_sources)),
    confidence: JSON.parse(String(row.confidence)),
  });
}

export function getStyle(db: DatabaseSync, ownerType: StyleProfile["ownerType"], ownerId: string): StyleProfile | undefined {
  const row = db.prepare("SELECT * FROM style_profiles WHERE owner_type = ? AND owner_id = ?").get(ownerType, ownerId) as Row | undefined;
  return row ? toStyle(db, row) : undefined;
}

/** Every style profile, keyed by owner id (ids are unique across roles). */
export function stylesByOwner(db: DatabaseSync): Map<string, StyleProfile> {
  const rows = db.prepare("SELECT * FROM style_profiles").all() as Row[];
  return new Map(rows.map((row) => [String(row.owner_id), toStyle(db, row)]));
}
