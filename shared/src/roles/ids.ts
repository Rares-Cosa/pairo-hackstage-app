/**
 * Every role the app knows about. Adding a role starts here
 * (then add its definition in ./index.ts — TypeScript will remind you).
 */
export const ROLE_IDS = ['creator', 'business'] as const;

export type RoleId = (typeof ROLE_IDS)[number];

export function isRoleId(value: unknown): value is RoleId {
  return typeof value === 'string' && (ROLE_IDS as readonly string[]).includes(value);
}
