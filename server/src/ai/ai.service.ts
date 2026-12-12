/**
 * The ONLY place that talks to Claude. Prompts live in ./prompts, output
 * shapes in ./ai.schemas.ts. Feature modules call these functions.
 */
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { RoleProfile } from '@app/shared';
import type { z } from 'zod';
import { HttpError } from '../lib/http-error';
import { AI_DEFAULTS, getAnthropic, toHttpError } from './ai.client';
import { MatchRankingSchema, PitchDraftSchema, type MatchRanking, type PitchDraft } from './ai.schemas';
import { buildMatchRankingPrompt, MATCH_RANKING_SYSTEM } from './prompts/match-ranking.prompt';
import { buildPitchPrompt, PITCH_SYSTEM } from './prompts/pitch.prompt';

/** One structured-output request: returns data validated against `schema`. */
async function structuredCall<S extends z.ZodType>(system: string, prompt: string, schema: S): Promise<z.infer<S>> {
  let response;
  try {
    response = await getAnthropic().beta.messages.parse({
      model: AI_DEFAULTS.model,
      max_tokens: AI_DEFAULTS.max_tokens,
      // Server-side refusal fallback: if the model declines, the API retries on a fallback model.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: AI_DEFAULTS.effort, format: betaZodOutputFormat(schema) },
      system,
      messages: [{ role: 'user', content: prompt }],
    });
  } catch (err) {
    throw toHttpError(err);
  }

  if (response.stop_reason === 'refusal') throw new HttpError(502, 'The AI declined this request', 'ai_refusal');
  if (response.stop_reason === 'max_tokens') throw new HttpError(502, 'The AI response was cut off', 'ai_truncated');

  // Structured outputs already constrain the shape; validate again so bad data never reaches the DB.
  const result = schema.safeParse(response.parsed_output);
  if (!result.success) {
    throw new HttpError(502, 'The AI returned an unexpected format', 'ai_invalid_output', result.error.issues);
  }
  return result.data;
}

// --- Matching ---------------------------------------------------------------

export interface RankedMatch {
  candidateId: string;
  score: number;
  reason: string;
}

/** Drop unknown/duplicate refs, clamp scores to 0–100, sort best-first. Pure: unit-tested. */
export function normalizeRanking(ranking: MatchRanking, refToId: Map<string, string>, maxResults: number): RankedMatch[] {
  const seen = new Set<string>();
  const out: RankedMatch[] = [];
  for (const m of ranking.matches) {
    const candidateId = refToId.get(m.candidateRef.trim());
    const reason = m.reason.trim();
    if (!candidateId || seen.has(candidateId) || !reason) continue;
    seen.add(candidateId);
    out.push({ candidateId, score: Math.max(0, Math.min(100, Math.round(m.score))), reason });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, maxResults);
}

export async function rankMatches(seeker: RoleProfile, candidates: RoleProfile[], maxResults = 10): Promise<RankedMatch[]> {
  if (candidates.length === 0) return [];
  // Short refs ("c1") instead of UUIDs: fewer tokens and no risk of mangled ids.
  const refs = candidates.map((profile, i) => ({ ref: `c${i + 1}`, profile }));
  const refToId = new Map(refs.map((r) => [r.ref, r.profile.id]));

  const prompt = buildMatchRankingPrompt({ seeker, candidates: refs, maxResults });
  const ranking = await structuredCall(MATCH_RANKING_SYSTEM, prompt, MatchRankingSchema);
  return normalizeRanking(ranking, refToId, maxResults);
}

// --- Pitch ------------------------------------------------------------------

export async function draftPitch(input: {
  sender: RoleProfile;
  recipient: RoleProfile;
  match: { score: number; reason: string };
}): Promise<PitchDraft> {
  const draft = await structuredCall(PITCH_SYSTEM, buildPitchPrompt(input), PitchDraftSchema);
  return {
    subject: draft.subject.trim(),
    body: draft.body.trim(),
    keyPoints: draft.keyPoints.map((p) => p.trim()).filter(Boolean).slice(0, 5),
  };
}
