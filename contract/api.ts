/**
 * Shared API contract: request/response shapes for every route under /api.
 * Only the `main/` chat edits this file. `ui` and `api` import from it, never redefine it.
 */

/** GET /api/health */
export type HealthResponse = {
  ok: true;
  migrations: number;
};
