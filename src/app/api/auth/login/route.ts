import { LoginRequest } from "@contract/api";
import { isDemoEmail, login, sessionCookie } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { AppError } from "@/api/errors";
import { readJson, route } from "@/api/http";

export const runtime = "nodejs";

/** POST /api/auth/login — email + password; without a password only for demo accounts → Me + session cookie. */
export const POST = route(async (request: Request) => {
  const input = await readJson(request, LoginRequest);
  if (!("password" in input) && !isDemoEmail(input.email)) {
    throw new AppError(403, "password_required", "Intrați cu emailul și parola. Fără parolă se deschid doar conturile demo.");
  }
  const { me, token } = login(getDb(), input);
  return Response.json(me, { headers: { "Set-Cookie": sessionCookie(token) } });
});
