import type { Answers, RoleId } from '@app/shared';

/** Row of the `profiles` table: one per user, holds the chosen role. */
export interface ProfileRow {
  id: string;
  role: RoleId | null;
  created_at: string;
  updated_at: string;
}

/** Common columns of every role table (creator_profiles, business_profiles, ...). */
export interface RoleProfileRow {
  id: string;
  user_id: string | null;
  display_name: string;
  answers: Answers;
  is_demo: boolean;
  updated_at: string;
}

export const ROLE_PROFILE_COLUMNS = 'id, user_id, display_name, answers, is_demo, updated_at';
