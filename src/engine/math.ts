/**
 * M9 — the math behind the matches (pure functions, no I/O, no AI).
 * Inputs are what `api` already computes (score, price, estimated views, engagement); the engine ranks,
 * estimates with intervals and picks the best campaign. Every number it returns says how sure it is.
 * Design: docs/MODULES.md → M9. Vote: src/engine/VOTES.md.
 */
import { PLANS, type Plan } from "@contract/domain";
import { campaignCost } from "@contract/offers";

// ── Sourced reach rates (docs/MARKET.md, Socialinsider 72.5 m posts) ─────────────
/** The lowest and highest sourced per-post reach rates (Reels 4.1% … 1–5k accounts 6.65%). They bound every estimate. */
export const REACH_BOUNDS = { low: 0.041, high: 0.0665 } as const;

export type Confidence = "high" | "medium" | "low";
/** measured = platform numbers or past collaborations · declared = what the creator typed · estimated = from market benchmarks. */
export type DataSource = "measured" | "declared" | "estimated";
export const confidenceOf = (source: DataSource): Confidence =>
  source === "measured" ? "high" : source === "declared" ? "medium" : "low";

export type Interval = { low: number; mid: number; high: number };

// ── 1. Normalisation ─────────────────────────────────────────────────────────────
/**
 * Min–max to 0–1 over the candidates of ONE brief, so a weight of 30 really weighs 30.
 * `log` for heavy-tailed values (followers): 5k vs 50k matters more than 500k vs 545k.
 * All values equal → every one gets 1 (nobody is worse). Non-finite values → 0.
 */
export function normalize(values: number[], opts: { log?: boolean } = {}): number[] {
  const tx = values.map((v) => (Number.isFinite(v) && v >= 0 ? (opts.log ? Math.log10(1 + v) : v) : Number.NaN));
  const finite = tx.filter((v) => !Number.isNaN(v));
  if (finite.length === 0) return values.map(() => 0);
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  return tx.map((v) => (Number.isNaN(v) ? 0 : max === min ? 1 : (v - min) / (max - min)));
}

// ── 2. KPI estimates with an interval ────────────────────────────────────────────
export type KpiInput = {
  followers: number;
  /** (likes + comments) / followers, 0–1 — the onboarding definition. */
  engagementRate: number;
  /** `api`'s point estimate (followers × reach rate of the tier/format). */
  estimatedViews: number | null;
  priceLei: number;
  /** Where the follower/engagement numbers come from. */
  source: DataSource;
  /** Ratio actual ÷ estimated views from this creator's finished collaborations (see `learnedRatio`). 1 = no history. */
  historyRatio?: number;
};

export type KpiEstimate = {
  views: Interval;
  engagements: Interval;
  /** Lei per 1,000 views; low = best case (most views). */
  cpmLei: Interval;
  /** Lei per interaction. */
  cpeLei: Interval;
  confidence: Confidence;
};

const round = (n: number) => Math.round(n);
const per = (lei: number, n: number, k = 1) => (n > 0 ? Math.round((lei / n) * k * 100) / 100 : Number.POSITIVE_INFINITY);

/** Views bounded by the sourced reach rates; corrected by the creator's own history when there is one. */
export function estimateKpi(input: KpiInput): KpiEstimate {
  const f = Math.max(0, input.followers);
  const ratio = input.historyRatio ?? 1;
  const mid = (input.estimatedViews ?? f * ((REACH_BOUNDS.low + REACH_BOUNDS.high) / 2)) * ratio;
  const views = {
    low: round(Math.min(mid, f * REACH_BOUNDS.low * ratio)),
    mid: round(mid),
    high: round(Math.max(mid, f * REACH_BOUNDS.high * ratio)),
  };
  // Engagement is defined per follower, so interactions scale with the same view spread around followers × rate.
  const eMid = f * Math.max(0, input.engagementRate) * ratio;
  const spread = (v: number) => (views.mid > 0 ? v / views.mid : 1);
  const engagements = { low: round(eMid * spread(views.low)), mid: round(eMid), high: round(eMid * spread(views.high)) };
  const measured = input.historyRatio !== undefined && input.historyRatio !== 1;
  return {
    views,
    engagements,
    cpmLei: { low: per(input.priceLei, views.high, 1000), mid: per(input.priceLei, views.mid, 1000), high: per(input.priceLei, views.low, 1000) },
    cpeLei: { low: per(input.priceLei, engagements.high), mid: per(input.priceLei, engagements.mid), high: per(input.priceLei, engagements.low) },
    confidence: confidenceOf(measured ? "measured" : input.source),
  };
}

/**
 * Learning from finished collaborations: actual ÷ estimated views, pulled towards 1 (the market benchmark)
 * until there is enough history. `priorWeight` = how many collaborations the benchmark is "worth".
 * 0 collaborations → 1; many → their average.
 */
export function learnedRatio(history: { actualViews: number; estimatedViews: number }[], priorWeight = 3): number {
  const ratios = history.filter((h) => h.estimatedViews > 0).map((h) => h.actualViews / h.estimatedViews);
  const sum = ratios.reduce((t, r) => t + r, 0);
  return Math.round(((priorWeight * 1 + sum) / (priorWeight + ratios.length)) * 1000) / 1000;
}

// ── 3. Best value: the Pareto frontier ───────────────────────────────────────────
/**
 * Ids nobody beats on both score (higher) and price (lower). They get the "Cel mai bun raport" badge.
 * Ties on both count as on the frontier.
 */
export function paretoFrontier(items: { id: string; score: number; priceLei: number }[]): string[] {
  return items
    .filter((a) => !items.some((b) => b.id !== a.id && b.score >= a.score && b.priceLei <= a.priceLei && (b.score > a.score || b.priceLei < a.priceLei)))
    .map((a) => a.id);
}

// ── 4. The best campaign (exact) ─────────────────────────────────────────────────
export type Objective = "views" | "engagements";

export type Candidate = {
  id: string;
  priceLei: number;
  score: number; // 0–100, from the match
  views: number; // mid estimate
  engagements: number; // mid estimate
  /** Where the audience is (own city first, then audience top cities). Used for overlap. */
  cities: string[];
  /** Index in AGE_RANGES of the audience's dominant age band, if known. */
  ageIndex?: number;
};

/** Audience overlap 0–1: shared cities (Jaccard) × closeness of age bands. Unknown age → cities only. */
export function overlap(a: Candidate, b: Candidate): number {
  const A = new Set(a.cities.map((c) => c.toLowerCase()));
  const B = new Set(b.cities.map((c) => c.toLowerCase()));
  const union = new Set([...A, ...B]).size;
  if (union === 0) return 0;
  const inter = [...A].filter((c) => B.has(c)).length;
  const age = a.ageIndex === undefined || b.ageIndex === undefined ? 1 : Math.max(0, 1 - Math.abs(a.ageIndex - b.ageIndex) / 2);
  return (inter / union) * age;
}

export type CampaignPick = {
  ids: string[];
  costLei: number; // prices + commissions (what the business pays)
  value: number; // objective after the overlap penalty
  rawValue: number; // objective before the penalty
  overlapPenalty: number;
};

export type OptimizeInput = {
  candidates: Candidate[];
  budgetLei: number;
  plan: Plan;
  objective: Objective;
  min?: number; // default 2
  max?: number; // default 5
  /** Ids the business already ticked: always in the pick. */
  mustInclude?: string[];
  /** How much a full overlap costs: the smaller of the two values × lambda. */
  lambda?: number;
  /** Only the best N by score are searched (keeps it exact AND instant). */
  pool?: number;
};

function value(set: Candidate[], objective: Objective, lambda: number): Omit<CampaignPick, "ids" | "costLei"> {
  const v = (c: Candidate) => (objective === "views" ? c.views : c.engagements);
  const rawValue = set.reduce((t, c) => t + v(c), 0);
  let overlapPenalty = 0;
  set.forEach((a, i) => set.slice(i + 1).forEach((b) => (overlapPenalty += lambda * overlap(a, b) * Math.min(v(a), v(b)))));
  return { rawValue, overlapPenalty: Math.round(overlapPenalty), value: Math.round(rawValue - overlapPenalty) };
}

/**
 * Every combination of `min…max` parties out of the best `pool` (default 20) is checked: 21,679 sets at most,
 * a few milliseconds. Constraint: prices + commissions ≤ budget (each party is paid at least its price).
 * Ties: higher value → lower cost → higher total score. Null when no set fits.
 */
export function optimizeCampaign(input: OptimizeInput): CampaignPick | null {
  const min = input.min ?? 2;
  const max = input.max ?? 5;
  const lambda = input.lambda ?? 0.5;
  const must = new Set(input.mustInclude ?? []);
  const sorted = [...input.candidates].sort((a, b) => b.score - a.score || a.priceLei - b.priceLei);
  const pool = sorted.slice(0, input.pool ?? 20);
  for (const id of must) if (!pool.some((c) => c.id === id)) {
    const c = input.candidates.find((x) => x.id === id);
    if (c) pool.push(c);
  }
  let best: CampaignPick | null = null;
  let bestScore = -1;
  const pick: Candidate[] = [];
  const visit = (start: number) => {
    if (pick.length >= min && [...must].every((id) => pick.some((c) => c.id === id))) {
      const costLei = campaignCost(pick.map((c) => ({ amountLei: c.priceLei })), input.plan);
      if (costLei <= input.budgetLei) {
        const val = value(pick, input.objective, lambda);
        const totalScore = pick.reduce((t, c) => t + c.score, 0);
        const better =
          !best || val.value > best.value || (val.value === best.value && (costLei < best.costLei || (costLei === best.costLei && totalScore > bestScore)));
        if (better) {
          best = { ids: pick.map((c) => c.id), costLei, ...val };
          bestScore = totalScore;
        }
      }
    }
    if (pick.length === max) return;
    for (const [k, next] of pool.slice(start).entries()) {
      pick.push(next);
      // Prune: prices alone already over budget → no superset fits either.
      if (pick.reduce((t, c) => t + c.priceLei, 0) <= input.budgetLei) visit(start + k + 1);
      pick.pop();
    }
  };
  visit(0);
  return best;
}

// ── 5. Sensitivity: "what do I get for +200 lei?" ────────────────────────────────
export type SensitivityStep = { deltaLei: number; extraParties: number; extraValue: number; pick: CampaignPick | null };

export function sensitivity(input: OptimizeInput, deltas: number[] = [100, 200, 500]): SensitivityStep[] {
  const base = optimizeCampaign(input);
  return deltas.map((deltaLei) => {
    const pick = optimizeCampaign({ ...input, budgetLei: input.budgetLei + deltaLei });
    return {
      deltaLei,
      extraParties: (pick?.ids.length ?? 0) - (base?.ids.length ?? 0),
      extraValue: (pick?.value ?? 0) - (base?.value ?? 0),
      pick,
    };
  });
}

/** The commission rate shown next to the optimiser's cost (same source as offers). */
export const commissionRate = (plan: Plan) => PLANS[plan].commissionRate;
