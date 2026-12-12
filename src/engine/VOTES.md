# Engine votes (AGENTS.md §4: 6 roles, Security has veto)

Module-level vote: `docs/DECISIONS.md` 2026-12-12 (M7–M12, 6/6 with the condition that M7–M12 never delay the core path).
Below: one vote per function. ✅ = yes, ❌ = no. Each function has tests in the file next to it.

## M9 — Maths (`math.ts`, tests `math.test.ts`)

| Function | Arch | Test | Sec | Biz | User | Pitch | Result |
|---|---|---|---|---|---|---|---|
| `normalize` | ✅ one place for min–max; `api` matching should call it instead of its own | ✅ 4 tests (equal values, log scale, NaN) | ✅ pure, no input from outside | ✅ no money | ✅ "30 weighs 30" | ✅ | 6/6 |
| `estimateKpi` | ✅ bounded by `REACH_BOUNDS` (docs/MARKET.md), no second rate table | ✅ 6 tests (bounds, order, /0) | ✅ | ✅ a range, never a promise | ✅ low / mid / high + confidence | ✅ "De unde vine" | 6/6 |
| `confidenceOf` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 6/6 |
| `learnedRatio` | ✅ pulled to the benchmark until enough history | ✅ 3 tests | ✅ | ✅ | ✅ "corrected by 3 finished collaborations" | ✅ the app gets smarter | 6/6 |
| `paretoFrontier` | ✅ | ✅ 2 tests (ties) | ✅ | ✅ | ✅ one badge: "Cel mai bun raport" | ✅ | 6/6 |
| `overlap` | ✅ cities from onboarding (`topCities`) + age band | ✅ 3 tests | ✅ | ✅ | ✅ | ✅ | 6/6 |
| `optimizeCampaign` | ✅ costs via `campaignCost`, amounts left to `proposeAllocations` | ✅ proven exact against brute force on 4 budgets; 40 candidates < 1.5 s | ✅ advice only: the business approves, nothing is paid | ✅ Σ(price + commission) ≤ budget, each paid ≥ price | ✅ "best 2–5 for your budget" | ✅ strongest demo moment | 6/6 |
| `sensitivity` | ✅ reuses the optimiser | ✅ | ✅ | ❌→✅ risk of reading as upsell; shown only as a number ("+200 lei → +1 creator, +700 vizualizări"), no nudge text | ✅ | ✅ | 6/6 after the change |
| `commissionRate` | ✅ reads `PLANS`, no copy | ✅ | ✅ | ✅ | ✅ | ✅ | 6/6 |

## M8 — Orchestrator core (`orchestrator.ts`, `checks.ts`, tests `orchestrator.test.ts`)

Not repeated here (already in `src/api/ai-runs.ts`): the 4 s timeout, the input_hash cache and the recorded fallback.

| Function | Arch | Test | Sec | Biz | User | Pitch | Result |
|---|---|---|---|---|---|---|---|
| `ROUTES` / `routeEvent` | ✅ a fixed table, no AI routing | ✅ every type routed, every agent reachable | ✅ predictable: no prompt can choose the agent | ✅ | ✅ a feed with 8 named agents | ✅ | 6/6 |
| `followUp` + `MAX_DEPTH` | ✅ | ✅ stops at depth 2 | ✅ no loops, so the cost is bounded | ✅ | ✅ | ✅ | 6/6 |
| `aiGate` | ✅ enforces `AI_LIMITS` (nobody did before) | ✅ 4 tests | ✅ payments can never reach a model; 429 above 10/min | ✅ $5/day ceiling | ✅ Romanian message; rule answers with no visible break | ✅ | 6/6 |
| `todayActions` | ✅ generic, so e5's actions can use it as they are | ✅ | ✅ | ✅ money first | ✅ at most 3 | ✅ | 6/6 |
| `moneyChecks` / `canApprove` / `checksSummary` | ✅ same shape as e5's mock, so it is a swap | ✅ 5 tests (budget, under price, booked, AI warning) | ❌→✅ first draft let the AI risk vote block alone: an AI could then hold a payment hostage. Changed: AI = `advisory` warning only, rules keep the veto | ✅ commission counted in the budget | ✅ "3/3 verificări ok" | ✅ | 6/6 after the change |
| `needsChecks` | ✅ | ✅ | ✅ votes only on money or irreversible actions (the team) | ✅ | ✅ no vote noise elsewhere | ✅ | 6/6 |

## M10 — Connector fixtures + analysis (`connectors/fixtures.ts`, `connectors/analysis.ts`, tests `analysis.test.ts`)

Designed only: no OAuth, no live call. The fixtures are FICTIONAL (bz-01 "Pasul Sneakers"), `source: "demo-fixture"`, shaped like the documented responses.

| Function | Arch | Test | Sec | Biz | User | Pitch | Result |
|---|---|---|---|---|---|---|---|
| fixtures (GBP, Meta insights, Ad Library, Instagram) | ✅ real shapes, so a real connector swaps in without touching the analysis | ✅ self-consistency test (average, count) | ✅ fictional, no real page or person, nothing fetched | ✅ | ✅ | ✅ "the analysis fills itself" | 6/6 |
| `reviewStats` | ✅ counts only; the AI summary stays in M3 | ✅ caught "preturi" ⊃ "retur": stems now match at word start | ✅ no AI, so review text cannot inject anything | ✅ | ❌→✅ first draft counted "calitate bună, dar livrarea a durat" as praise for delivery; now judged per clause | ✅ | 6/6 after the change |
| `adsByRegion` / `misplacedBudget` | ✅ | ✅ | ✅ advice only, never changes ads | ✅ "Bucharest: 900 lei per sale vs 162 average" | ✅ | ✅ | 6/6 |
| `activeAds` | ✅ | ✅ | ✅ own page only, competitors never shown | ✅ | ✅ | ✅ | 6/6 |
| `zonePotential` | ✅ uses onboarding `topCities` | ✅ | ✅ | ✅ | ✅ "Iași: 18% of followers, only 2 creators" | ✅ | 6/6 |

Not checked: real-device speed in the browser (the engine runs on the server in `api`).
