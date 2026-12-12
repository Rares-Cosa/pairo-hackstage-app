import type { Questionnaire, RoleId } from '@app/shared';

export interface QuestionnaireResponse {
  role: RoleId;
  questionnaire: Questionnaire;
}
