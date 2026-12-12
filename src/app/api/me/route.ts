import { requireUser } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { route } from "@/api/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/me → Me (401 when logged out). */
export const GET = route((request: Request) => Response.json(requireUser(getDb(), request)));
