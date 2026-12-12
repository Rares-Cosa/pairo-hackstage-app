import { Router } from 'express';
import { getAuth, requireAuth } from './auth.service';

/**
 * Sign-up / sign-in happen in the browser with supabase-js (email + password).
 * The server only verifies the resulting access token on every request.
 */
export const authRouter = Router();

// GET /api/auth/session → who does this token belong to?
authRouter.get('/session', requireAuth, (req, res) => {
  res.json({ user: getAuth(req).user });
});
