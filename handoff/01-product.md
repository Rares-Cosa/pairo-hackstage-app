# 01 — Product (one page)

Full, binding text: [`docs/PRODUCT.md`](../docs/PRODUCT.md). Modules: [`docs/MODULES.md`](../docs/MODULES.md). This page is the summary; if it ever disagrees with those files, they win.

## What it is
**Collably** connects small businesses, events, creators, artists (DJ, band) and videographers for paid collaborations. AI finds who fits, proposes the campaign, and the money stays held until delivery. Market: Romania. Hackathon: HackStage.ai 2026, theme "Entertainment 2.0", Brand Partnerships. The jury scores **innovation/idea** and **business/market**.

## The problem
Small businesses can't find creators who fit them; small creators can't find businesses. Pitch opener (sourced in `docs/MARKET.md`): „76% din postările sponsorizate vin de la creatori sub 50.000 de urmăritori. Dar nimeni nu-i găsește.”

## Five roles (one per account)
creator · artist (DJ, band, musician) · videographer · business · event (club, festival, launch). Each has its own questionnaire and score. The artist has no dashboard of their own (results + offer only); an event is a business's brief.

## The demo story (≤ 3 min, live only, laptop + projector, desktop first)
The team talks, Rareș clicks. Problem 30 s → live demo 2 min → money → market.
Scenario: a fictional sneaker shop in Botoșani ("Pasul Sneakers") launches a product with 3 reels + a DJ.
1. Log in without a password as the demo business.
2. Type a brief in free text → "citesc brief-ul…" (2–3 s) → AI extracts niche, deliverables, budget, city, platforms; missing fields become editable chips.
3. Instant matches (< 1 s): top 10, score 0–100 + 2 reasons, price + "peste buget" (up to +50 % over max), style % + palette, estimated views + engagement. Grouped by role.
4. Campaign with 3–5 parties: AI splits the budget (each gets at least their price), runs one AI ↔ AI negotiation per party in parallel (max 3 messages, then "Necesită decizia dvs."), the business approves all at once.
5. Offer → "Plătiți (simulat)" → paid → money held → delivered → released. Commission on its own line.
6. Collaboration KPI: cost per sale first (discount code like ANA10 + unique link), then cost per interaction, engagement, CPM last; 7-day chart.
7. Close: ask for a pilot in Botoșani — 100 creators and 20 businesses in 30 days.

## Money (binding)
- Commission **10 %, paid by the business on top**; the creator gets their full price. Pro plan commission **7 %**.
- Plans: **Free** (3 briefs/month) and **Pro 99 lei/month**. The pricing page is the first thing cut.
- Offer = price + deliverable + deadline + attached brief + usage rights (ad reuse adds +30–50 % to price advice). One revision included, then dispute. Auto-release 7 days after delivery (in the demo: the business confirms by hand; the date shows as text). No cancel after payment.
- Never say "cheaper than other platforms" or "cheaper views": at raw CPM a creator costs more than an ad. We sell trust, action and content the business keeps. Competitors are never named.

## Matching rules
- Engagement first (binding), then niche, style, location, audience ↔ persona, rating, platform.
- A local brief also matches a creator from another city if the brief's city is in their audience's top 3 cities.
- Tie-break: score → price → more estimated views.
- Zero results never end empty: show the closest + what to change („Măriți bugetul la 400 lei → 3 creatori").

## Modules
Core path first: seed → login → brief → instant matches → offer → simulated payment. Then, in order: **M1** campaign ideas → **M4** AI ↔ AI negotiation → **M5** KPI → **M6** style match (+ pre-post check) → **M3** business insight (static, from seed) → **M2** videographer (seed + label).
Second part (command centre): **M7** command centre · **M8** orchestrator + perception bus · **M9** maths (normalisation, Pareto, exact optimal campaign) · **M10** connectors (designed only, fixtures) · **M11** voice (locked "Pro · în curând" card) · **M12** features registry. M7–M12 never delay the core path.
Cut order if time runs out: pricing → videographer → pre-post check (cut from the end).

## Onboarding
Clicks only, one question per screen, under 60 s. Creator 6 screens, business 5, videographer 5; constants in `contract/onboarding.ts`. End screen shows the computed tier (nano/micro/mid/macro) and community level and runs "Analizează automat" for the style profile (AI fields never overwrite what the person wrote).

## Seed (fictional)
30 creators, 10 businesses, 4 videographers, 3–4 artists, events, briefs, one finished campaign with KPI. Invented Romanian names, mostly Botoșani + Iași, București, Cluj. Prices inside the real RO grid (nano 300–750 lei, micro 750–2,250 lei per post). Demo reset by a hidden shortcut (demo mode only).
