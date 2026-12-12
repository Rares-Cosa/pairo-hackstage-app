# 07 — Rareș's repo vs ours, and how to contribute

## What exists in `Rares-Cosa/hackstage-app`

| Branch | Author | What it is |
|---|---|---|
| `main` (e034467, PR #2) | Rareș | Two-sided matching skeleton: `client/` (Vite + React, Supabase auth, questionnaire renderer, matches pages) + `server/` (Express, AI service with match-ranking and pitch prompts, zod schemas) |
| `landing-page` | Tudor | Collably landing, brand mark, fonts sheet, dashboard design with 6 exported screens |
| `rares/landing-page` | Rareș | Tudor's landing merged as the home route of his skeleton |
| `rafael/*` | The team (mirror) | Our branches; `rafael/app` = our `main` |

## The decision (the team)
- **We build on our skeleton:** Next.js + SQLite + the shared `contract/`. Rareș's `main` (Express + Vite + Supabase) is a different app and is **never merged whole** into ours.
- Useful pieces from Rareș's skeleton were identified for porting into our structure, at the team's request only: the questionnaire definitions (`shared/src/questionnaire`) and the AI prompts (`server/src/ai`).
- Tudor's landing and dashboard are already in: the landing was rebuilt in React at `/`, the dashboard is a visual reference for the app screens.
- Unifying the stacks is the team's call; nothing changes until the team decides.

## How to contribute so it lands
1. Branch from our code: `git fetch origin && git checkout -b rares/<topic> origin/rafael/app`.
2. Read `AGENTS.md`, then pick work that fits **one zone** (see file 04). Tell the team which zone you take, so two people don't build the same screen.
3. Use the contract: import shapes and rules from `contract/`; never redefine a type or re-implement a rule (`weightedScore`, `OFFER_TRANSITIONS`, `proposeAllocations`, `computeKpi`…). Need a new field? Ask for it — the `main` zone adds it after a vote.
4. Keep the stack: no Supabase, Express, Vite or new dependencies without a vote. No Google Fonts or CDNs.
5. Romanian UI copy, lei, fictional data, our design tokens.
6. `npm run check` green and screenshots at 1440 + 390, then push your branch. Our `main` pulls it in at the next merge if it fits and is green.
7. Never push to `rafael/*`, never force-push shared branches, never commit `.env`.

## Good places to help right now
See [08-open-items.md](08-open-items.md). Front-end pieces that are designed but not built: M1 campaign ideas on the match card, M3 insight panel, M7 command centre, M11 locked voice card, M12 "i" buttons, pricing page. Check with the team before starting so it does not collide with the `ui` worker.
