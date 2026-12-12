import { getRole, validateAnswers, type MeResponse, type RoleId } from '@app/shared';
import { HttpError } from '../../lib/http-error';
import type { AuthContext } from '../auth/auth.types';
import * as profiles from '../profiles/profiles.service';
import type { QuestionnaireResponse } from './questionnaire.types';

export function getQuestionnaire(role: RoleId): QuestionnaireResponse {
  return { role, questionnaire: getRole(role).questionnaire };
}

/** Validate answers against the role's questionnaire config, then save the role profile. */
export async function submitAnswers(auth: AuthContext, role: RoleId, rawAnswers: unknown): Promise<MeResponse> {
  const me = await profiles.getMe(auth);
  if (me.role !== role) {
    throw HttpError.conflict(`Choose the "${role}" role before submitting its questionnaire`, 'role_mismatch');
  }

  const result = validateAnswers(getRole(role).questionnaire, rawAnswers);
  if (!result.success) throw HttpError.badRequest('Some answers are invalid', { fields: result.errors });

  await profiles.saveRoleProfile(auth, role, result.data);
  return profiles.getMe(auth);
}
