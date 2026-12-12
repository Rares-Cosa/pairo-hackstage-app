import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { migrate } from "./db";

function migrationsDir(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), "collably-migrations-"));
  for (const [name, sql] of Object.entries(files)) writeFileSync(path.join(dir, name), sql);
  return dir;
}

describe("migrate", () => {
  it("applies pending migrations in order, once", () => {
    const db = new DatabaseSync(":memory:");
    const dir = migrationsDir({
      "0002_add_column.sql": "ALTER TABLE thing ADD COLUMN label TEXT;",
      "0001_create.sql": "CREATE TABLE thing (id INTEGER PRIMARY KEY);",
    });

    expect(migrate(db, dir)).toEqual(["0001_create.sql", "0002_add_column.sql"]);
    expect(migrate(db, dir)).toEqual([]);
  });

  it("rolls back a failing migration", () => {
    const db = new DatabaseSync(":memory:");
    const dir = migrationsDir({ "0001_broken.sql": "CREATE TABLE ok (id INTEGER); NOT SQL;" });

    expect(() => migrate(db, dir)).toThrow("Migration 0001_broken.sql failed");
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE name = 'ok'").all();
    expect(tables).toHaveLength(0);
  });
});
