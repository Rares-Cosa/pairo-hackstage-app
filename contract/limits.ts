/**
 * AI safety limits (50 questions, #44). Values are defaults, tunable by the team; `api` enforces them before every AI call.
 * Only the `main/` chat edits this file.
 */
export const AI_LIMITS = {
  /** Calls per logged-in user per minute; above it the route answers 429 with a Romanian message. */
  perUserPerMinute: 10,
  /** Daily cost ceiling for the whole app, in USD; above it every AI route serves recorded/rule answers only. */
  dailyCostUsd: 5,
} as const;
