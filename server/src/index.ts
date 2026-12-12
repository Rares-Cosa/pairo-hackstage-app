import { createApp } from './app';
import { env, isAnthropicConfigured, isSupabaseConfigured } from './config/env';

createApp().listen(env.PORT, () => {
  console.log(`[server] listening on http://localhost:${env.PORT}`);
  if (!isSupabaseConfigured) console.warn('[server] Supabase not configured: auth/data routes will return 503');
  if (!isAnthropicConfigured) console.warn('[server] ANTHROPIC_API_KEY not set: matching/pitch routes will return 503');
});
