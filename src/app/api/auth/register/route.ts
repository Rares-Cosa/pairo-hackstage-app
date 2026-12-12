import { RegisterRequest } from "@contract/api";
import { register, sessionCookie } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { readJson, route } from "@/api/http";

export const runtime = "nodejs";

/** POST /api/auth/register — new account (influencer or business) with email + password → Me + session cookie. */
export const POST = route(async (request: Request) => {
  const input = await readJson(request, RegisterRequest);
  const { me, token } = register(getDb(), input);
  return Response.json(me, { status: 201, headers: { "Set-Cookie": sessionCookie(token) } });
});
