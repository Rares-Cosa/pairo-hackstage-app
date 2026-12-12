import type { Answers, Questionnaire } from '../questionnaire/types';
import type { RoleId } from './ids';

export interface RoleDefinition {
  id: RoleId;
  label: string;
  pluralLabel: string;
  /** One-liner on the "choose your role" screen. */
  tagline: string;
  /** How the AI should understand this kind of profile. */
  aiDescription: string;
  questionnaire: Questionnaire;
  /** Question whose answer is the profile's public name. */
  displayNameQuestionId: string;
  /** Roles this role gets matched against. */
  matchesWith: RoleId[];
  storage: {
    /** Postgres table holding this role's profiles (see supabase/schema.sql). */
    table: string;
    /** Extra key columns extracted from answers (answers are always stored as JSONB too). */
    toColumns: (answers: Answers) => Record<string, unknown>;
  };
}
