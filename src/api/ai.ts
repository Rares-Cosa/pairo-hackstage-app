import Anthropic from "@anthropic-ai/sdk";

/** The one model the app uses. Change it here only. */
export const MODEL = "claude-opus-5-5";

let client: Anthropic | undefined;

/**
 * Server-side Claude client. Credentials come from the environment:
 * ANTHROPIC_API_KEY in .env, or an `ant auth login` profile. Never import this in client components.
 */
export function getClaude(): Anthropic {
  client ??= new Anthropic();
  return client;
}
