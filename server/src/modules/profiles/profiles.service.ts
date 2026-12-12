import { getRole, isRoleId, type Answers, type MeResponse, type RoleId, type RoleProfile } from '@app/shared';
import type { SupabaseClient } from '@supabase/supabase-js';
import { HttpError } from '../../lib/http-error';
import { getAdminClient } from '../../lib/supabase';
import type { AuthContext } from '../auth/auth.types';
import { ROLE_PROFILE_COLUMNS, type ProfileRow, type RoleProfileRow } from './profiles.types';

function toRoleProfile(role: RoleId, row: RoleProfileRow): RoleProfile {
  return {
    id: row.id,
    role,
    displayName: row.display_name,
    answers: row.answers ?? {},
    isDemo: row.is_demo,
    updatedAt: row.updated_at,
  };
}

function dbError(error: { message: string }): HttpError {
  return new HttpError(500, `Database error: ${error.message}`, 'db_error');
}

async function getRoleProfileForUser(db: SupabaseClient, role: RoleId, userId: string): Promise<RoleProfile | null> {
  const { data, error } = await db
    .from(getRole(role).storage.table)
    .select(ROLE_PROFILE_COLUMNS)
    .eq('user_id', userId)
    .maybeSingle<RoleProfileRow>();
  if (error) throw dbError(error);
  return data ? toRoleProfile(role, data) : null;
}

/** The signed-in user's role + role profile (null until onboarding is done). */
export async function getMe(auth: AuthContext): Promise<MeResponse> {
  const { data, error } = await auth.db
    .from('profiles')
    .select('id, role, created_at, updated_at')
    .eq('id', auth.user.id)
    .maybeSingle<ProfileRow>();
  if (error) throw dbError(error);

  const role = data?.role && isRoleId(data.role) ? data.role : null;
  const profile = role ? await getRoleProfileForUser(auth.db, role, auth.user.id) : null;
  return { user: auth.user, role, profile };
}

/** Pick (or change, before onboarding is finished) the user's role. */
export async function setRole(auth: AuthContext, role: RoleId): Promise<MeResponse> {
  const me = await getMe(auth);
  if (me.role && me.role !== role && me.profile) {
    throw HttpError.conflict('You already completed onboarding with another role', 'role_locked');
  }
  const { error } = await auth.db.from('profiles').upsert({ id: auth.user.id, role }, { onConflict: 'id' });
  if (error) throw dbError(error);
  return getMe(auth);
}

/** Insert or update the user's role profile from VALIDATED answers. */
export async function saveRoleProfile(auth: AuthContext, role: RoleId, answers: Answers): Promise<RoleProfile> {
  const def = getRole(role);
  const displayName = String(answers[def.displayNameQuestionId] ?? '').trim();
  const { data, error } = await auth.db
    .from(def.storage.table)
    .upsert(
      { user_id: auth.user.id, display_name: displayName, answers, ...def.storage.toColumns(answers) },
      { onConflict: 'user_id' },
    )
    .select(ROLE_PROFILE_COLUMNS)
    .single<RoleProfileRow>();
  if (error) throw dbError(error);
  return toRoleProfile(role, data);
}

// --- Cross-user reads (service role). Used by matching only. ---------------

/** Candidate profiles of the given roles, excluding the requesting user. */
export async function listCandidates(roles: RoleId[], excludeUserId: string, limit: number): Promise<RoleProfile[]> {
  const admin = getAdminClient();
  const perRole = Math.max(1, Math.ceil(limit / Math.max(roles.length, 1)));
  const results = await Promise.all(
    roles.map(async (role) => {
      const { data, error } = await admin
        .from(getRole(role).storage.table)
        .select(ROLE_PROFILE_COLUMNS)
        .order('updated_at', { ascending: false })
        .limit(perRole + 1)
        .returns<RoleProfileRow[]>();
      if (error) throw dbError(error);
      return (data ?? []).filter((r) => r.user_id !== excludeUserId).slice(0, perRole).map((r) => toRoleProfile(role, r));
    }),
  );
  return results.flat();
}

/** Fetch role profiles by id, grouped by role (polymorphic lookup). */
export async function getRoleProfilesByIds(refs: { role: RoleId; id: string }[]): Promise<Map<string, RoleProfile>> {
  const admin = getAdminClient();
  const byRole = new Map<RoleId, string[]>();
  for (const ref of refs) byRole.set(ref.role, [...(byRole.get(ref.role) ?? []), ref.id]);

  const found = new Map<string, RoleProfile>();
  await Promise.all(
    [...byRole].map(async ([role, ids]) => {
      const { data, error } = await admin
        .from(getRole(role).storage.table)
        .select(ROLE_PROFILE_COLUMNS)
        .in('id', ids)
        .returns<RoleProfileRow[]>();
      if (error) throw dbError(error);
      for (const row of data ?? []) found.set(row.id, toRoleProfile(role, row));
    }),
  );
  return found;
}
