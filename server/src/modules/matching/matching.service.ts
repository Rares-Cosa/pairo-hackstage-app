import { getRole, isRoleId, type Match, type RoleProfile } from '@app/shared';
import { rankMatches } from '../../ai/ai.service';
import { env } from '../../config/env';
import { HttpError } from '../../lib/http-error';
import type { AuthContext } from '../auth/auth.types';
import * as profiles from '../profiles/profiles.service';
import { MATCH_COLUMNS, type MatchRow } from './matching.types';

const MAX_RESULTS = 10;

/** The signed-in user's completed role profile, or a 409 telling them to finish onboarding. */
export async function requireOnboardedProfile(auth: AuthContext): Promise<RoleProfile> {
  const me = await profiles.getMe(auth);
  if (!me.profile) throw HttpError.conflict('Finish onboarding first', 'not_onboarded');
  return me.profile;
}

/** Attach candidate profiles to match rows; rows whose candidate no longer exists are dropped. */
async function hydrate(rows: MatchRow[]): Promise<Match[]> {
  const valid = rows.filter((r) => isRoleId(r.candidate_role));
  const candidates = await profiles.getRoleProfilesByIds(
    valid.map((r) => ({ role: r.candidate_role, id: r.candidate_profile_id })),
  );
  return valid.flatMap((r) => {
    const candidate = candidates.get(r.candidate_profile_id);
    return candidate ? [{ id: r.id, score: r.score, reason: r.reason, candidate, createdAt: r.created_at }] : [];
  });
}

/** Ask Claude to rank candidates for the user, store the results, return the user's match list. */
export async function findMatches(auth: AuthContext): Promise<Match[]> {
  const seeker = await requireOnboardedProfile(auth);
  const role = getRole(seeker.role);

  const candidates = await profiles.listCandidates(role.matchesWith, auth.user.id, env.MATCH_CANDIDATE_LIMIT);
  const ranked = await rankMatches(seeker, candidates, MAX_RESULTS);
  const byId = new Map(candidates.map((c) => [c.id, c]));

  if (ranked.length > 0) {
    const { error } = await auth.db.from('matches').upsert(
      ranked.map((m) => ({
        user_id: auth.user.id,
        candidate_role: byId.get(m.candidateId)!.role,
        candidate_profile_id: m.candidateId,
        score: m.score,
        reason: m.reason,
      })),
      { onConflict: 'user_id,candidate_role,candidate_profile_id' },
    );
    if (error) throw new HttpError(500, `Database error: ${error.message}`, 'db_error');
  }
  return listMatches(auth);
}

export async function listMatches(auth: AuthContext): Promise<Match[]> {
  const { data, error } = await auth.db
    .from('matches')
    .select(MATCH_COLUMNS)
    .eq('user_id', auth.user.id)
    .order('score', { ascending: false })
    .returns<MatchRow[]>();
  if (error) throw new HttpError(500, `Database error: ${error.message}`, 'db_error');
  return hydrate(data ?? []);
}

export async function getMatch(auth: AuthContext, matchId: string): Promise<Match> {
  const { data, error } = await auth.db
    .from('matches')
    .select(MATCH_COLUMNS)
    .eq('id', matchId)
    .eq('user_id', auth.user.id)
    .maybeSingle<MatchRow>();
  if (error) throw new HttpError(500, `Database error: ${error.message}`, 'db_error');
  const [match] = data ? await hydrate([data]) : [];
  if (!match) throw HttpError.notFound('Match not found');
  return match;
}
