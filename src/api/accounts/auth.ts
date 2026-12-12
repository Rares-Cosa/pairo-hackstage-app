import { createHash, randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { Me, type LoginRequest, type RegisterRequest } from "@contract/api";
import type { Role } from "@contract/domain";
import { transaction } from "../db";
import { AppError, forbidden, unauthorized } from "../errors";
import { newId, nowIso } from "../ids";
import { profileIdForUser } from "../profiles";
import { burnPasswordCheck, hashPassword, verifyPassword } from "./password";

export const SESSION_COOKIE = "scoupl_session";
const SESSION_DAYS = 7;

/** Passwordless login is allowed only for these fictional demo emails (the seed and the demo buttons). */
export const DEMO_EMAIL_DOMAIN = "@demo.collably.test";
export const isDemoEmail = (email: string) => email.toLowerCase().endsWith(DEMO_EMAIL_DOMAIN);

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

type UserRow = { id: string; email: string; role: Role; password_hash: string | null };

function toMe(db: DatabaseSync, user: { id: string; email: string; role: Role }): Me {
  return Me.parse({ userId: user.id, email: user.email, role: user.role, profileId: profileIdForUser(db, user.id, user.role) });
}

const findUser = (db: DatabaseSync, email: string) =>
  db.prepare("SELECT id, email, role, password_hash FROM users WHERE email = ?").get(email) as UserRow | undefined;

/** Opens a session for the user. Returns the raw token for the cookie; only its hash is stored. */
function openSession(db: DatabaseSync, user: { id: string; email: string; role: Role }, now: string): { me: Me; token: string } {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();
  db.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").run(
    hash(token), user.id, now, expires,
  );
  return { me: toMe(db, user), token };
}

const wrongCredentials = () => new AppError(401, "invalid_credentials", "Email sau parolă greșită.");

/**
 * With a password: checks it (same answer and timing for an unknown email and a wrong password).
 * Without a password (demo): finds or creates the account, but never opens an account that has a password.
 */
export function login(db: DatabaseSync, input: LoginRequest): { me: Me; token: string } {
  return transaction(db, () => {
    const now = nowIso();
    let user = findUser(db, input.email);
    if ("password" in input) {
      if (!user?.password_hash) {
        burnPasswordCheck(input.password);
        throw wrongCredentials();
      }
      if (!verifyPassword(input.password, user.password_hash)) throw wrongCredentials();
      return openSession(db, user, now);
    }
    if (user?.password_hash) {
      throw new AppError(401, "password_required", "Acest cont are parolă. Intrați cu emailul și parola.");
    }
    if (user && user.role !== input.role) {
      throw new AppError(409, "role_mismatch", "Acest email are deja un cont cu alt rol.");
    }
    if (!user) {
      user = { id: newId(), email: input.email, role: input.role, password_hash: null };
      db.prepare("INSERT INTO users (id, email, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(
        user.id, user.email, user.role, now, now,
      );
    }
    return openSession(db, user, now);
  });
}

/** A new account with a password (creator or business). The profile comes after, from the questionnaire. */
export function register(db: DatabaseSync, input: RegisterRequest): { me: Me; token: string } {
  if (isDemoEmail(input.email)) {
    throw new AppError(400, "demo_email", "Adresele demo nu pot primi cont nou. Folosiți emailul dumneavoastră.");
  }
  const passwordHash = hashPassword(input.password);
  return transaction(db, () => {
    if (findUser(db, input.email)) {
      throw new AppError(409, "email_taken", "Există deja un cont cu acest email. Intrați în cont.");
    }
    const now = nowIso();
    const user = { id: newId(), email: input.email, role: input.role };
    db.prepare("INSERT INTO users (id, email, role, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").run(
      user.id, user.email, user.role, passwordHash, now, now,
    );
    return openSession(db, user, now);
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
