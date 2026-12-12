import type { Request, RequestHandler } from 'express';
import { HttpError } from '../../lib/http-error';
import { getAdminClient, getUserClient } from '../../lib/supabase';
import type { AuthContext, AuthUser } from './auth.types';

/** Verify a Supabase access token and return the user it belongs to. */
export async function verifyAccessToken(token: string): Promise<AuthUser> {
  const { data, error } = await getAdminClient().auth.getUser(token);
  if (error || !data.user) throw HttpError.unauthorized('Invalid or expired session');
  return { id: data.user.id, email: data.user.email ?? null };
}

/** Middleware: requires `Authorization: Bearer <supabase access token>` and sets req.auth. */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  if (!token) throw HttpError.unauthorized('Missing bearer token');

  const user = await verifyAccessToken(token);
  req.auth = { user, token, db: getUserClient(token) };
  next();
};

/** Read the auth context inside a route protected by requireAuth. */
export function getAuth(req: Request): AuthContext {
  if (!req.auth) throw new Error('getAuth() used on a route without requireAuth');
  return req.auth;
}
