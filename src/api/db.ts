import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const MIGRATIONS_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "db", "migrations");
const DEFAULT_DB_FILE = path.join(/* turbopackIgnore: true */ process.cwd(), "data", "scoupl.db");

/** Applies every `db/migrations/NNNN_name.sql` not applied yet, in file-name order. */
export function migrate(db: DatabaseSync, dir: string = MIGRATIONS_DIR): string[] {
  db.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)",
  );
  const applied = new Set(
    db
      .prepare("SELECT name FROM schema_migrations")
      .all()
      .map((row) => String(row.name)),
  );
  const pending = readdirSync(dir)
    .filter((file) => file.endsWith(".sql") && !applied.has(file))
    .sort();

  for (const file of pending) {
    db.exec("BEGIN");
    try {
      db.exec(readFileSync(path.join(dir, file), "utf8"));
      db.prepare("INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)").run(
        file,
        new Date().toISOString(),
      );
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw new Error(`Migration ${file} failed`, { cause: error });
    }
  }
  return pending;
}

/** Opens a SQLite database (a file, or ":memory:" in tests) and brings it up to date. */
export function openDb(file: string = DEFAULT_DB_FILE): DatabaseSync {
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  migrate(db);
  return db;
}

let shared: DatabaseSync | undefined;

/** The app's single database connection (server side only). */
export function getDb(): DatabaseSync {
  shared ??= openDb();
  return shared;
}

/**
 * Runs `work` inside one write transaction (BEGIN IMMEDIATE: takes the write lock first, so a count + insert can't race).
 * Inside an open transaction it just runs `work`: repos can be called from the seed loader and from services alike.
 */
export function transaction<T>(db: DatabaseSync, work: () => T): T {
  if (db.isTransaction) return work();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/** Replaces the shared connection (tests and the demo reset use an in-memory or fresh database). */
export function setDb(db: DatabaseSync): void {
  shared = db;
}
