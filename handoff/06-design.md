# 06 — Design

**The team: "Tot ce construim, construim pe acest design"** — everything is built on **Tudor's Collably design** (adopted 6/6; it replaced an earlier light theme with an electric-blue accent).

## The look
- Colours: background ink `#07060B` · panel `#0E0D14` · line `#1E1C26` · accent violet `#7C5CFF` · second accent coral `#FF6B4A` · text cream `#F4F1EA` · subtle grain texture.
- States keep red / amber / green / blue, **always with an icon + text**. Coral is never a state colour.
- Fonts: **Outfit** + **JetBrains Mono** (numbers, codes), served locally via `@fontsource-variable` 5.3.0 — no Google Fonts, no CDN (the demo must work offline). Both include ș ț.
- Press animations (spring curves from Open Props easings), Blender 3D role icons and logo, focus on UX.
- Left sidebar in the app, skeleton cards + "citesc brief-ul…" while loading, coloured initials instead of photos.

## Where it lives
- Tokens: `src/ui/styles/` (generated — change the accent there, never in components). Budget for audit scripts: `design-rules.json` (the approved exception is under `exceptii.design_aprobat`).
- Static reference: `prototype/index.html` (landing + modules, payment, prices in lei) and `prototype/app.html` (passwordless login with roles + onboarding, native animations, reduced-motion mode), `prototype/img/` renders, `prototype/blender/` scripts.
- Tudor's originals in Rareș's repo: branch `landing-page` (`landing/`, `brand/`, `dashboard/` with 6 exported screens).

## Rules (from `AGENTS.md` §8, binding)
- One font family + one mono. Max 5 text sizes on a screen.
- One accent; state colours only for states.
- Radius scale 24 (containers) / 12 (controls) / full (pills). Spacing on 4 px: 4 8 12 16 24 32 48 64.
- No raw hex or arbitrary pixel values in components — tokens only.
- Real content only: no lorem, no emoji as icons, no purple gradients, no generic "AI look".
- Works on a phone with nothing cut off; check 1440 and 390.
- Animations: `transform` / `opacity` only, 150 / 250 / 400 ms, respect `prefers-reduced-motion`.

## Taken from the landing — and not taken
Not taken: invented figures ("3h → 30s", "78% din audiență"), budgets in €, real brand names, Twitch. Every figure shown comes from `docs/MARKET.md`; money in lei; the business is fictional ("Pasul Sneakers", Botoșani); copy uses "dumneavoastră".
The match card shows without a click: score + 2 reasons, price + "peste buget", style % + palette, estimated views + engagement. Small creators are the point — never feature only big accounts.
