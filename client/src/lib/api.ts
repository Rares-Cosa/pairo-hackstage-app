import type {
  Answers,
  ApiErrorBody,
  HealthResponse,
  MatchDetail,
  MatchListResponse,
  MeResponse,
  Pitch,
  RoleId,
  SetRoleRequest,
  SubmitAnswersRequest,
} from '@app/shared';
import { supabase } from './supabase';

const API_BASE = `${(import.meta.env.VITE_API_URL as string | undefined) ?? ''}/api`;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}

async function request<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (session) headers.Authorization = `Bearer ${session.access_token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is it running?', 'network_error');
  }

  const json = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const err = (json as ApiErrorBody | null)?.error;
    throw new ApiError(res.status, err?.message ?? `Request failed (${res.status})`, err?.code ?? 'http_error', err?.details);
  }
  return json as T;
}

/** Typed API client. One function per endpoint. */
export const api = {
  health: () => request<HealthResponse>('GET', '/health'),

  me: () => request<MeResponse>('GET', '/profiles/me'),
  setRole: (role: RoleId) => request<MeResponse>('PUT', '/profiles/me/role', { role } satisfies SetRoleRequest),

  submitAnswers: (role: RoleId, answers: Answers) =>
    request<MeResponse>('POST', `/questionnaires/${role}/answers`, { answers } satisfies SubmitAnswersRequest),

  findMatches: () => request<MatchListResponse>('POST', '/matches/find'),
  listMatches: () => request<MatchListResponse>('GET', '/matches'),
  getMatch: (id: string) => request<MatchDetail>('GET', `/matches/${id}`),

  generatePitch: (matchId: string) => request<Pitch>('POST', `/matches/${matchId}/pitches`),
};

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong';
}
