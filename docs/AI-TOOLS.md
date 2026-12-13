# AI tools and libraries we use

The hackathon requires us to disclose them. Add a line in the same commit that starts using something new.

## AI tools (used to build)

| Tool | What for | Who |
|------|----------|-----|
| Claude Code (Anthropic, model Claude Opus 5.5) | writing code, docs, project setup | The team |
| Blender 4.5 (scripted by Claude Code) | 3D role icons for onboarding (artist, event); not generative AI | The team |
| Blender 4.5 (scripted by Claude Code) | loading screen: the logo as two glass discs, 3 s loop (`docs/brand/loader.py` → `public/brand/loader.*`); not generative AI | The team |
| Playwright + Chrome | screenshots of the onboarding screens for checking | The team |
| Higgsfield (model gpt_image_2_6) | FICTIONAL creator portraits for the demo: cr-02, cr-03, cr-04, cr-05, cr-06, cr-07, cr-09, cr-16 in `public/demo/portraits/` (people who do not exist; no text, logos or brands) | The team |
| Figma AI image generation (model gpt-image-2.5-flare) | the other 22 FICTIONAL creator portraits in `public/demo/portraits/` (same rules) | The team |
| Claude Code (Anthropic, model Claude Opus 5.5) | landing animations and line-up cards, legal pages (terms, privacy, cookies), checks with headless Chrome | Tudor |

## AI in the product

| Service | What for |
|---------|----------|
| Claude API (`claude-opus-5-5`, via `@anthropic-ai/sdk`) | matching, match explanations, pitch drafts |

## Libraries

Exact versions are pinned in `package.json`.

| Library | What for | License |
|---------|----------|---------|
| Next.js 16 | web framework (pages + API routes) | MIT |
| React 19 | UI | MIT |
| TypeScript 5.9 | types | Apache-2.0 |
| Tailwind CSS 4 | styling (only our design tokens) | MIT |
| @anthropic-ai/sdk | Claude API client | Apache-2.0 |
| zod 4 | input validation | MIT |
| Geist / Geist Mono (@fontsource-variable) | fonts (until the ui switches) | OFL-1.1 |
| Outfit + JetBrains Mono (@fontsource-variable 5.3.0, served locally) | fonts of the approved design | OFL-1.1 |
| node:sqlite (built into Node ≥ 24) | database | MIT (Node.js) |
| Vitest 5 | tests | MIT |
| ESLint 9 + eslint-config-next | lint | MIT |
| Open Props easings (copied as CSS values) | press / spring curves in onboarding | MIT |

## Media (not AI)

| Source | What for | Licence |
|--------|----------|---------|
| Pexels stock videos (IDs 8042161, 7722349, 9071016, 7525477), cut to 6 s with macOS `avconvert` | line-up cards on the landing (`public/landing/lineup/`) | Pexels licence, free use |
| ANPC SAL pictogram, from anpc.ro/sal | consumer-information pictogram in the footer (`public/legal/`) | official, provided for this use |
