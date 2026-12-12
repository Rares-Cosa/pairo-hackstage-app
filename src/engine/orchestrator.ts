/**
 * M8 — the orchestrator core (pure, no I/O). `api` stores events in the append-only `events` table (the perception
 * bus) and calls these functions; the live AI call, its 4 s timeout, the input_hash cache and the recorded fallback
 * already live in `src/api/ai-runs.ts` and are NOT repeated here.
 * Design: docs/MODULES.md → M8. Vote: src/engine/VOTES.md.
 */
import { AI_LIMITS } from "@contract/limits";

// ── Agents ───────────────────────────────────────────────────────────────────────
export const AGENT_IDS = ["matching", "campaigns", "negotiation", "payments", "results", "style", "assistant", "updates"] as const;
export type AgentId = (typeof AGENT_IDS)[number];

/** Name in the agents' feed (Romanian UI). */
export const AGENT_LABELS: Record<AgentId, string> = {
  matching: "Potriviri",
  campaigns: "Campanii",
  negotiation: "Negociere",
  payments: "Plăți (doar reguli)",
  results: "Rezultate",
  style: "Stil",
  assistant: "Asistent",
  updates: "Actualizări",
};

/** Agents that never call a model. Payments is rules only (Security condition); results and updates are formulas. */
export const RULES_ONLY: ReadonlySet<AgentId> = new Set(["payments", "results", "updates"]);

// ── Events and the fixed routing table ──────────────────────────────────────────
export const EVENT_TYPES = [
  "brief.created",
  "profile.updated",
  "matches.ready",
  "campaign.proposed",
  "negotiation.agreed",
  "negotiation.declined",
  "offer.paid",
  "offer.delivered",
  "offer.released",
  "metrics.received",
  "availability.changed",
  "user.asked",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** Event → agents. A FIXED table: no AI decides who reacts (cheap, predictable, testable). */
export const ROUTES: Record<EventType, readonly AgentId[]> = {
  "brief.created": ["matching", "style"],
  "profile.updated": ["style", "matching"],
  "matches.ready": ["campaigns", "updates"],
  "campaign.proposed": ["negotiation", "payments"],
  "negotiation.agreed": ["payments", "updates"],
  "negotiation.declined": ["campaigns", "updates"],
  "offer.paid": ["payments", "updates"],
  "offer.delivered": ["payments", "updates"],
  "offer.released": ["results", "updates"],
  "metrics.received": ["results", "updates"],
  "availability.changed": ["campaigns", "updates"],
  "user.asked": ["assistant"],
};

/** One row of `events`. `depth` 0 = caused by a person; each agent reaction adds 1. */
export type BusEvent = {
  id: string;
  type: EventType;
  /** Whose dashboard it belongs to. */
  profileId: string;
  /** What it is about (brief, offer, campaign…). */
  subjectId: string;
  depth: number;
  causedBy: string | null;
  at: string;
};
export type EventDraft = Omit<BusEvent, "id" | "at">;

/** A chain stops after two agent reactions: person → agent → agent. No loops, bounded cost. */
export const MAX_DEPTH = 2;

export const routeEvent = (event: Pick<BusEvent, "type">): readonly AgentId[] => ROUTES[event.type];

/** The event an agent emits in reaction; null when the chain is already at MAX_DEPTH (the agent then only logs). */
export function followUp(parent: BusEvent, type: EventType, subjectId = parent.subjectId): EventDraft | null {
  if (parent.depth >= MAX_DEPTH) return null;
  return { type, profileId: parent.profileId, subjectId, depth: parent.depth + 1, causedBy: parent.id };
}

// ── The AI gate: rules first, then the limits ───────────────────────────────────
export type AiGateInput = {
  agent: AgentId;
  /** This user's AI calls in the last 60 s. */
  callsLastMinute: number;
  /** Whole app, today (UTC), in USD. */
  spentTodayUsd: number;
  /** What this call would cost, in USD. */
  estimatedUsd: number;
};
export type AiGate =
  | { mode: "ai" }
  | { mode: "rule"; reason: "rules-only" | "daily-cost" }
  | { mode: "limited"; reason: "per-user-rate"; message: string };

/**
 * Decides before every AI call. `rule` → serve the recorded or rule answer (no visible break);
 * `limited` → the route answers 429 with `message`.
 */
export function aiGate(input: AiGateInput): AiGate {
  if (RULES_ONLY.has(input.agent)) return { mode: "rule", reason: "rules-only" };
  if (input.callsLastMinute >= AI_LIMITS.perUserPerMinute)
    return { mode: "limited", reason: "per-user-rate", message: "Prea multe cereri într-un minut. Încercați din nou peste câteva secunde." };
  if (input.spentTodayUsd + input.estimatedUsd > AI_LIMITS.dailyCostUsd) return { mode: "rule", reason: "daily-cost" };
  return { mode: "ai" };
}

// ── "De făcut azi": at most 3 actions ───────────────────────────────────────────
/** Most urgent first: money waiting for approval → a delivery to check before auto-release → a reply → results → setup. */
export const ACTION_KINDS = ["approve-money", "check-delivery", "reply", "results", "setup"] as const;
export type ActionKind = (typeof ACTION_KINDS)[number];

export type ActionCandidate<A> = { kind: ActionKind; dueAt?: string | null; action: A };

/** Top `max` (default 3) by kind, then the earliest due date; candidates without a date go after dated ones. */
export function todayActions<A>(candidates: ActionCandidate<A>[], max = 3): A[] {
  const rank = (k: ActionKind) => ACTION_KINDS.indexOf(k);
  return [...candidates]
    .sort((a, b) => rank(a.kind) - rank(b.kind) || (a.dueAt ?? "￿").localeCompare(b.dueAt ?? "￿"))
    .slice(0, max)
    .map((c) => c.action);
}
