import { createHash, randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { Me, type LoginRequest } from "@contract/api";
import type { Role } from "@contract/domain";
import { transaction } from "../db";
import { AppError, forbidden, unauthorized } from "../errors";
import { newId, nowIso } from "../ids";
import { profileIdForUser } from "../profiles";

export const SESSION_COOKIE = "scoupl_session";
const SESSION_DAYS = 7;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

function toMe(db: DatabaseSync, user: { id: string; email: string; role: Role }): Me {
  return Me.parse({ userId: user.id, email: user.email, role: user.role, profileId: profileIdForUser(db, user.id, user.role) });
}

/** Passwordless demo login: finds or creates the account, opens a session. Returns the raw token for the cookie. */
export function login(db: DatabaseSync, input: LoginRequest): { me: Me; token: string } {
  return transaction(db, () => {
    const now = nowIso();
    let user = db.prepare("SELECT id, email, role FROM users WHERE email = ?").get(input.email) as
      | { id: string; email: string; role: Role }
      | undefined;
    if (user && user.role !== input.role) {
      throw new AppError(409, "role_mismatch", "Acest email are deja un cont cu alt rol.");
    }
    if (!user) {
      user = { id: newId(), email: input.email, role: input.role };
      db.prepare("INSERT INTO users (id, email, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(
        user.id, user.email, user.role, now, now,
      );
    }
    const token = randomBytes(32).toString("base64url");
    const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();
    db.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").run(
      hash(token), user.id, now, expires,
    );
    return { me: toMe(db, user), token };
  });
}

function tokenFrom(request: Request): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  const pair = cookie.split(";").map((c) => c.trim()).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  return pair ? decodeURIComponent(pair.slice(SESSION_COOKIE.length + 1)) : null;
}

/** The logged-in user, or null. Expired sessions count as logged out. */
export function currentUser(db: DatabaseSync, request: Request): Me | null {
  const token = tokenFrom(request);
  if (!token) return null;
  const user = db
    .prepare(
      `SELECT u.id, u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(hash(token), nowIso()) as { id: string; email: string; role: Role } | undefined;
  return user ? toMe(db, user) : null;
}

export function requireUser(db: DatabaseSync, request: Request): Me {
  const me = currentUser(db, request);
  if (!me) throw unauthorized();
  return me;
}

/** The logged-in user with a finished profile, optionally restricted to some roles. */
export function requireProfile(db: DatabaseSync, request: Request, roles?: Role[]): Me & { profileId: string } {
  const me = requireUser(db, request);
  if (roles && !roles.includes(me.role)) throw forbidden();
  if (!me.profileId) throw new AppError(409, "profile_missing", "Completați mai întâi chestionarul.");
  return { ...me, profileId: me.profileId };
}

export function logout(db: DatabaseSync, request: Request): void {
  const token = tokenFrom(request);
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hash(token));
}

/** httpOnly session cookie; `Secure` outside development. */
export function sessionCookie(token: string | null): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const value = token ? encodeURIComponent(token) : "";
  const maxAge = token ? SESSION_DAYS * 86_400 : 0;
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
