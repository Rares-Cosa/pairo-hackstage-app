import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../../lib/validate';
import { getAuth, requireAuth } from '../auth/auth.service';
import * as pitch from './pitch.service';

/** Mounted at /api/matches/:matchId/pitches */
export const pitchRouter = Router({ mergeParams: true });
pitchRouter.use(requireAuth);

const Params = z.object({ matchId: z.uuid() });

// GET /api/matches/:matchId/pitches
pitchRouter.get('/', async (req, res) => {
  const { matchId } = parse(Params, req.params);
  res.json({ pitches: await pitch.listPitches(getAuth(req), matchId) });
});

// POST /api/matches/:matchId/pitches → generate a new pitch with Claude
pitchRouter.post('/', async (req, res) => {
  const { matchId } = parse(Params, req.params);
  res.status(201).json(await pitch.generatePitch(getAuth(req), matchId));
});
