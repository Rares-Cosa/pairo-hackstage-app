import { businessRole } from './business';
import { creatorRole } from './creator';
import { ROLE_IDS, type RoleId } from './ids';
import type { RoleDefinition } from './types';

/**
 * The role registry. Client (role picker, questionnaire) and server
 * (validation, storage, matching) both read from here.
 */
export const ROLES: Record<RoleId, RoleDefinition> = {
  creator: creatorRole,
  business: businessRole,
};

export const ROLE_LIST: RoleDefinition[] = ROLE_IDS.map((id) => ROLES[id]);

export function getRole(id: RoleId): RoleDefinition {
  return ROLES[id];
}

export { ROLE_IDS, isRoleId, type RoleId } from './ids';
export type { RoleDefinition } from './types';
