# 08 — Open items and next steps (12.12.2026, evening)

## Waiting for the team
- **Hosting** for the demo (for now: local on the laptop).
- **DJ price** in the seed: 900 or 1,500 lei.
- **Anthropic API key** — until then AI answers are rule-based or `claude-prepared` recordings; with the key, the recorder overwrites them with real outputs.
- Stack unification with Rareș's skeleton and which pieces to port (file 07).
- Disk space on the laptop (the reason the workers paused).

## Next merges into `main`
1. `api` → matching, offers, reviews, tracking, notifications, style fit, Plan B kinds, migration 0007.
2. `ui` → campaign screen, offers + payment steps, pre-post check, KPI card (after its 3 uncommitted fixes are committed).
3. `onboarding` → mock-switch fix.

## Still to build (in order — core path first, cut from the end)
- `api`: campaigns + `proposeAllocations`, M4 negotiation routes (prompt-level injection test required), M1 campaign ideas, M5 metrics route + CPM calculator, M6 `analyze` and `precheck` routes, AI limits (`contract/limits.ts`), point `src/api/demo-seed.ts` at `demo/seed.ts`, local embedding package (to be proposed, pinned, voted).
- `ui`: filters on matches, M7 command centre, M11 locked card, M12 "i" buttons, M3 panel, pricing page, internal "apeluri AI" page.
- `engine`: M8 orchestrator core (fixed routing table, votes only on money/irreversible actions), M9 maths, M10 fixtures, M12 texts.
- `demo`: seed items #40–43; demo script paused.
- One end-to-end test of the demo scenario; code freeze 3 h before the demo; tag `demo-final`.

## Database findings (read-only guardian, to fix in the `api` zone via a new migration)
- Missing indexes on `style_colors`, `style_content_styles`, `style_formats`, `style_messages` → `owner_id` (JOINs and cascades scan the whole table).
- `reviews.from_user_id` / `reviews.to_user_id` → `users` without `ON DELETE`: an account with reviews cannot be deleted.
- Local databases behind on migrations apply them on the next server start (normal).

## Before the pitch
- Figures marked `~` in `docs/MARKET.md` are verified by hand.
- Never quote the ~15 % creator fee of other platforms (no primary source); never name competitors.
- If the jury asks about the AI answers: the scenario answers were recorded/prepared beforehand from the same code path.
