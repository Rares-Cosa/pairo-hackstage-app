import { getDb } from "@/api/db";
import { DEMO_SEED } from "@/api/demo-seed";
import { AppError } from "@/api/errors";
import { route } from "@/api/http";
import { resetDemo } from "@/api/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/demo/reset — wipes the database and loads the fictional demo seed. Never in production. → 204 */
export const POST = route(() => {
  if (process.env.NODE_ENV === "production") throw new AppError(404, "not_found", "Nu există.");
  resetDemo(getDb(), DEMO_SEED);
  return new Response(null, { status: 204 });
});
