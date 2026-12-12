import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Plan B (round 17): REAL Claude outputs, saved by running the demo once with `AI_RECORD=1` and a key.
 * Keyed by prompt id + sha256 of the exact prompt, so a recording is only served for the identical input.
 * Never hand-written. Fictional data only; no keys are ever stored here.
 */
const FILE = path.join(/* turbopackIgnore: true */ process.cwd(), "src", "api", "ai-recordings.json");

type Recordings = Record<string, string>;

export const recordingKey = (promptId: string, system: string, user: string) =>
  `${promptId}:${createHash("sha256").update(system).update("\n\n").update(user).digest("hex")}`;

function readAll(): Recordings {
  try {
    return JSON.parse(readFileSync(FILE, "utf8")) as Recordings;
  } catch {
    return {};
  }
}

let cache: Recordings | undefined;

export function findRecording(key: string): string | undefined {
  cache ??= readAll();
  return cache[key];
}

export const isRecording = () => process.env.AI_RECORD === "1" && !process.env.VITEST;

/** Recorder mode only: saves one successful live answer (raw JSON text from the model). */
export function saveRecording(key: string, output: string): void {
  const all = readAll();
  all[key] = output;
  writeFileSync(FILE, `${JSON.stringify(all, null, 2)}\n`);
  cache = all;
}
