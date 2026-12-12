# Decisions

Newest on top. One entry per decision. Format:

```
## YYYY-MM-DD — <decision in one line>
**Why:** one or two sentences.
**Vote:** Architect ✅ · Tester ✅ · Security ✅ · Business ✅ · User ✅ · Pitch ✅ → 6/6
**Alternatives rejected:** what and why, one line each.
```

---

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
