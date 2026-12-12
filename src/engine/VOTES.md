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

Not checked: real-device speed in the browser (the engine runs on the server in `api`).
