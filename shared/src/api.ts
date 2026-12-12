/**
 * Request/response shapes shared by client and server.
 * Keep these the single source of truth for the HTTP contract.
 */
import type { Answers } from './questionnaire/types';
import type { RoleId } from './roles/ids';

export interface HealthResponse {
  ok: true;
  service: string;
  time: string;
  config: { supabase: boolean; anthropic: boolean };
}

export interface ApiErrorBody {
  error: { message: string; code: string; details?: unknown };
}

/** A role-specific profile (row of creator_profiles / business_profiles / ...). */
export interface RoleProfile {
  id: string;
  role: RoleId;
  displayName: string;
  answers: Answers;
  isDemo: boolean;
  updatedAt: string;
}

export interface MeResponse {
  user: { id: string; email: string | null };
  role: RoleId | null;
  profile: RoleProfile | null;
}

export interface SetRoleRequest {
  role: RoleId;
}

export interface SubmitAnswersRequest {
  answers: Answers;
}

export interface Match {
  id: string;
  score: number;
  reason: string;
  candidate: RoleProfile;
  createdAt: string;
}

export interface Pitch {
  id: string;
  matchId: string;
  subject: string;
  body: string;
  keyPoints: string[];
  createdAt: string;
}

export interface MatchDetail extends Match {
  pitches: Pitch[];
}

export interface MatchListResponse {
  matches: Match[];
}
