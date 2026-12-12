# Collably — product

> **Every AI and every teammate reads this before building.** The "Product decisions" section is Rafael's answers to the product questionnaire (12.12.2026). They are binding; changing one needs Rafael.

## One line
A web app for the Romanian market that matches small creators with businesses for brand partnerships: a brief returns instant matches, AI explains the fit and drafts the pitch, and the deal runs through an in-app offer with a simulated payment.

## The problem (both sides equally)
Small businesses can't find creators who fit them, and small creators can't find businesses to work with.

## Who uses it
- **Creator:** influencers, artists, anyone with an online presence. Small creators count: a tight 15k community can beat a big, cold audience for a local business.
- **Business:** local, national or international businesses looking for social media collaborators.
- Later: more roles (videographers, editors).

## Core use cases
1. **A business finds creators.** Example (fictional): a local sneaker shop finds a creator in the same city with 15k Instagram followers and a very active community, who wants to earn from partnerships.
2. **Instant recommendations from a brief.** Someone wants a clip in niche X: they describe the idea, what they need and the budget, and the platform instantly recommends who fits. **This is the demo's wow moment.**
3. **The creator side.** The creator sees businesses that fit them (reverse matching), open briefs they can apply to, and AI advice on what to charge.
4. **The deal.** Either side can make the first move: the business sends an offer, or the creator applies to an open brief. The offer is paid in the app (simulated).

## Product decisions (Rafael, 12.12.2026 — binding)

**Hackathon**
- The jury scores **innovation/idea** and **business/market**.
- Deadline today/tomorrow. Demo **≤ 3 minutes, live only** (no backup video).

**Market and language**
- UI in **Romanian**, market **Romania**, prices in **lei (RON)**.
- Style: **clean, Apple-like**.

**Accounts and data**
- Login **without a password**: email + choose a role. Ready-made demo accounts.
- Follower counts are **declared, not verified** (demo).
- Fictional data only: about **30 creators and 10 businesses**.

**Matching**
- Score order: **engagement first, then niche, then location**.
- Creators above the budget **still appear**, marked **"peste buget"** (over budget).
- The ranked list is instant; AI adds the "why", the pitch and the price advice.

**Offer and money**
- After the pitch: an **offer with payment inside the app**, **simulated** (no real money, no card data).
- Payment steps: **paid → money held → delivered → released**, with **Collably's commission visible** on the offer.
- Business model: **commission per collaboration + subscription for businesses**.

**Round 2 (Rafael, 12.12.2026 — binding, overrides round 1 where they differ)**
- *Differentiation (for the "idea" score):* small and local creators · brief → instant result · AI explains why · money held = trust. Demo scenario: a local sneaker shop in Bacău (fictional). Competitors are never mentioned.
- *Money (for the "business" score):* commission **10%, paid by the business on top of the price** (the creator receives their full price). Plans: **Free** (3 briefs/month) and **Pro 99 lei/month** (unlimited briefs + lower commission). The pricing page is in the app and is **the first thing cut** if time runs out.
- *Offer:* price + deliverable + **delivery deadline** + **the brief attached** + **usage rights** (may the business reuse the content in ads). Money is **released automatically 7 days after delivery** unless the business objects. **One revision included, then a dispute.**
- *Reviews:* both sides, **1–5 stars**; the average feeds the match score.
- *AI:* the pitch is **polite, formal "dumneavoastră"**, business-email tone. Price advice = **formula** (followers × engagement × deliverable → range in lei) **+ AI explanation**. The brief is **free text → AI extracts the fields** (niche, deliverable, budget, city, platforms); 2–3 s with a "citesc brief-ul…" animation is fine, then matches in < 1 s.
- *Zero results:* show **the closest creators + what to change** ("Măriți bugetul la 400 lei → 3 creatori").
- *Engagement is required* at sign-up.
- *Demo on a laptop + projector:* **desktop first**.

**Rafael's role (with Claude):** backend, AI, pitch, features, modules, logic, use cases.

## Round 12 (Rafael, 12.12.2026 — binding)
- **5 separate roles:** creator · artist (DJ, band, musician) · videographer · business · event (club, festival, launch). One role per account, each with its own questionnaire and score.
- A brief can ask for several deliverables ("3 reels + a DJ at the launch"); results are grouped by role.
- Campaign with 3–5 parties: one AI negotiation per party in parallel, the business approves all at once; one offer and one held payment each.
- Discount code + unique link per collaboration. Pro commission **7%** (confirmed).
- The demo is presented by two people (one talks, one clicks): problem 30 s → live demo 2 min → money → market.

## Rounds 13–16 (Rafael, 12.12.2026 — binding)
- **Location:** a local brief also matches a creator from another city when the brief's city is in their `audience.topCities` (top 3), with location points for it. No audience cities → only the creator's own city counts.
- **Campaign refusal:** if a party declines, AI proposes the next one from the list with the same amount; the business approves the replacement.
- **Release:** in the demo the business confirms by hand; the 7-day auto-release shows as text with the date.
- **Tie-break:** equal score and price → more estimated views (followers × reach rate) first.
- **Design:** ~~electric-blue accent, light theme~~ → replaced, see "Design" below. Coloured initials instead of photos. The match card shows without a click: score + 2 reasons, price + "peste buget", style % + palette, estimated views + engagement.
- **Modules:** the artist (DJ) has no dashboard of their own (results + offer only); an event is a business's brief. Counter-offers only through the AI agent. The **pre-post check (M6) is in the demo** (caption + cover → AI checks must-say / never-say / ad mark / tone / colours). Notifications: a bell in the app.
- **Branches and demo:** Rareș and Tudor work in Rareș's repo on their own branches (`rares/*`, `tudor/*`); `main/` brings them in and merges them; `sales379` stays Rafael's only (no invites). The demo runs **locally on the laptop**. **Code freeze 3 hours before the demo**; tag `demo-final` on `main`.

## The 50 questions (Rafael, 12.12.2026 — binding; full list: iCloud `documente/hackaton-scoupl-chestionar-2026-12-12.md` → "Runda mare")
- **Business home:** "Brief nou" (big free-text box) first, campaigns and offers below. Missing fields = editable chips, marked.
- **Matching:** top 10 + "Vedeți mai mulți"; quick filter chips (city, price, platform, role) re-rank at once; "peste buget" only up to **+50%** over max (`OVER_BUDGET_MAX_RATIO`); score 0–100, coloured; reasons from a template instantly, AI refines them in 1–2 s.
- **Campaign:** max 5 people, mixed roles; each gets **at least their price**, the rest goes to higher scores (`proposeAllocations`); commission per offer, shown and summed.
- **AI negotiation:** business agent max **+10% over the allocation**, never over the total budget (`businessAgentMax`); chat bubbles with subject; after 3 rounds "Necesită decizia dvs." + best offer (`stopped` + `bestProposalLei`); creators get a simple agent-settings screen.
- **Offer and payment:** summary + "Plătiți (simulat)", **no card fields**, commission on its own line "Comision Collably 10%", **no PDF**, **no cancel after payment** (dispute only).
- **KPI:** per collaboration + campaign total (`sumMetrics`); 7-day line chart (views + sales); code NAME + discount (e.g. ANA10), unique; simulated numbers from the formula (estimate ± fixed variation), identical on every run.
- **Style (M6):** palette extracted from the logo **in the browser** (no server, no AI), editable; card shows % + the business palette next to the creator's; tone sliders the business moves become `manual`; pre-post check = ✓/✗ list + a one-line fix.
- **Insight (M3):** collapsible panel, open on first visit; 2 personas, editable (matching recalculates).
- **Creator:** first screen "Oportunități pentru tine" with received offers on top; price advice in onboarding + on every offer; simple public profile (numbers, niches, prices, palette, reviews, past collabs with KPI); one-click apply with prefilled price + editable AI message.
- **Design:** left sidebar, discreet animations, skeleton cards + "citesc brief-ul…". (#37 said Geist; the later design decision keeps **Outfit + JetBrains Mono** — to confirm with Rafael.)
- **Seed:** 30 creators, 10 businesses, 4 artists, 4 videographers, 2 events + 1 finished campaign with KPI; invented Romanian names + handles; mostly Bacău + Iași, București, Cluj; demo reset by a hidden keyboard shortcut (demo mode only).
- **Security and quality:** AI limit per user per minute + daily cost ceiling (`contract/limits.ts`); unit tests on logic + one end-to-end test of the demo scenario before the freeze; internal "apeluri AI" page (duration, cost), team only.
- **Process:** `main/` merges whenever a branch is green, at most every hour; Rareș's and Tudor's branches are brought in at every merge if they pass the check (only pieces that fit our stack — no second app). "Done" = works in the demo scenario + test + green check. Build order: core → campaigns → negotiation → KPI → style → pre-post check; cut from the end: pricing, videographer, pre-post check.

## Design (Rafael, 12.12.2026 — binding, replaces the light theme)
"Tot ce construim, construim pe acest design": **Tudor's Collably landing**. Reference prototype (static, outside git): `_landing-local/index.html` (landing + modules, payment, prices in lei) and `app.html` (passwordless login with roles + onboarding, native animations, light mode for reduced motion), `img/` (Blender renders).
- Colours: background ink `#07060B` · panel `#0E0D14` · line `#1E1C26` · accent violet `#7C5CFF` · second accent coral `#FF6B4A` · text cream `#F4F1EA`; grain texture. States keep red / amber / green / blue with icon + text.
- Fonts: **Outfit** + **JetBrains Mono**, served locally (`@fontsource-variable`, no Google Fonts / CDN).
- Press animations, Blender 3D assets, focus on UX.
- From the landing we do **not** take: invented figures ("3h → 30s", "78% din audiență"), budgets in €, real brand names.

## Round 17 — the presentation (Rafael, 12.12.2026 — binding)
- **Presenters:** Rafael talks, Rareș clicks.
- **Plan B (required in `api` and `demo`):** the demo scenario's AI answers are **saved beforehand** (brief parse, reasons, campaign ideas, the 4 negotiation threads, pre-post check). If the AI does not answer within **4 s**, the saved answer is served, without a visible break. Condition (vote): the saved answers are **real outputs recorded from the same code path** (a cache), never hand-written, and we never claim they are generated live if asked. Plus a phone hotspot as a network backup.
- **First line of the pitch:** „76% din postările sponsorizate vin de la creatori sub 50.000 de urmăritori. Dar nimeni nu-i găsește.” (the 76% is sourced in `docs/MARKET.md`).
- **The close, what we ask for:** a pilot in Bacău — 100 creators and 20 businesses in 30 days.

## Onboarding (Rafael, 12.12.2026 — binding)
Clicks only, one question per screen, under 60 s. Constants: `contract/onboarding.ts`.
- **Creator (6):** city · platforms + followers (<5k · 5–15k · 15–50k · 50–150k · 150k+) · likes + comments on a usual post (the **rate** is stored = interactions ÷ followers; the band is only a label) · niches (max 3) · **"Cine te urmărește?" (optional, "Sari peste")**: age, mostly women / men / mixed, **the audience's cities (up to 3, the creator's city prefilled)** · deliverables with the price prefilled from the formula.
- **Business (5):** name + industry · local / national / international (+ city when local) · **at most 2 goals** · budget band (<300 · 300–750 · 750–2,250 · 2,250–5,000 · 5,000+ lei) · typical customer (optional, `BusinessProfile.customer`; feeds the M3 persona). The business city is always asked ("În ce oraș?" for local, "Orașul firmei" otherwise): personas and M3 need it.
- **Videographer (5):** city + travel km · what they film · equipment · prices clip / half day / day · delivery days.
- **End screen:** the computed category — nano <10k · micro 10–100k · mid 100–500k · macro 500k+; community <1% · 1–3% active · 3–6% very active · >6% exceptional; + main niche + city. It also runs **"Analizează automat"** for the style (M6) from the answers (+ the profile link if given, stored only, never fetched in the demo): fields marked `ai` with a confidence, editable any time, never overwriting what the person wrote.
- Left out of onboarding: bio, display name (from the email), style editing, portfolio.

## New modules (Rafael, 12.12.2026)
M1 campaign ideas · M2 videographer · M3 business insight · M4 AI ↔ AI negotiation · M5 collaboration KPI · M6 style match.
Design, demo build order and cut order: [MODULES.md](MODULES.md). The core flow below comes first.

## The flow
1. Log in without a password, choose a role (or use a demo account).
2. Short click-based questionnaire:
   - creators: platforms + followers, engagement, niches (max 3), deliverables + starting price in lei, city;
   - businesses: reach (local / national / international) + city, industry, goals, budget.
3. A business writes a **brief**: idea, niche, deliverable (post, reel, video shoot…), platforms, budget; public by default so creators can apply.
4. Instant ranked matches, each with reasons; over-budget creators marked.
5. Creator profile → AI pitch → offer sent.
6. Creator accepts (or applied first) → business pays (simulated) → money held → creator delivers → money released, commission shown.

The full screen map, API, data and demo script: the skeleton page (link in `docs/DECISIONS.md`). The exact shapes: `contract/domain.ts`.

## Market
Figures with sources, pitch lines and the price grid for the seed data: [MARKET.md](MARKET.md). Items marked ~ are verified by hand before the pitch.

## Team roles
- **Product + Backend + Pitch:** server, database, AI matching, final pitch (Rafael).
- **Frontend:** pages, questionnaire screens, dashboard.
- **Design + Demo:** look & feel, logo, screens, live demo rehearsal.

## Hackathon rules
- No real people or companies in the data. Fictional test data only.
- Every AI tool and library we use is listed in [AI-TOOLS.md](AI-TOOLS.md) (we must disclose them).
- Push small, working changes often. Don't break `main`.

## Decided with the skeleton
- The live demo logs in directly as the demo business.
- Briefs are public by default.
- (Commission and plans: see round 2 above — Free + Pro 99 lei, 10% paid by the business on top.)

## Still open
- Market figures for the pitch (real RO/EU sources, being collected).
