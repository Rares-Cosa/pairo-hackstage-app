# 03 — Status by branch and by feature (12.12.2026, evening)

Branch names below are ours; in Rareș's repo each one appears as `rafael/<name>` (our `main` appears as **`rafael/app`**). The mirror is pushed automatically every ~2 minutes, without force.

## Branches

| Branch (yours: `rafael/…`) | State | What it holds |
|---|---|---|
| `main` → `rafael/app` | **integrated, green** (last recorded: typecheck + lint clean, 164 tests) | Contract v3 + modules M1–M12 shapes, docs, schema 0001–0006, seed, passwordless login, onboarding (5 roles), landing at `/`, login at `/intra`, business home `/afacere`, brief `/brief`, matches `/potriviri/[briefId]` |
| `api` | 4 commits **not yet merged** into main | `POST /api/matches` (instant matching for 4 roles + style fit), offers (create/list/status), reviews, tracking link `/api/track/[slug]`, notifications, `/api/style/fit`, Plan B recording kinds, migration 0007 |
| `ui` | 4 commits not yet merged + 3 uncommitted files | Campaign screen (AI budget split, parallel AI threads, approve all), offers list, offer with simulated payment steps, pre-post check, collaboration KPI card (cost per sale first) + 7-day chart; signed-out users → `/intra` |
| `onboarding` | 1 commit not yet merged | Onboarding follows the app's mock switch |
| `demo` | merged into main | Fictional seed: 30 creators, 10 businesses ("Pasul Sneakers", Bacău), 4 videographers, 3 artists ("DJ Albastru"), 1 event, 5 briefs, campaign cp-01, 2 finished collaborations with KPI at 24 h / 7 d / 30 d, M3 insight + 24 reviews, 13 email skills, style profiles. Demo script paused ("we focus on the app") |
| `app-design-functions` | merged into main | Tudor's landing rebuilt in React at `/`, `/intra` login, `prototype/` (static design, Blender renders + scripts) |
| `engine` | started, nothing committed | `src/engine/` for M8 orchestrator, M9 maths, M10 fixtures, M12 texts |
| `preview`, `asamblare` | **local previews only — do not build on them** | Everything merged together just to look at it locally (port 3005). Not a source of truth |
| `handoff` → `rafael/handoff` | this folder | Documentation for your AI |

**Why work paused:** Rafael's laptop disk filled up mid-afternoon; the `api`, `ui` and `demo` workers stopped cleanly, each with a report. Nothing was lost. They resume from `main`.

## Features

| Feature | Contract | Backend | Screen | Notes |
|---|---|---|---|---|
| Passwordless login + roles + demo accounts | ✅ | ✅ main | ✅ main `/intra` | new account → `/onboarding?rol=`; `/intra?rol=` preselects the role |
| Onboarding, 5 roles | ✅ | ✅ profiles | ✅ main | saves once per attempt; 409 reuses the existing profile |
| Landing page | — | — | ✅ main `/` | Tudor's design, figures only from `docs/MARKET.md` |
| Free-text brief → AI extraction | ✅ | ✅ main `/api/briefs/parse` | ✅ main `/brief` | rule fallback without key |
| Instant matching (4 roles) + style fit | ✅ | 🟡 `api` branch | ✅ main `/potriviri` | waits for the `api` merge |
| Offers, simulated payment, revision/dispute | ✅ | 🟡 `api` branch | 🟡 `ui` branch | |
| Reviews, notifications (bell), tracking link | ✅ | 🟡 `api` branch | partly | |
| Campaign 3–5 parties + parallel AI negotiation (M4) | ✅ | ❌ negotiation routes | 🟡 `ui` branch | UI may run on mocks |
| Campaign ideas on the card (M1) | ✅ | ❌ | ❌ | priority 1 after the core path |
| Collaboration KPI (M5) | ✅ | seed data ✅ | 🟡 `ui` branch | |
| Style profile + "Analizează automat" (M6) | ✅ | 🟡 fit only; analyze route missing | onboarding computes it locally | |
| Pre-post check (M6) | ✅ | ❌ route | 🟡 `ui` branch | |
| Business insight (M3) | ✅ | static in seed ✅ | ❌ panel | |
| Videographer (M2) | ✅ | seed + profile route ✅ | label in results | |
| Command centre M7, orchestrator M8, maths M9 | ✅ shapes | 🟡 `engine` started | ❌ | after the core path |
| Connectors M10, voice M11, registry M12 | designed | fixtures only | ❌ | M11 = locked card |
| Pricing page, AI limits, internal "apeluri AI" page | ✅ | partly (`ai_runs`) | ❌ | pricing is cut first |

Legend: ✅ done · 🟡 on a branch, not merged · ❌ not started.

## How we got here (12.12.2026, one day)
- Morning: parallel-zone repo created (private `sales379/brand-partnership-hackaton`), `AGENTS.md`, Next.js + SQLite foundation, first contract and votes.
- Product questionnaire rounds 1–2 (Rafael) → contract v2 and v3; skeleton (12 screens, 13 routes) approved.
- Market research → `docs/MARKET.md` (CPM reality changed the KPI message to cost per sale).
- Modules M1–M6 designed and put in the contract; rounds 3b, 12, 13–16, onboarding, 17 and the "50 questions" round → all binding, all in `docs/PRODUCT.md`.
- Name changed Scoupl → **Collably**; Tudor's design adopted for everything.
- Three AI workers built `api`, `ui`, `demo` in parallel; `main` merged demo, api (schema, auth, profiles, guards), ui (Collably theme), onboarding and the landing.
- Afternoon: command-centre modules M7–M12 designed; `engine` zone opened. Disk full → workers paused.
