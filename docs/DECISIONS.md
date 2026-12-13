# Decisions

Newest on top. One entry per decision. Format:

```
## 2026-12-12 — Public profile for creators and businesses (/creatori/[id], /afaceri/[id])

The team: a real public profile in the site's tone. It shows past collaborations, results, reviews, number of collaborations, trust and best value for money, built from the functions that already exist.
- **Data, not a new model:** a pure view-model in `src/ui/profile/`, built from `trackRecord`/`totals`/`creatorRows` (results and the Pareto "best value"), `PAST_COLLABS`, the profile fields and the labels. No contract or db change; the api endpoints (`pastCollabs`, a business profile, a review list) come later as their own PR.
- **Reviews are consistent:** each past collaboration gets one fictional review from the business (and, for seeded businesses, one from the creator) in `demo/seed-reviews.ts`. `CREATOR_RATINGS` is computed from them, so "4,8 from 3 reviews" always matches "3 collaborations". Creators without collaborations have no rating.
- **Trust = facts, not an invented score:** a level computed by a rule shown on the page (collaborations finished through Pairo + average rating; follower counts are labelled "declared"). Money held until delivery is stated as how Pairo works.
**Vote 6/6.**
- Architect: reuses the existing logic; one view-model per side.
- Tester: unit tests on the view-model and on the rating/review consistency.
- Security: links are shown as text, nothing is fetched, and the data is fictional.
- Business: no promise beyond what the data shows.
- User: everything a business checks before paying sits on one page.
- Pitch: "trust from facts" is the jury story.

## 2026-12-12 — Password login (Rareș's branch) + brute-force limit

The team (questionnaire with 2a): password-only login, no demo buttons; 2 roles at sign-up. Passwords: scrypt with a per-password salt, timing-safe check, never logged or returned. Demo accounts (@demo.pairo.test) open without a password; an account that has a password never opens without it.

Added before merge (Security condition): a limit of 5 login tries per address + account and 30 per address in 15 minutes, plus 10 sign-ups per address per hour → 429 with a Romanian message; a successful login clears the account window. In memory (one process in the demo).
Noted, accepted for the demo: /register answers 409 for an existing email (it reveals that the account exists).

Vote 6/6:
- Architect: yes. One small module, used by both routes.
- Tester: yes. 4 tests.
- Security: yes, now. Without the limit it was a veto.
- Business: yes.
- User: yes. A clear message with the minutes left.
- Pitch: yes.

## 2026-12-12 — Profile links and tick answers (contract/profile.ts)

The team: businesses add their online shop or page and their Instagram / TikTok / Facebook; creators add theirs. Both answer in ticks, short: what they do, who the audience is, what result they want / how they work. No long descriptions.

- Business: `bio` (one sentence, ≤ 120), `offerings` (≤ 3 ticks), `website` (https), `socials` (handles), `successMetric` (one tick; orders the M5 KPIs, sets the M9 objective), `customer` mandatory for new profiles.
- Creator: `handle` on every platform (mandatory for new profiles), `website` (optional), `collabTerms` (≤ 5 ticks).
- Stored profiles stay tolerant (old rows have no handle); new ones are strict through `profileInputIssues` on POST /api/profiles.
- Links are stored and shown, never fetched by the server. The demo shows fictional handles (`_demo`) as text, not links.
- Content style ("cum creezi") is NOT a new field: it is `StyleProfile.content` (M6), so onboarding writes it there.

Vote 6/6:
- Architect: yes. One file and one validation, and it reuses PLATFORMS and the M6 style.
- Tester: yes. 5 new contract tests, and schema CHECK lists are tested against the contract.
- Security: yes. No fetch (no SSRF/scraping), https only, the handle regex, the profile URL built by us, and no clickable fictional handles.
- Business: yes. `successMetric` makes "cost per sale" the default view for shops.
- User: yes. Every answer is a click or a few words; the error sits under the field, in Romanian.
- Pitch: yes. The match explains itself with real links and ticks, not paragraphs.

## YYYY-MM-DD — <decision in one line>
**Why:** one or two sentences.
**Vote:** Architect ✅ · Tester ✅ · Security ✅ · Business ✅ · User ✅ · Pitch ✅ → 6/6
**Alternatives rejected:** what and why, one line each.
```

---

## 2026-12-12 — Tudor joins: three people, four branches (branch `rares`, waiting for Rafa's and Tudor's OK)
**Why:** Tudor works on the app again (PR #8: landing, legal pages) from his own `tudor` branch. The rules named only Rafa and Rareș and three branches.
`CLAUDE.md`, `AGENTS.md` §2 and `docs/WORKFLOW.md`: branches `main`, `rafa`, `rares`, `tudor`; shared files and repo access need all three; a PR is merged by a human after one more teammate has looked.
**Vote:** decided by the team (Rareș proposes; Rafa and Tudor confirm in the PR).

## 2026-12-12 — Businesses can type their industry (branch `rares`, waiting for the team's OK)
**Why:** Rareș: at "Ce vinde firma ta?" a business must be able to write its own industry, not only pick from the list. The last chip is "Altceva": it opens a text field and the business can go on without a listed industry.
Contract: `BusinessProfile.industryText` (trimmed, max 80, default ""). Migration `0009_business_industry_text.sql` (`businesses.industry_text`, default ''). `industry` stays a listed niche in the contract and the DB (NOT NULL; changing that needs a `businesses` rebuild): with "Altceva" the onboarding stores the closest niche guessed from the typed words (`src/ui/onboarding/niche-guess.ts`, fallback "Viața din oraș"). Server matching does not read `industry` today; the typed text is what the end screen shows.
**Vote:** Architect ✅ one optional field, no table rebuild, no change to matching · Tester ✅ contract, onboarding and save/read tests · Security ✅ plain text, length-capped by the contract and the DB, rendered as text · Business ✅ · User ✅ nobody is stuck when their field is missing from the list · Pitch ✅ → **6/6**
**Alternatives rejected:** `industry` nullable or an `other` value (rebuild of `businesses`, whose DROP cascades with foreign keys on); an "Altceva" niche for everyone (changes the creators' list and the matching niches too).

## 2026-12-12 — Sign-up with email + password, only influencer and business (branch `rares`, waiting for the team's OK)
**Why:** Rareș wants real accounts at `/intra`: "Cont nou" offers only Influencer (`creator`) and Business, each followed by its existing onboarding questions (6 and 5). Changes the "login without a password" decision in `docs/PRODUCT.md` for new accounts; the team decides in the PR.
Contract: `SIGNUP_ROLES`, `SignupRole`, `Password` (8–128), `RegisterRequest` + `POST /api/auth/register`, `LoginRequest` = password login **or** demo login. Migration `0008_user_passwords.sql` (`users.password_hash`, nullable; 0008 because the `rafa` branch holds 0007). Demo buttons and the other roles in the seed stay as they are.
**Vote:** Architect ✅ one login route, one session code path (`openSession`), the other roles untouched in the seed · Tester ✅ 8 new tests (hash, register, wrong password, duplicate email, password account refused without password, roles and length) · Security ✅ *with conditions*: scrypt with a random salt, constant-time compare, one message and the same timing for unknown email and wrong password, passwordless only for `@demo.pairo.test`, a demo email cannot register, mock mode keeps only a salted SHA-256 in `sessionStorage`; **not done:** rate limiting on login (the 10/min AI limit does not cover it) · Business ✅ real accounts make the business-subscription story credible · User ✅ two clear choices, one form · Pitch ✅ the demo buttons still open in one click → **6/6**
The team's second part, in `docs/MODULES.md`. In by tomorrow: M7 + M8 light + M9 + M12; M10 designed only (fixtures with the exact API shapes, fictional data); M11 a locked card. Built in a separate `engine` worktree (chat 2a) as a pure library; contract types come to `main/` as a proposal, voted before they land.
**Vote (module level):** Architect ✅ engine as a pure library, fixed routing table, reuses `weightedScore` / `proposeAllocations` / `computeKpi` · Tester ✅ pure functions, each tested; exact optimisation is deterministic · Security ✅ *with conditions*: payments agent = rules only; votes only advise, the human approves money; connectors read-only via owner OAuth, **no real data or live calls in the demo**; cost ceiling + depth 2 · Business ✅ "3/3 verificări ok" is advice, never a commitment · User ✅ every number explains itself ("De unde vine") · Pitch ❌ → ✅ risk: the core path is not finished yet; accepted only with the rule that M7–M12 never delay the core path (cut order unchanged) → **6/6 with the condition**
Agent votes at run time (the team): only for money or irreversible actions.

## 2026-12-12 — Renamed Scoupl → Pairo
The team: "da, redenumește în Pairo". Docs, contract comments, package name and demo emails (`@demo.pairo.test`) changed on main; `ui` and `api` rename in their zones (titles, brand mark, session cookie, db file). Routes and API unchanged. Older entries below keep the old name as history; applied migrations are not edited.
**Vote:** decided by the team.

## 2026-12-12 — The 50 questions: contract additions
`OVER_BUDGET_MAX_RATIO` (+50%) · `proposeAllocations` (each ≥ own price, rest by score, within budget incl. commissions) · `businessAgentMax` (+10%, never over the budget left) · `Thread.bestProposalLei` (status `stopped` = "Necesită decizia dvs.", no new status → no table rebuild) · `sumMetrics` (campaign total) · `MatchRequest` top 10 + filters · `CreatorPublic.pastCollabs` · `ApplyRequest.priceLei` + application draft route · `UpdatePersonasRequest` · `AiRunList` (internal page) · `contract/limits.ts` (10 calls/user/min, 5 USD/day — defaults, the team may change).
**Vote:** Architect ✅ split and limits as pure functions, shared by ui and api · Tester ✅ split, agent max, totals tested · Security ✅ AI limits + daily ceiling; internal page team-only · Business ✅ nobody below their price; commission per offer · User ✅ · Pitch ✅ → **6/6**
**Process:** Rareș/Tudor branches come in at every merge only as pieces compatible with Next.js + SQLite (a9: Rareș's main is a different app — never merged whole).

## 2026-12-12 — No API key yet: demo AI answers prepared by Claude, real API later
The team: "rulăm după pe API și cheie; momentan face cum este cu Claude". Until the key is added, the demo scenario's AI answers are written by Claude (the `api` agent) following the same prompts, validated by the contract schemas, stored as recorded answers with `source: "claude-prepared"`. With the key, the recorder overwrites them with real API outputs. Other inputs use the rule-based fallbacks.
**Honesty (Pitch condition, unchanged):** if asked, say the scenario answers were prepared with Claude beforehand; never claim they were generated live.

## 2026-12-12 — The app is built on Tudor's Pairo design (dark, violet + coral, Outfit + JetBrains Mono)
The team: "tot ce construim, construim pe acest design". Replaces the light theme + electric blue from rounds 13–16. Details in `docs/PRODUCT.md` → "Design"; exception written in `design-rules.json` → `exceptii.design_aprobat`.
New dependencies: `@fontsource-variable/outfit` 5.3.0 and `@fontsource-variable/jetbrains-mono` 5.3.0 (exact, published 19.07.2026, OFL-1.1, local files, both include latin-ext with ș ț).
**Vote:** Architect ✅ tokens regenerated in one place (`src/ui/styles`), components untouched · Tester ✅ fonts local, no network on stage · Security ✅ no CDN, pinned, licence OK · Business ✅ · User ✅ contrast checked on the dark panels (cream on ink) by the `ui` chat with `contrast.py` · Pitch ✅ one look across landing and app → **6/6**
**Conditions:** coral is never a state colour; no invented figures, € budgets or real brands from the landing.

## 2026-12-12 — Plan B for the live demo: recorded AI answers after a 4 s timeout
The team (round 17). The demo scenario's AI calls fall back silently to answers recorded beforehand.
**Vote:** Architect ✅ one cache keyed by route + input hash, used only for the seeded demo inputs · Tester ✅ the demo cannot stall on the network; test the 4 s path · Security ✅ the recorded file holds fictional data only, no keys · Business ✅ · User ✅ no visible wait · Pitch ✅ *with a condition*: the recordings must be real Claude outputs from the same code path, never hand-written, and nobody claims "live" if the jury asks — otherwise it misleads the jury → **6/6 with the condition**

## 2026-12-12 — Rounds 13–16 + onboarding: card fields, tie-break, replacement, pre-post check, bell, onboarding bands
The team's decisions (rounds 13–16, onboarding and audience cities, via the research chats), summarised in `docs/PRODUCT.md`.
Contract: `Match.engagementRate / estimatedViews / styleScore / palette` (card without a click, defaults so old data parses) · `compareMatches` (score → price → views) · `autoReleaseDate` · `Campaign.replacements` + `POST /api/campaigns/[id]/replacements` · `PrecheckRequest/Result` + `POST /api/offers/[id]/precheck` · `notifications.ts` + `GET /api/notifications` · `contract/onboarding.ts` (follower, engagement, tier and budget bands, `engagementRateFrom`) · `BusinessProfile.goals` max 2 · `Audience.topCities` default [] · `AnalyzeStyleRequest.profileUrl`.
**Vote:** Architect ✅ bands and labels in one file, used by ui, api and seed · Tester ✅ sort order, release date, rate maths, image and link checks tested · Security ✅ *with conditions*: the pre-post cover is a PNG/JPEG/WebP data URL ≤ ~2 MB, treated as data; notification links are in-app paths only (no `//` or `https://`); the profile link is stored, never fetched in the demo (no SSRF, no real people's data) · Business ✅ a replacement keeps the same amount, the business approves it · User ✅ everything important on the card without a click · Pitch ✅ the pre-post check saves the included revision, a strong closing detail → **6/6**
**Design:** the accent is decided — electric blue, light theme (the `ui` chat regenerates the tokens).

## 2026-12-12 — Five separate roles, multi-deliverable briefs, parallel campaign negotiations (round 12)
The team (round 12, via the research chat): **5 roles** — creator · artist · videographer · business · event — each with its own profile, questionnaire and score. A brief can ask for several deliverables ("3 reels + a DJ at the launch"). A campaign with 3–5 parties (creators + a DJ) runs **one AI negotiation per party, in parallel**; the business approves all at once. M3 prepared in the seed; persona is in the score. Pro commission 7% confirmed. Demo presented by two people.
Contract: `ROLES` ×5 + `PARTY_ROLES`; `artist.ts`, `event.ts`; deliverables `live-set`, `product-placement`, `jingle-license`, `appearance`; `Brief.deliverables[]` + `seeking`; `Match.deliverable`, `partyRole` covers artist/event; `Campaign.budgetLei + allocations (ai|manual)` + `campaignCost`; `Thread.campaignId`; `offerActor(offer, profileId)` (side in THIS offer, so creator ↔ creator and business → event sponsorship work); `ARTIST_WEIGHTS`, `EVENT_WEIGHTS` (proposed, tunable).
**Vote:** Architect ✅ side decided per offer, not per role — one state machine for every pair · Tester ❌ → ✅ breaking change to `Brief.deliverable` while workers just started; accepted because it is cheaper now than after, workers told to merge main immediately; tests updated · Security ✅ new roles add no new input risk; `seeking` excludes events looking for events · Business ✅ campaign cost counts each commission; over budget is refused with a hint (round 3 example 3,025 > 3,000 tested) · User ✅ results grouped by role ("Pentru eveniment") · Pitch ✅ the launch with DJ + creators is the demo story → **6/6 after the fix**
**Scope warning:** the base app is still being built; artist and event profiles go in the seed first, their own dashboards are cut first if time runs out.

## 2026-12-12 — Multi-creator campaign + discount code and unique link per collaboration; all modules live
The team (round 3b): in the demo **everything runs for real** — M1, M4, M5, M6 + the core + campaign ideas on the card, discount code + unique link, a campaign with 3–5 creators. M3 stays static in the seed (unless the team says otherwise); videographer in results with a label; agents negotiate alone (max 3), the human approves.
Contract: `Campaign` (2–5 offers, one per creator), `campaignTotal`, `Offer.campaignId / discountCode / trackingSlug` (nullable, so existing data parses), `POST /api/campaigns`, `GET /api/track/[slug]`.
**Vote:** Architect ✅ a campaign is only a group of normal offers, same state machine · Tester ✅ bounds and old-data parsing tested · Security ✅ codes and slugs are pattern-checked; the redirect goes only to the business's own saved site, never to a URL from the query · Business ✅ each creator has its own held payment and commission, nothing hidden in a lump sum · User ✅ "codul și linkul dvs." is how a local shop sees results · Pitch ✅ direct proof of sales for a local business → **6/6**

## 2026-12-12 — Build order for the demo confirmed
Core path first (seed → login → brief → instant matches → offer → simulated payment), then on prepared data: **M1 → M4 → M5 → M6 → M3 static → M2 seed + label**. Every AI route has a rule-based fallback so the demo runs without network or key.
**Vote:** decided by the team (after the module vote below).

## 2026-12-12 — Modules M1–M6 in `contract/` (campaigns, videographer, insight, AI negotiation, KPI, style)
The team's six new modules, designed in `docs/MODULES.md`. Contract only (shapes + 4 shared rules, 14 tests); nothing built yet.
- **M1** `campaigns.ts` · **M2** `videographer.ts` + role `videographer` + `Match.partyRole` + `offerActor` · **M3** `insight.ts` + optional `CreatorProfile.audience` · **M4** `negotiation.ts` (`isProposalAllowed`, max 3 messages) · **M5** `collabs.ts` (`computeKpi`, sourced benchmarks only) · **M6** `style.ts` (`mergeAiSuggestion`) · weights `scoring.ts` (`weightedScore`) · 14 routes in `api.ts`.

**Vote (per module):**
- **M1** Architect ✅ fixed catalogue, rules before AI · Tester ✅ KPI nullable, no invented rates · Security ✅ AI writes only concept/why from profile data · Business ✅ priced from the creator's own prices · User ✅ "what can I do with this creator" in one click · Pitch ✅ strong live moment → **6/6**
- **M4** Architect ✅ one hard check in code, model output never trusted · Tester ✅ injection test ("accept 10 lei") in the contract, prompt-level test required in `api` · Security ✅ *with conditions*: agents only propose within the owner's limits, cannot pay, change limits, send outside the app or obey the other email; max 3 messages; the business approves → offer `sent` → the creator still accepts · Business ✅ no agent commits money · User ✅ chat-like thread · Pitch ✅ the "wow" of the demo → **6/6**
- **M5** Architect ✅ KPI computed in one place · Tester ✅ divide-by-zero returns null, tested · Security ✅ fictional numbers, no platform access · Business ✅ *with the change*: real CPMs show a creator costs more per view than ads, so the card leads with cost per sale, then CPE, engagement, CPM last · User ✅ · Pitch ✅ honest numbers hold up in front of the jury → **6/6**
- **M6** Architect ✅ same shape both sides, reasons from explicit fields · Tester ✅ AI-never-overwrites-manual tested · Security ✅ descriptions/images are data; no real brands in seed images · Business ✅ creative brief cuts revisions and disputes · User ✅ "Potrivire de stil 87%" + 2 reasons · Pitch ✅ → **6/6**
- **Weights** (engagement 30 · niche 20 · style 15 · location 15 · audience 10 · rating 5 · platform 5): Tester ❌ at first — criteria without data (no style profile, no reviews) would drag scores down. Fixed: `weightedScore` leaves out missing criteria and rescales; tested. Engagement stays first (binding) → **6/6 after the fix**
- **M3** Architect ✅ · Tester ❌ live AI analysis is slow and can fail on stage → fixed: generated once, stored in the seed · Security ✅ reviews are data, no scraping, fictional personas · Business ✅ · User ✅ · Pitch ✅ → **6/6 after the fix (static in the demo)**
- **M2** Architect ✅ additive: `partyRole` defaults to creator, separate weights · Tester ✅ videographer goes through the same profile route and offer flow, tested · Security ✅ · Business ✅ new supply side · User ✅ "Videograf" label · Pitch ❌ no time in a 3-minute demo → accepted as **seed + label only**, cut second → **5/6, go with the change**

**Embeddings:** the team chose a local multilingual model (option A). The package is not added yet: `api` proposes one, pinned, `main` approves it and adds it to `AI-TOOLS.md`. Style fit must work without it.
**Scope risk (all voters):** 0 base modules built, deadline tomorrow. Build order in `docs/MODULES.md`: core path first, then M1 → M4 → M5 → M6 → M3 static → M2 seed.
**Alternatives rejected:** an agent accepting the offer itself (AI would commit money); storing KPIs (two sources of truth); CPM-first collaboration card (the real numbers make it a weak argument); `ULID` dependency for ids (`crypto.randomUUID` + `created_at` is enough).

## 2026-12-12 — Market figures in `docs/MARKET.md`; price advice knows about usage rights
- Sourced RO/EU figures for the pitch (✓ seen in source, ~ to verify).
- Seed prices must stay in the real RO grid (nano 300–750 lei, micro 750–2,250 lei per post).
- `PriceAdviceRequest.usageRights` + `USAGE_RIGHTS_SURCHARGE` (+30–50%).
**Vote:** Architect ✅ one constant, one flag · Tester ✅ default tested · Security ✅ no new input risk · Business ✅ real prices make the demo credible · User ✅ creators see what rights are worth · Pitch ✅ sourced numbers for the business score → **6/6**
**Note:** competitors stay unnamed (the team). Checked 12.12: the usual brand fee is also 10%, so the pitch line is "the creator keeps their full price; we charge once, not both sides" — not "cheaper". See `docs/MARKET.md`.

## 2026-12-12 — Contract v3: the team's round 2 (offer terms, revision/dispute, auto-release, reviews, plans, free-text brief)
- `engagementRate` required (no "unknown" band).
- `BriefDraft` + `POST /api/briefs/parse`: free text → AI extracts fields, `missing` lists what to ask.
- `MatchResponse.closest` + `suggestions` for zero results.
- Offer: `deadline`, `usageRights`, `briefId` required; statuses add `revision_requested` and `disputed`; one included revision; system auto-release after 7 days; commission paid by the business on top (`businessTotal`), rate from the plan.
- `Review` (1–5, both sides, after release) + `RatingSummary` / `CreatorPublic`; plans `free | pro` on the business (`PLANS`, `POST /api/me/plan`).
**Vote:**
- Architect ✅ the state machine stays the single rule set; the revision limit and auto-release are pure functions next to it.
- Tester ✅ 26 tests: revision once then dispute, only the system auto-releases, 7-day boundary, plan-based commission.
- Security ✅ the free-text brief is data in the extraction prompt, never instructions; the extracted draft is re-validated by `BriefInput` before saving; no card data anywhere.
- Business ✅ commission on top keeps the creator's price whole (easier to sell to small creators); Free → Pro gives a visible upgrade path.
- User ✅ a business types one sentence instead of filling a form; zero results never ends in an empty screen.
- Pitch ✅ all four differentiators are now visible in the demo flow.
→ **6/6**
**Supersedes:** the 149 lei subscription and "commission deducted from the creator" in contract v2 (my recommendation, replaced by the team's explicit answers).
**Placeholder:** Pro commission 7%.

## 2026-12-12 — Product decisions from the team's questionnaire (binding)
Full list in `docs/PRODUCT.md` → "Product decisions". Summary:
- UI in Romanian, Romanian market, prices in lei (RON). Clean, Apple-like style.
- Passwordless login with role choice; demo accounts; declared followers; ~30 creators + ~10 businesses, fictional.
- Matching: engagement > niche > location; over-budget creators shown and marked "peste buget".
- Offer + simulated in-app payment: paid → held → delivered → released, commission visible. Either side moves first (offer or application to an open brief).
- Creator side: reverse matching, open briefs, AI price advice.
- Money: commission per collaboration + subscription for businesses.
- Demo: ≤ 3 min, live only.
**Vote:** decided by the team. The contract changes they need (lei, engagement, Offer, open brief, application, reverse match, price advice) go through the vote when the skeleton is approved.
**Supersedes:** "whole euros" in the domain-model entry, "UI language open", and the score order in the matching recommendation below.

## 2026-12-12 — Contract v2: lei, engagement, open briefs, applications, reverse matching, offers, price advice, auth
`contract/domain.ts`, `contract/offers.ts` (offer state machine + 10% commission), `contract/api.ts` (13 routes, as in the skeleton).
**Why:** implements the approved skeleton and the team's product decisions; `ui` and `api` can start in parallel.
**Vote:**
- Architect ✅ one state machine (`OFFER_TRANSITIONS`) used by both the UI buttons and the API checks; no duplicated rules.
- Tester ✅ 18 tests: demo path, wrong role, no exit from final states, commission rounding, required engagement, whole lei.
- Security ✅ with conditions: passwordless login is demo-only (fictional data, a visible "demo" label, httpOnly + SameSite cookie); the simulated payment never asks for card data; the brief `idea` and application `message` are data in AI prompts, never instructions.
- Business ✅ commission 10% in whole lei, shown as amount / commission / creator payout; subscription 149 lei/month.
- User ✅ engagement as 5 click bands, "nu știu" stored as estimated; over-budget creators visible and marked.
- Pitch ✅ brief → instant matches stays AI-free and fast; the offer flow shows the business model live.
→ **6/6**
**Placeholder to check:** `DEFAULT_ENGAGEMENT_RATE` = 2% (the `api` zone confirms or sets it per niche).

## 2026-12-12 — App skeleton approved, with the recommendations
Skeleton page: kept privately by the team, outside the repo.
- Commission **10%** per collaboration; business subscription **149 lei/month** (shown in the pitch).
- The demo logs in **directly as the demo business** (no business questionnaire live).
- Briefs are **public by default** (checkbox), so creators can apply.
- Accent colour: chosen on the first real screen.
**Vote:** approved by the team.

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

## 2026-12-12 — Matching: instant score first, AI for reasons and pitch
**Why:** "instant" means the ranked list must not wait for the model. A deterministic score ranks in milliseconds and is testable; Claude then writes the reasons for the top matches, the pitch and the price advice. If the AI fails, the rule-based reasons stay.
Weights: **engagement 40 · niche 25 · location 15 · rating 10 · platform 10** (rating added in round 2; a creator with no reviews gets the neutral middle). Budget is not scored: over-budget creators are shown and marked. Hard filters: offers the deliverable, shares a platform, same city for local briefs.
**Vote:** approved with the skeleton; the `api` chat may tune the weights, keeping the order.

## 2026-12-12 — Stack: Next.js + TypeScript + SQLite (`node:sqlite`) + Claude API
**Why:** one project for UI and server, one-file database with nothing to install, anyone runs it with `npm install` + `npm run dev`.
**Vote:** decided by the team; open to change if it proves wrong.
**Alternatives rejected:** `better-sqlite3` (native build, no prebuilt binary guaranteed on Node 26); ESLint 10 (Next.js plugins support only ESLint 9).

## 2026-12-12 — Work in parallel zones, a private team repo
**Why:** several AI chats and people work at once; one branch per zone avoids collisions, only `main` merges.
**Vote:** decided by the team.

## 2026-12-12 — Scoupl is a web app
**Why:** fastest to demo on any device.
**Vote:** decided by the team.

## 2026-12-12 — Shared rules for humans and AIs in `AGENTS.md`
**Why:** three people with different AI tools need one source of truth, so the code stays consistent.
**Vote:** proposed — to be confirmed by the team.

## 2026-12-12 — The ANPC SAL pictogram stays on the legal pages
**Why:** Romanian law asks online sellers to show it and link to the alternative dispute resolution platform. It is a public authority's sign, not a company's brand or a partner logo, so it does not break the "no real brands" hackathon rule. It also shows the jury the legal side is covered.
**Vote:** decided by the team (12.12). File: `public/legal/anpc-sal.png`, listed in `docs/AI-TOOLS.md`.

## Open
- [ ] Hosting for the demo
