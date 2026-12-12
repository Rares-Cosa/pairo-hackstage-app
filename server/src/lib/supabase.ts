import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '../config/env';
import { HttpError } from './http-error';

const serverAuthOptions = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };

let adminClient: SupabaseClient | null = null;

/**
 * Service-role client: BYPASSES RLS. Use only for trusted cross-user reads
 * (verifying tokens, reading candidate profiles for matching). Never return
 * raw rows from it without deciding what is safe to expose.
 */
export function getAdminClient(): SupabaseClient {
  if (!isSupabaseConfigured) throw HttpError.notConfigured('Supabase');
  adminClient ??= createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, { auth: serverAuthOptions });
  return adminClient;
}

/** Client that acts AS the signed-in user, so Postgres RLS policies apply. Use for the user's own data. */
export function getUserClient(accessToken: string): SupabaseClient {
  if (!isSupabaseConfigured) throw HttpError.notConfigured('Supabase');
  return createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!, {
    auth: serverAuthOptions,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
