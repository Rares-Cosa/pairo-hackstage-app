/**
 * TODO(contract): shapes for M7 / M8 / M9 / M12 on mocks. `main` moves them into contract/ once an api route needs
 * them or the engine types land. Names and values copied from engine/src/engine/math.ts (2a), so the move is a rename.
 */
import type { PLAN_IDS } from "@contract/domain";

export type Confidence = "high" | "medium" | "low";
export type DataSource = "measured" | "declared" | "estimated";
export type Interval = { low: number; mid: number; high: number };

/** M9: the chosen parties, what the business pays (prices + commissions) and the objective. */
export type CampaignPick = { ids: string[]; costLei: number; value: number; rawValue: number; overlapPenalty: number };
export type SensitivityStep = { deltaLei: number; extraParties: number; extraValue: number; pick: CampaignPick | null };

/** M8: one check before a human approves money. The validator has the veto. */
export type AgentVote = { validator: "value" | "risk" | "budget"; ok: boolean; reason: string };

/** M12: one entry of the FEATURES registry ("i" buttons, "Ce face Collably"). */
export type Feature = {
  id: string;
  name: string;
  what: string;
  how: string;
  saves: string;
  plan: (typeof PLAN_IDS)[number];
  status: "live" | "demo" | "soon";
};

/** M7 "De unde vine": every number on the command centre carries its formula, inputs and confidence. */
export type Provenance = {
  formula: string;
  inputs: { label: string; value: string; source: DataSource }[];
  confidence: Confidence;
};

export type Kpi = { id: string; label: string; value: string; detail: string; provenance: Provenance };
export type TodayAction = { id: string; title: string; why: string; href: string; cta: string; votes?: AgentVote[] };
export type AgentNote = { agent: string; text: string };
