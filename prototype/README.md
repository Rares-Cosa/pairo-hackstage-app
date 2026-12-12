# Collably — prototype: design + functions (Rafael)

Static prototype, no server. Open `index.html` in Chrome.

- **Design:** Tudor's landing design is the base for everything (Rafael, 12.12.2026): ink `#07060B`, panel `#0E0D14`, line `#1E1C26`, violet `#7C5CFF`, coral `#FF6B4A`, cream `#F4F1EA`, Outfit + JetBrains Mono, grain.
- `index.html` — Tudor's landing + Rafael's content: brief → instant matches, modules M1–M6, simulated payment (paid → held → delivered → released, 10% commission paid by the brand), prices in lei (Free 0, Pro 99 lei/month).
- `app.html` — passwordless login (creator / brand / videographer, magic link simulated or demo account) + onboarding from Rafael's decisions 1–6 (`documente/2026-12-12 Collably onboarding - intrebari.md`): one question per screen, clicks only, computed engagement, price prefilled from the MARKET.md grid, final category + automatic style analysis (M6, AI-marked fields).
- Motion is native (no library): press with a spring (`linear()` from Open Props), ripple from the touch point, View Transitions between screens, spring progress bar; "Mod ușor" and `prefers-reduced-motion` turn it off.
- `img/` — 3D renders made in Blender 4.5 (Cycles). Re-render: `blender -b --factory-startup -P blender/collably_mark.py -- img/collably-mark-3d.png 1600 1100` and `blender -b --factory-startup -P blender/roluri.py -- img 720` (then trim to the alpha box).
- `varianta-apple.html` — the earlier light variant on the Apple tokens, kept for comparison (not the chosen direction).
- Fonts in `fonts/` are Geist (OFL), used only by the Apple variant. Landing and app load Outfit + JetBrains Mono from Google Fonts and Tailwind from its CDN (as in Tudor's original).

All profiles are fictional. Built with Claude Code.
