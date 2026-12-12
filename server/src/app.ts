import type { HealthResponse } from '@app/shared';
import cors from 'cors';
import express from 'express';
import { env, isAnthropicConfigured, isSupabaseConfigured } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { authRouter } from './modules/auth/auth.routes';
import { matchingRouter } from './modules/matching/matching.routes';
import { pitchRouter } from './modules/pitch/pitch.routes';
import { profilesRouter } from './modules/profiles/profiles.routes';
import { questionnaireRouter } from './modules/questionnaire/questionnaire.routes';

export function createApp() {
  const app = express();
  app.use(cors({ origin: env.CLIENT_ORIGIN }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    const body: HealthResponse = {
      ok: true,
      service: 'app-server',
      time: new Date().toISOString(),
      config: { supabase: isSupabaseConfigured, anthropic: isAnthropicConfigured },
    };
    res.json(body);
  });

  // Feature modules
  app.use('/api/auth', authRouter);
  app.use('/api/profiles', profilesRouter);
  app.use('/api/questionnaires', questionnaireRouter);
  app.use('/api/matches/:matchId/pitches', pitchRouter);
  app.use('/api/matches', matchingRouter);

  app.use('/api', notFoundHandler);
  app.use(errorHandler);
  return app;
}
