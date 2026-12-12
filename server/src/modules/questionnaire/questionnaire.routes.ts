import { ROLE_IDS } from '@app/shared';
import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../../lib/validate';
import { getAuth, requireAuth } from '../auth/auth.service';
import * as questionnaire from './questionnaire.service';

export const questionnaireRouter = Router();

const RoleParam = z.object({ role: z.enum(ROLE_IDS) });
// Field-level validation happens in the service against the role's questionnaire config.
const SubmitBody = z.object({ answers: z.record(z.string(), z.unknown()) });

// GET /api/questionnaires/:role → questionnaire config (public)
questionnaireRouter.get('/:role', (req, res) => {
  const { role } = parse(RoleParam, req.params);
  res.json(questionnaire.getQuestionnaire(role));
});

// POST /api/questionnaires/:role/answers { answers } → saves the role profile, returns MeResponse
questionnaireRouter.post('/:role/answers', requireAuth, async (req, res) => {
  const { role } = parse(RoleParam, req.params);
  const { answers } = parse(SubmitBody, req.body);
  res.json(await questionnaire.submitAnswers(getAuth(req), role, answers));
});
