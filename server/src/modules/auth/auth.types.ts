import type { SupabaseClient } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email: string | null;
}

export interface AuthContext {
  user: AuthUser;
  /** The user's Supabase access token (JWT). */
  token: string;
  /** Supabase client acting as this user — RLS applies. */
  db: SupabaseClient;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}
