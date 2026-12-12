import { LoginRequest } from "@contract/api";
import { login, sessionCookie } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route } from "@/api/http";

export const runtime = "nodejs";

/** POST /api/auth/login — passwordless demo login (email + role); creates the account if new → Me + session cookie. */
export const POST = route(async (request: Request) => {
  const input = await readJson(request, LoginRequest);
  const { me, token } = login(getDb(), input);
  return Response.json(me, { headers: { "Set-Cookie": sessionCookie(token) } });
});
