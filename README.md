# hackstage-app

HackStage.ai 2026 project (theme: Entertainment 2.0, Brand Partnerships track): AI that matches creators with fitting brands and drafts the pitch.

Two-sided matching web app: **creators** and **businesses** sign up, answer a short click-based questionnaire, and Claude ranks their best matches with a fit score and a reason, then drafts a partnership pitch.

```
Login / Sign up → Choose role → Questionnaire → Dashboard → Matches (score + reason) → Match detail → Generate pitch
```

---

## Quick start

**Requirements:** Node 22+ and npm 10+, a free [Supabase](https://supabase.com) project, and a Claude API key.

```bash
npm install
cp server/.env.example server/.env    # then fill in the values
cp client/.env.example client/.env    # then fill in the values
npm run dev                           # starts server :3001 and client :5173
```

Open http://localhost:5173. To check the server, run `curl localhost:5173/api/health` (it goes through the Vite proxy).
The response shows which services are configured:

```json
{ "ok": true, "service": "app-server", "config": { "supabase": true, "anthropic": true } }
```

The server starts without keys, so you can work on the UI and `/api/health` right away. Routes that need a missing service return `503 not_configured`.

### Supabase setup (one time, about 5 minutes)

1. Create a project. Then, under **Project Settings → API**, copy the project URL, the `anon`/publishable key and the `service_role`/secret key.
2. Go to **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql), then run [`supabase/seed.sql`](supabase/seed.sql) to add 10 demo creators and 10 demo businesses. Both scripts are safe to re-run.
3. Go to **Authentication → Providers** and make sure Email is enabled. For the hackathon, turn off **Confirm email** so new accounts can sign in immediately.

### Environment variables

| File | Variable | Notes |
|---|---|---|
| `server/.env` | `SUPABASE_URL`, `SUPABASE_ANON_KEY` | From Project Settings → API |
| | `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Bypasses RLS. Used to read candidate profiles for matching |
| | `ANTHROPIC_API_KEY` | **Server only.** Get one at [platform.claude.com](https://platform.claude.com) |
| | `ANTHROPIC_MODEL` | Default `claude-sonnet-5-5` |
| | `PORT`, `CLIENT_ORIGIN`, `MATCH_CANDIDATE_LIMIT` | Defaults: 3001, http://localhost:5173, 40 |
| `client/.env` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Public values, shipped to the browser. Use the anon key only |
| | `VITE_API_URL` | Optional. Leave empty in dev (the Vite proxy forwards `/api`) |

`.env` files are git-ignored. Never commit them, and never put the service-role or Anthropic key in `client/.env`.

### Scripts (run from the repo root)

| Command | What it does |
|---|---|
| `npm run dev` | Server (tsx watch) and client (Vite) together |
| `npm run typecheck` | TypeScript check of shared, server and client |
| `npm test` | Unit tests (questionnaire validation, AI output normalisation) |
| `npm run build` | Production build of the client into `client/dist` |
| `npm run seed:generate` | Validates the demo profiles against the questionnaires and regenerates `supabase/seed.sql` |

---

## Folder structure

```
.
├── shared/                     # Code used by BOTH client and server (@app/shared)
│   └── src/
│       ├── questionnaire/
│       │   ├── types.ts        # Question / Questionnaire / Answers types
│       │   ├── options.ts      # Option lists shared across roles (platforms, regions, ...)
│       │   ├── validation.ts   # Builds zod schemas FROM a questionnaire config
│       │   └── describe.ts     # Answers → readable labels (used by UI and AI prompts)
│       ├── roles/
│       │   ├── ids.ts          # ROLE_IDS: the list of roles
│       │   ├── creator.ts      # Creator questionnaire + role definition
│       │   ├── business.ts     # Business questionnaire + role definition
│       │   └── index.ts        # ROLES registry
│       └── api.ts              # Request/response types: the HTTP contract
│
├── server/                     # Express + TypeScript API (@app/server)
│   └── src/
│       ├── index.ts / app.ts   # Entry point, route wiring, /api/health
│       ├── config/env.ts       # Env parsing (zod). The server boots without keys
│       ├── lib/                # HttpError, Supabase clients, validation helper
│       ├── middleware/         # Error handler (JSON errors everywhere)
│       ├── modules/            # One folder per feature: *.routes.ts / *.service.ts / *.types.ts
│       │   ├── auth/           # Bearer token verification (requireAuth), GET /session
│       │   ├── profiles/       # Role selection, role profiles, candidate lookup
│       │   ├── questionnaire/  # Serve configs, validate and save answers
│       │   ├── matching/       # Find / list / get matches
│       │   └── pitch/          # Generate / list pitches for a match
│       ├── ai/                 # The ONLY code that talks to Claude
│       │   ├── ai.client.ts    # SDK client, model settings, error mapping
│       │   ├── ai.service.ts   # rankMatches(), draftPitch()
│       │   ├── ai.schemas.ts   # zod schemas for Claude's structured JSON output
│       │   └── prompts/        # Prompt text, one file per task
│       └── scripts/            # Seed data + seed.sql generator
│
├── client/                     # React + Vite + Tailwind (@app/client)
│   └── src/
│       ├── App.tsx             # Routes
│       ├── auth/               # AuthProvider (Supabase session + /me), route guards
│       ├── lib/                # api.ts (typed API client), supabase.ts (auth only)
│       ├── components/
│       │   ├── questionnaire/  # The ONE generic <Questionnaire> plus a renderer per question type
│       │   ├── ui.tsx          # Small UI kit (Button, Card, ...): restyle here later
│       │   └── ...
│       └── pages/              # One file per screen
│
└── supabase/
    ├── schema.sql              # Tables, indexes, RLS policies, grants
    └── seed.sql                # GENERATED: 10 fictional creators and 10 fictional businesses
```

### How a request flows

1. The browser signs in with Supabase Auth (email and password) using the **anon** key. That is the only thing the browser does with Supabase.
2. Every API call sends `Authorization: Bearer <supabase access token>`. `requireAuth` verifies the token and attaches `req.auth`: the user, plus a Supabase client **acting as that user**.
3. Services read and write the user's own rows through that client, so **Postgres RLS applies**.
4. Matching uses the **service-role** client in exactly two places: listing candidate profiles and looking candidates up by id. These are other users' rows (or demo rows), and RLS would hide them.
5. `ai.service.ts` sends both profiles to Claude using structured outputs (a JSON schema built from zod), validates the result again with zod, drops unknown candidates, clamps scores and stores the result.

### API

| Method & path | Auth | Description |
|---|---|---|
| `GET /api/health` | – | Liveness, plus which services are configured |
| `GET /api/auth/session` | ✓ | Who the token belongs to |
| `GET /api/profiles/me` | ✓ | `{ user, role, profile }` (`profile` stays null until the questionnaire is done) |
| `PUT /api/profiles/me/role` | ✓ | `{ role }`. Can be changed until onboarding is finished |
| `GET /api/questionnaires/:role` | – | Questionnaire config |
| `POST /api/questionnaires/:role/answers` | ✓ | `{ answers }`, validated against the config, saves the role profile |
| `POST /api/matches/find` | ✓ | Runs Claude matching and returns the updated list |
| `GET /api/matches` | ✓ | Saved matches, best first |
| `GET /api/matches/:id` | ✓ | Match, candidate profile and pitches |
| `POST /api/matches/:id/pitches` | ✓ | Claude drafts a new pitch |
| `GET /api/matches/:id/pitches` | ✓ | Pitches for a match |

Errors always look like `{ "error": { "message", "code", "details?" } }`.

---

## How to add a new role (example: `videographer`)

Roles are data. A new role needs **no changes** to the Questionnaire component, the routes, the matching logic or the pages.

1. **Register the id:** add `'videographer'` to `ROLE_IDS` in [`shared/src/roles/ids.ts`](shared/src/roles/ids.ts).
2. **Write the config:** create `shared/src/roles/videographer.ts` and export:
   - `videographerQuestionnaire`: questions of type `text` / `single` / `multi` / `range`. Reuse lists from `options.ts` where both sides should be comparable. Include a `display_name` text question.
   - `videographerRole: RoleDefinition`: `label`, `tagline`, `aiDescription` (how Claude should understand this kind of profile), `matchesWith` (for example `['creator', 'business']`) and `storage` (`table` plus `toColumns(answers)` for any key columns you want).
3. **Add it to the registry:** add `videographer: videographerRole` to `ROLES` in [`shared/src/roles/index.ts`](shared/src/roles/index.ts). TypeScript reports an error until you do.
4. **Create the table:** in [`supabase/schema.sql`](supabase/schema.sql), copy the `business_profiles` block (table, trigger, RLS policies, grants), rename it to `videographer_profiles` and adjust the key columns. Keep the common columns: `id, user_id, display_name, answers, is_demo, created_at, updated_at`.
5. **Let other roles find it (optional):** add `'videographer'` to their `matchesWith`.
6. **Seed it (optional):** add demo profiles in `server/src/scripts/seed-data.ts`, then run `npm run seed:generate`.

The role picker, the questionnaire, server-side validation, the profile summary and the match cards all pick up the new role automatically. If the new role changes what a good match means, update the ranking guidance in `server/src/ai/prompts/match-ranking.prompt.ts`.

**Add or change a question:** edit the role's config file. Validation on both client and server follows automatically. Never rename a question `id` after real users have answered it.
**Add a question type:** add it to the `Question` union in `shared/src/questionnaire/types.ts`, handle it in `validation.ts` and `describe.ts`, then add a renderer to `QUESTION_RENDERERS` in `client/src/components/questionnaire/renderers.tsx`. TypeScript reports every place you missed.

---

## Notes and next steps

- **Matching scale:** each "Find matches" call sends up to `MATCH_CANDIDATE_LIMIT` candidates to Claude in one request. To scale further, pre-filter in SQL first (GIN indexes on `platforms` and `content_types` already exist), then let Claude rank the shortlist.
- **Re-running matching** updates the score and reason of existing matches (upsert) and keeps their pitches.
- **Refusals:** AI calls enable the server-side refusal fallback (beta `server-side-fallback-2026-07-01`, `fallbacks: "default"`). If Claude still declines, the API returns `502 ai_refusal`.
- **Not done yet:** rate limiting on the AI endpoints, editing a role after onboarding, messaging between users, and deployment config.

---

## AI tools and open-source libraries used

### AI tools
- **Claude Code** (Anthropic, model Claude Opus 5.5): generated the initial project skeleton (architecture, code, SQL, docs).
- **Claude API** (Anthropic, model `claude-sonnet-5-5`), via the official `@anthropic-ai/sdk`: ranks matches and drafts pitches inside the product, using structured JSON outputs.

### Services
- **Supabase**: authentication (email and password) and Postgres database with Row Level Security.

### Open-source libraries

| Library | Used for | License |
|---|---|---|
| [React](https://react.dev) / react-dom | UI | MIT |
| [React Router](https://reactrouter.com) | Client routing | MIT |
| [Vite](https://vite.dev) + @vitejs/plugin-react | Dev server and build | MIT |
| [Tailwind CSS](https://tailwindcss.com) + @tailwindcss/vite | Styling | MIT |
| [Express](https://expressjs.com) | HTTP server | MIT |
| [cors](https://github.com/expressjs/cors) | CORS middleware | MIT |
| [dotenv](https://github.com/motdotla/dotenv) | Loading `.env` | BSD-2-Clause |
| [Zod](https://zod.dev) | Validation (questionnaires, requests, AI output) | MIT |
| [@supabase/supabase-js](https://github.com/supabase/supabase-js) | Supabase client | MIT |
| [@anthropic-ai/sdk](https://github.com/anthropics/anthropic-sdk-typescript) | Claude API client | Apache-2.0 |
| [TypeScript](https://www.typescriptlang.org) | Types | Apache-2.0 |
| [tsx](https://tsx.is) | Running TypeScript on the server and in tests | MIT |
| [concurrently](https://github.com/open-cli-tools/concurrently) | Running client and server together | MIT |

## License

MIT, see [LICENSE](LICENSE).
