import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Plan B (round 17): saved answers, keyed by prompt id + sha256 of the exact prompt, served only for the identical input.
 * kind "api": a real Claude API output saved by running the demo with a key and `AI_RECORD=1` (overwrites the rest).
 * kind "claude-prepared": written beforehand by Claude (Claude Code) for the demo scenario, following the same prompt,
 * until the key arrives (the team, 12.12). Fictional data only; no keys are ever stored here.
 */
const FILE = path.join(/* turbopackIgnore: true */ process.cwd(), "src", "api", "ai-recordings.json");

export type RecordingKind = "api" | "claude-prepared";
export type Recording = { kind: RecordingKind; output: string };
type Recordings = Record<string, Recording>;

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

export function findRecording(key: string): Recording | undefined {
  cache ??= readAll();
  return cache[key];
}

export const isRecording = () => process.env.AI_RECORD === "1" && !process.env.VITEST;

/** Saves one answer (raw JSON text). Recorder mode saves live API outputs; the prepare step saves Claude's own. */
export function saveRecording(key: string, recording: Recording): void {
  const all = readAll();
  all[key] = recording;
  writeFileSync(FILE, `${JSON.stringify(all, null, 2)}\n`);
  cache = all;
}
