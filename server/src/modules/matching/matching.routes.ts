import type { MatchDetail, MatchListResponse } from '@app/shared';
import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../../lib/validate';
import { getAuth, requireAuth } from '../auth/auth.service';
import { listPitches } from '../pitch/pitch.service';
import * as matching from './matching.service';

export const matchingRouter = Router();
matchingRouter.use(requireAuth);

const IdParam = z.object({ id: z.uuid() });

// POST /api/matches/find → run AI matching, returns the updated list
matchingRouter.post('/find', async (req, res) => {
  const body: MatchListResponse = { matches: await matching.findMatches(getAuth(req)) };
  res.json(body);
});

// GET /api/matches → saved matches, best first
matchingRouter.get('/', async (req, res) => {
  const body: MatchListResponse = { matches: await matching.listMatches(getAuth(req)) };
  res.json(body);
});

// GET /api/matches/:id → one match with its candidate profile and pitches
matchingRouter.get('/:id', async (req, res) => {
  const { id } = parse(IdParam, req.params);
  const auth = getAuth(req);
  const [match, pitches] = await Promise.all([matching.getMatch(auth, id), listPitches(auth, id)]);
  const body: MatchDetail = { ...match, pitches };
  res.json(body);
});
