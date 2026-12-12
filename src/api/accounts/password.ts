import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** scrypt cost (2^14), the Node default; keeps a login under ~100 ms on a laptop. */
const COST = 16_384;
const KEY_LENGTH = 64;

/** Stored form: "scrypt$<N>$<salt base64url>$<hash base64url>". The plain password is never stored or logged. */
export function hashPassword(plain: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(plain, salt, KEY_LENGTH, { N: COST });
  return `scrypt$${COST}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

/** Constant-time check of a plain password against a stored hash; a malformed hash never matches. */
export function verifyPassword(plain: string, stored: string): boolean {
  const [scheme, cost, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !cost || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const actual = scryptSync(plain, Buffer.from(salt, "base64url"), expected.length, { N: Number(cost) });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Spends the same time as a real check, so an unknown email cannot be told apart by timing. */
const DUMMY_HASH = hashPassword("collably-dummy-password");
export const burnPasswordCheck = (plain: string): void => void verifyPassword(plain, DUMMY_HASH);
