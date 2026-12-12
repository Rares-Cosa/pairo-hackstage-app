import Anthropic from '@anthropic-ai/sdk';
import { env, isAnthropicConfigured } from '../config/env';
import { HttpError } from '../lib/http-error';

let client: Anthropic | null = null;

/** Lazily created so the server can boot (and /api/health works) without a key. */
export function getAnthropic(): Anthropic {
  if (!isAnthropicConfigured) throw HttpError.notConfigured('Claude API');
  client ??= new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return client;
}

/** Shared request settings for every AI call. */
export const AI_DEFAULTS = {
  model: env.ANTHROPIC_MODEL,
  max_tokens: 16000,
  /** Ranking/pitching need judgment but not deep reasoning; medium keeps latency demo-friendly. */
  effort: 'medium' as const,
};

/** Map SDK errors to HTTP errors the client can show. */
export function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;
  if (err instanceof Anthropic.AuthenticationError) return new HttpError(503, 'The Claude API key is invalid', 'ai_auth');
  if (err instanceof Anthropic.RateLimitError) return new HttpError(429, 'AI is busy, try again in a moment', 'ai_rate_limited');
  if (err instanceof Anthropic.BadRequestError) return new HttpError(502, `AI request rejected: ${err.message}`, 'ai_bad_request');
  if (err instanceof Anthropic.APIConnectionError) return new HttpError(502, 'Could not reach the Claude API', 'ai_unreachable');
  if (err instanceof Anthropic.APIError) return new HttpError(502, `AI error: ${err.message}`, 'ai_error');
  return new HttpError(500, 'Unexpected AI error', 'ai_unexpected');
}
