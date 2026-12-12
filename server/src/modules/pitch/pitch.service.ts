import type { Pitch } from '@app/shared';
import { draftPitch } from '../../ai/ai.service';
import { HttpError } from '../../lib/http-error';
import type { AuthContext } from '../auth/auth.types';
import { getMatch, requireOnboardedProfile } from '../matching/matching.service';
import { PITCH_COLUMNS, type PitchRow } from './pitch.types';

function toPitch(row: PitchRow): Pitch {
  return {
    id: row.id,
    matchId: row.match_id,
    subject: row.subject,
    body: row.body,
    keyPoints: row.key_points ?? [],
    createdAt: row.created_at,
  };
}

export async function listPitches(auth: AuthContext, matchId: string): Promise<Pitch[]> {
  const { data, error } = await auth.db
    .from('pitches')
    .select(PITCH_COLUMNS)
    .eq('match_id', matchId)
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false })
    .returns<PitchRow[]>();
  if (error) throw new HttpError(500, `Database error: ${error.message}`, 'db_error');
  return (data ?? []).map(toPitch);
}

/** Draft a pitch from the user to the match's candidate with Claude, and store it. */
export async function generatePitch(auth: AuthContext, matchId: string): Promise<Pitch> {
  const [sender, match] = await Promise.all([requireOnboardedProfile(auth), getMatch(auth, matchId)]);
  const draft = await draftPitch({ sender, recipient: match.candidate, match });

  const { data, error } = await auth.db
    .from('pitches')
    .insert({ user_id: auth.user.id, match_id: match.id, subject: draft.subject, body: draft.body, key_points: draft.keyPoints })
    .select(PITCH_COLUMNS)
    .single<PitchRow>();
  if (error) throw new HttpError(500, `Database error: ${error.message}`, 'db_error');
  return toPitch(data);
}
