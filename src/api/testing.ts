import type { DatabaseSync } from "node:sqlite";
import { openDb } from "./db";
import { FIXTURE_SEED } from "./seed.fixture";
import { loadSeed } from "./seed";

/** A fresh in-memory database with the fictional fixture loaded. Tests only. */
export function seededDb(): DatabaseSync {
  const db = openDb(":memory:");
  loadSeed(db, FIXTURE_SEED);
  return db;
}
