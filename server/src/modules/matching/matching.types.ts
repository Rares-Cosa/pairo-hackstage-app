import type { RoleId } from '@app/shared';

/** Row of the `matches` table. Candidate is polymorphic: (candidate_role, candidate_profile_id). */
export interface MatchRow {
  id: string;
  user_id: string;
  candidate_role: RoleId;
  candidate_profile_id: string;
  score: number;
  reason: string;
  created_at: string;
}

export const MATCH_COLUMNS = 'id, user_id, candidate_role, candidate_profile_id, score, reason, created_at';
