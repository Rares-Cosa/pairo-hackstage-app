import { AppError } from "../errors";

/**
 * Brute-force guard for /api/auth/login and /register: a fixed window per key, kept in memory
 * (one Node process in the demo; a restart clears it). Keys are "ip" and "ip|email", so one address
 * cannot try many passwords on one account, nor spray many accounts.
 */
export const AUTH_LIMITS = {
  loginPerAccount: { max: 5, windowMs: 15 * 60_000 },
  loginPerIp: { max: 30, windowMs: 15 * 60_000 },
  registerPerIp: { max: 10, windowMs: 60 * 60_000 },
} as const;

type Window = { count: number; resetAt: number };
const windows = new Map<string, Window>();

/** Counts one attempt for `key`; throws 429 once the window is full. `now` is injectable for tests. */
export function hit(key: string, limit: { max: number; windowMs: number }, now = Date.now()): void {
  const current = windows.get(key);
  const window = !current || current.resetAt <= now ? { count: 0, resetAt: now + limit.windowMs } : current;
  window.count += 1;
  windows.set(key, window);
  if (window.count > limit.max) {
    const minutes = Math.max(1, Math.ceil((window.resetAt - now) / 60_000));
    throw new AppError(429, "too_many_attempts", `Prea multe încercări. Încercați din nou peste ${minutes} min.`);
  }
}

/** Clears an account's login window after a successful login. */
export function clear(key: string): void {
  windows.delete(key);
}

/** Test helper: forget every window. */
export function resetRateLimits(): void {
  windows.clear();
}

/** The caller's address as the proxy reports it, else "local" (dev server). Never trusted for anything but counting. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}
