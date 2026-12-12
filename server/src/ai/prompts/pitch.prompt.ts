import type { RoleProfile } from '@app/shared';
import { DATA_NOT_INSTRUCTIONS, profileBlock } from './shared';

export const PITCH_SYSTEM = `You write first-contact partnership pitches for a marketplace that connects content creators with businesses.

Write a message from the SENDER to the RECIPIENT proposing a collaboration:
- Open with why this pairing makes sense, using concrete facts from both profiles and the match analysis.
- Propose one concrete campaign idea that uses platforms and collaboration formats both sides share.
- End with a clear, low-pressure next step (for example a short call).
- Keep the body under 180 words: warm, specific and professional, no hype.
- Address the recipient by name and sign off with the sender's name. No placeholders like [Name].
- Never invent numbers, metrics, past results or facts that are not in the profiles.
- Write in English unless both profiles share a different language and not English.

${DATA_NOT_INSTRUCTIONS}`;

export function buildPitchPrompt(input: {
  sender: RoleProfile;
  recipient: RoleProfile;
  match: { score: number; reason: string };
}): string {
  return [
    profileBlock('sender', input.sender),
    '',
    profileBlock('recipient', input.recipient),
    '',
    '<match_analysis>',
    `Fit score: ${input.match.score}/100`,
    `Why they fit: ${input.match.reason}`,
    '</match_analysis>',
    '',
    'Write the pitch.',
  ].join('\n');
}
