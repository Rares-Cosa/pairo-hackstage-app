# Decisions

Newest on top. One entry per decision. Format:

```
## YYYY-MM-DD — <decision in one line>
**Why:** one or two sentences.
**Vote:** Architect ✅ · Tester ✅ · Security ✅ · Business ✅ · User ✅ · Pitch ✅ → 6/6
**Alternatives rejected:** what and why, one line each.
```

---

## 2026-12-12 — Shared domain model in `contract/` (zod schemas)
Creator and business profiles, the **brief** (idea + niche + deliverable + platforms + budget + reach/location), match, pitch, and the routes `POST /api/profiles`, `POST /api/matches`, `POST /api/pitch`.
**Why:** `ui` and `api` must speak the same shapes; zod gives one source for validation and types.
**Vote:**
- Architect ✅ one source of truth, inferred types, no duplicated interfaces.
- Tester ✅ 5 contract tests (local brief, missing location, bad budget, defaults, small creator).
- Security ✅ the free-text `idea` is treated as data in prompts; profiles hold no email/phone until auth exists; every route validates with these schemas.
- Business ✅ whole euros only for the demo; RON display can come later.
- User ✅ fixed lists = click-based questionnaire; a 15k-follower local creator fits without engagement data.
- Pitch ✅ "brief → instant recommendations" is the demo moment.
→ **6/6**
**Alternatives rejected:** free-text niches (can't match reliably); separate `industry` list for businesses (duplicate of niches for the demo).

## 2026-12-12 — Matching: instant score first, AI for reasons and pitch (recommendation for `api`)
**Why:** "instant" means the ranked list must not wait for the model. A deterministic score (niche, deliverable price vs budget, platform, city for local briefs, audience) ranks in milliseconds and is testable; Claude then writes the reasons for the top matches and the pitch.
**Vote:** proposed — the `api` chat confirms or changes it.

## 2026-12-12 — Stack: Next.js + TypeScript + SQLite (`node:sqlite`) + Claude API
**Why:** one project for UI and server, one-file database with nothing to install, anyone runs it with `npm install` + `npm run dev`.
**Vote:** decided by Rafael; open to change if it proves wrong.
**Alternatives rejected:** `better-sqlite3` (native build, no prebuilt binary guaranteed on Node 26); ESLint 10 (Next.js plugins support only ESLint 9).

## 2026-12-12 — Work in parallel zones, private repo `sales379/brand-partnership-hackaton`
**Why:** several AI chats and people work at once; one branch per zone avoids collisions, only `main` merges.
**Vote:** decided by Rafael.

## 2026-12-12 — Scoupl is a web app
**Why:** fastest to demo on any device.
**Vote:** decided by the team.

## 2026-12-12 — Shared rules for humans and AIs in `AGENTS.md`
**Why:** three people with different AI tools need one source of truth, so the code stays consistent.
**Vote:** proposed — to be confirmed by the team.

## Open
- [ ] Hosting for the demo
- [ ] UI language
- [ ] Demo flow in `docs/PRODUCT.md`
