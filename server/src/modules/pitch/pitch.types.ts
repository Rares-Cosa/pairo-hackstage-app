/** Row of the `pitches` table. */
export interface PitchRow {
  id: string;
  user_id: string;
  match_id: string;
  subject: string;
  body: string;
  key_points: string[];
  created_at: string;
}

export const PITCH_COLUMNS = 'id, user_id, match_id, subject, body, key_points, created_at';
