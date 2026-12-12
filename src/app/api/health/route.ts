import type { HealthResponse } from "@contract/api";
import { getDb } from "@/api/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/health — confirms the server and the database respond. */
export function GET() {
  const row = getDb().prepare("SELECT COUNT(*) AS count FROM schema_migrations").get();
  return Response.json({ ok: true, migrations: Number(row?.count ?? 0) } satisfies HealthResponse);
}
