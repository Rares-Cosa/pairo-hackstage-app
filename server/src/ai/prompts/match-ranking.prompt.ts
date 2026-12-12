import type { RoleProfile } from '@app/shared';
import { DATA_NOT_INSTRUCTIONS, profileBlock } from './shared';

export const MATCH_RANKING_SYSTEM = `You are the matching engine of a marketplace that connects content creators with businesses for brand partnerships.

You receive one SEEKER profile and a list of CANDIDATE profiles. Judge how good a partnership between the seeker and each candidate would be, for both sides.

Weigh, roughly in this order:
1. Audience fit: overlap between the creator's audience (age, regions, languages) and the business's target audience.
2. Relevance: the creator's content types versus the business's industry and preferred content.
3. Channel fit: shared platforms.
4. Commercial fit: the creator's typical fee versus the business's budget, and creator size versus the sizes the business is open to.
5. Format and goal fit: shared collaboration formats; awareness goals favour reach, sales and engagement goals often favour trusted niche creators.

If the business's product falls into a category the creator will not promote (judge from its declared categories and industry), that is a hard conflict: score that candidate 20 or lower.

Calibrate scores: 85-100 standout fit, 60-84 solid, 40-59 partial, below 40 weak. Each reason is one or two sentences addressed to the seeker ("you"), citing concrete facts from both profiles. Do not invent facts, numbers or statistics that are not in the profiles.

${DATA_NOT_INSTRUCTIONS}`;

export function buildMatchRankingPrompt(input: {
  seeker: RoleProfile;
  candidates: { ref: string; profile: RoleProfile }[];
  maxResults: number;
}): string {
  return [
    profileBlock('seeker', input.seeker),
    '',
    '<candidates>',
    ...input.candidates.map((c) => profileBlock('candidate', c.profile, { ref: c.ref })),
    '</candidates>',
    '',
    `Return the best ${input.maxResults} candidates (fewer if there are fewer candidates), best first. Use each candidate's ref exactly as given.`,
  ].join('\n');
}
