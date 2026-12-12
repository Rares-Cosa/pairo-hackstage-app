import { z } from 'zod';

/**
 * Shapes Claude must return (enforced via structured outputs, then re-validated here).
 * Numeric bounds are not expressible in structured-output schemas, so scores are
 * clamped in code (see normalizeRanking in ai.service.ts).
 */
export const MatchRankingSchema = z.object({
  matches: z.array(
    z.object({
      candidateRef: z.string().describe('The ref of the candidate exactly as given, e.g. "c3"'),
      score: z.number().describe('Fit score from 0 to 100'),
      reason: z.string().describe('One or two sentences, addressed to the seeker, citing concrete profile facts'),
    }),
  ),
});
export type MatchRanking = z.infer<typeof MatchRankingSchema>;

export const PitchDraftSchema = z.object({
  subject: z.string().describe('Short subject line'),
  body: z.string().describe('The message body, plain text with paragraphs separated by blank lines'),
  keyPoints: z.array(z.string()).describe('3 short bullets summarising the proposal for the sender'),
});
export type PitchDraft = z.infer<typeof PitchDraftSchema>;
