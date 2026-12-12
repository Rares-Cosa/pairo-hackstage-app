# Market figures (for the pitch and the seed data)

Research 12.12.2026. ✓ = seen in the source. ~ = only in a search summary: **verify by hand before the pitch.**
Do not use: any "Europe only" figure (no reliable one exists), any "% of small businesses using influencers" (no source), the "€15–20 bn" figure from blogs.

| Figure | Year | Source |
|---|---|---|
| Influencer marketing in Romania: **€121 m, +8%** ✓ | Jun 2026 | MOCAPP + HypeAuditor — https://www.revistabiz.ro/piata-de-influencer-marketing-din-romania-atinge-un-nou-maxim-istoric-121-de-mil-de-euro/ |
| **76%** of sponsored Instagram posts in RO come from creators **under 50k**; engagement creators 1.71% vs brands 0.57% (~3×) ✓ | 2026 | MOCAPP + HypeAuditor (same link) |
| **324,760** influencer accounts in RO (62,960 IG, 261,800 TikTok), +13.4% ✓ | 2026 | MOCAPP + HypeAuditor |
| Budgets in RO: Instagram 58%, TikTok 35%, YouTube 6% ✓ | 2026 | MOCAPP + HypeAuditor |
| Global market: **$32.55 bn** (2022: $16.4 bn) ✓ | 2025 | https://influencermarketinghub.com/influencer-marketing-statistics/ |
| **26.1 m SMEs in the EU** (99.8% of firms) ✓; RO ~1.04 m SMEs ~ | 2024–2025 | European Commission, Annual Report on European SMEs |
| 51% of marketers plan more nano-creator work, 53% more micro ✓ | 2026 | Influencer Marketing Hub, Benchmark Report 2026 |
| Engagement on 1–10k accounts: TikTok 8.1% / Reels 7.9%; on 1M+ accounts: 7.6% / 4.5% ✓ | 2025 | Influencer Marketing Hub |
| RO price per Instagram post: **nano €60–150, micro €150–450** (~750–2,250 lei); ad usage rights add **+30–50%** ✓ | 2026 | https://quasa.io/ro/media/cat-costa-un-influencer-in-romania-cand-tariful-nu-este-public |
| A large creator marketplace: **brand fee 10%** added to the price (5% on its top paid plan) ✓ (search result of its own pricing page; the page blocks automated reading); **~15% taken from the creator** ~ (third-party reviews only, e.g. https://www.elev8or.io/blog/collabstr-review) | 2026 | the platform's pricing page + third-party reviews (checked 12.12) |
| Advertising in RO: €818 m, online +19% ✓ | 2025 | BRAT |

## CPM and reach (for M1 estimates and M5) — research 12.12.2026, BNR rate 1 USD = 4.94 lei
Seen in the source by the research chat (✓); BNR 11.12.2026: 1 USD = 4.9396 lei.

| Per 1,000 impressions / views | Value | Source |
|---|---|---|
| Meta / Facebook ads, Romania | **~27 lei** ($5.38) ✓ | Lebesgue 2026 — https://lebesgue.io/facebook-ads/facebook-cpm-by-country |
| Meta ads, Romania (range) | 20–30 lei ✓ | DAFE Digital 2026 — https://dafe.ro/en/resources/state-of-online-advertising-in-romania |
| TikTok ads, Romania | 2.5–7.4 lei (weak source) | DAFE (same link) |
| YouTube ads | ~17 lei (CPV 0.13 lei) ✓ | Mega Digital, 2024 data — https://megadigital.ai/en/blog/youtube-ad-benchmarks/ |
| Google Display | ~12.5 lei (likely US) ✓ | Pixis — https://pixis.ai/blog/2025-google-advertising-benchmarks-for-every-industry/ |
| **Creator, Instagram Reels** | **74–222 lei** (US/UK) ✓ | Modash — https://www.modash.io/blog/influencer-marketing-cpm |
| Creator, TikTok | 35–123 lei (US/UK) ✓ | Modash (same link) |

Reach rate per post (Socialinsider, 72.5 m posts ✓ — https://www.socialinsider.io/blog/social-media-reach/ , https://www.socialinsider.io/blog/instagram-hashtag-study/): 1–5k followers **6.65%** · 10–50k **5.50%** · 50–100k **4.50%**; by format Reels 4.1%, carousel 4.5%. Average views of a Reel at 10–50k followers: **~2,460**.
Paintings / decor reference: Meta "art & collectibles" CPA **~172 lei** (global ✓ — https://influee.co/ro/blog/facebook-ads-benchmarks); Google "furniture & decor" CPM 78.8 lei, CPC 4.8 lei (Pixis, likely US).

**What it means (binding for M5 and the pitch):** at raw CPM a creator costs **3–8× more** than an ad. Never say "cheaper views".
The collaboration card leads with **cost per sale** (discount code) → **cost per interaction** → **engagement (~3× brands)** → CPM last.
The argument: the content stays the business's (usage rights) and can be boosted with ads at ~27 lei / 1,000. Creator figures are US/UK; RO is probably lower, but we have no RO micro-creator CPM.
„O reclamă vă dă afișări. Un creator vă dă oameni care au încredere în el, plus clipul, pe care îl puteți promova apoi cu reclamă. Collably vă arată, pentru fiecare colaborare, cât v-a costat o vânzare, nu doar o afișare.”

## Pitch lines (Romanian, as spoken)
1. „În România, influencer marketingul a ajuns la 121 de milioane de euro, iar 76% din postările sponsorizate vin deja de la creatori sub 50.000 de urmăritori.”
2. „Avem peste 324.000 de conturi de creatori și un milion de IMM-uri (26 de milioane în UE). O postare micro costă 150–450 €, un preț pe care și-l permite orice afacere mică.”
3. „Creatorii au de 3 ori engagement-ul brandurilor, iar peste jumătate dintre marketeri vor mai mult nano și micro.”

**Commission argument (checked 12.12, competitors never named — the team):** on the business side we are *not* cheaper (10% is the usual brand fee). The difference is the creator side: **we take nothing from the creator**. Say:
„La noi, creatorul primește tot prețul lui. Comisionul de 10% îl plătește firma, o singură dată, nu din ambele părți.”
Do **not** say "cheaper than other platforms" and do not quote the ~15% creator fee: it is not confirmed by a primary source.

## Rules for the repo
- **Seed data (`demo/`):** fictional creators' prices stay inside the real grid — nano 300–750 lei, micro 750–2,250 lei per post; a reel slightly above. Otherwise the jury notices.
- **Price advice (`src/api/price-advice.ts`):** the formula range gets **+30–50%** when the offer includes ad usage rights (`USAGE_RIGHTS_SURCHARGE` in `contract/domain.ts`).
