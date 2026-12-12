import { ROLE_IDS, type SetRoleRequest } from '@app/shared';
import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../../lib/validate';
import { getAuth, requireAuth } from '../auth/auth.service';
import * as profiles from './profiles.service';

export const profilesRouter = Router();
profilesRouter.use(requireAuth);

const SetRoleBody = z.object({ role: z.enum(ROLE_IDS) }) satisfies z.ZodType<SetRoleRequest>;

// GET /api/profiles/me → user, role, role profile
profilesRouter.get('/me', async (req, res) => {
  res.json(await profiles.getMe(getAuth(req)));
});

// PUT /api/profiles/me/role { role }
profilesRouter.put('/me/role', async (req, res) => {
  const { role } = parse(SetRoleBody, req.body);
  res.json(await profiles.setRole(getAuth(req), role));
});
