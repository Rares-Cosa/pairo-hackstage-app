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

## Pitch lines (Romanian, as spoken)
1. „În România, influencer marketingul a ajuns la 121 de milioane de euro, iar 76% din postările sponsorizate vin deja de la creatori sub 50.000 de urmăritori.”
2. „Avem peste 324.000 de conturi de creatori și un milion de IMM-uri (26 de milioane în UE). O postare micro costă 150–450 €, un preț pe care și-l permite orice afacere mică.”
3. „Creatorii au de 3 ori engagement-ul brandurilor, iar peste jumătate dintre marketeri vor mai mult nano și micro.”

**Commission argument (checked 12.12, competitors never named — Rafael):** on the business side we are *not* cheaper (10% is the usual brand fee). The difference is the creator side: **we take nothing from the creator**. Say:
„La noi, creatorul primește tot prețul lui. Comisionul de 10% îl plătește firma, o singură dată, nu din ambele părți.”
Do **not** say "cheaper than other platforms" and do not quote the ~15% creator fee: it is not confirmed by a primary source.

## Rules for the repo
- **Seed data (`demo/`):** fictional creators' prices stay inside the real grid — nano 300–750 lei, micro 750–2,250 lei per post; a reel slightly above. Otherwise the jury notices.
- **Price advice (`src/api/price-advice.ts`):** the formula range gets **+30–50%** when the offer includes ad usage rights (`USAGE_RIGHTS_SURCHARGE` in `contract/domain.ts`).
