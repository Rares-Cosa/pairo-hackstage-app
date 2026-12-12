/**
 * Shapes for M7 / M8 / M9 / M12 screens. The math types come from the engine (src/engine, chat 2a);
 * the screen-only ones stay here until an api route needs them (then `main` moves them into contract/).
 */
import type { PLAN_IDS } from "@contract/domain";

export type { AgentVote } from "@/engine/checks";
export type { CampaignPick, Confidence, DataSource, Interval, SensitivityStep } from "@/engine/math";
import type { AgentVote } from "@/engine/checks";
import type { Confidence, DataSource } from "@/engine/math";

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
