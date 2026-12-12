import { logout, sessionCookie } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { route } from "@/api/http";

export const runtime = "nodejs";

/** POST /api/auth/logout → 204, session deleted and cookie cleared. */
export const POST = route((request: Request) => {
  logout(getDb(), request);
  return new Response(null, { status: 204, headers: { "Set-Cookie": sessionCookie(null) } });
});
