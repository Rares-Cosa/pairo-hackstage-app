# Collably — onboarding: întrebările (propunere 12.12.2026)

Regula: o întrebare rămâne doar dacă schimbă potrivirea (scorul) sau oferta. Doar clicuri, un ecran = o întrebare, sub 60 s.
Toate câmpurile există deja în `contract/domain.ts` și `contract/videographer.ts` — nu trebuie schimbat contractul.

## Creator — 6 ecrane
| # | Întrebarea | Răspuns | Alimentează |
|---|-----------|---------|-------------|
| 1 | Din ce oraș creezi? | oraș (autocomplete) | locația — briefurile locale |
| 2 | Unde ai cea mai mare comunitate? | platforme + urmăritori (chipuri: <5k · 5–15k · 15–50k · 50–150k · 150k+) | platforms.followers |
| 3 | Câte aprecieri + comentarii strânge o postare obișnuită? | un număr | engagementRate = număr ÷ urmăritori → bandă (calculat, nu întrebat în %) |
| 4 | Despre ce creezi? | max 3 nișe | niches (al 2-lea criteriu din scor) |
| 5 | Cine te urmărește cel mai mult? | vârstă (1 chip) + mai mult femei / bărbați / mixt + orașele publicului (până la 3, orașul creatorului precompletat) | audience (M3) + audience.topCities (brief local ↔ creator din alt oraș) — opțional, „Sari peste” |
| 6 | Ce poți livra și de la cât? | livrabile; prețul vine precompletat din formulă, îl ajustează | deliverables.priceFrom |
Rezultat: „Micro-creator · Sneakers & streetwear · Botoșani · Comunitate foarte activă”.

## Business — 5 ecrane
| # | Întrebarea | Răspuns | Alimentează |
|---|-----------|---------|-------------|
| 1 | Ce vindeți? | nume + domeniu (aceleași nișe) | industry |
| 2 | Unde sunt clienții voștri? | local / național / internațional (+ oraș la local) | reach + location |
| 3 | Ce vreți să obțineți? | max 2 obiective (forțează prioritatea) | goals |
| 4 | Cât investiți într-o colaborare? | sub 300 · 300–750 · 750–2.250 · 2.250–5.000 · peste 5.000 lei (grila MARKET.md: nano 300–750, micro 750–2.250) | budget |
| 5 | Cine e clientul vostru tipic? | vârstă + femei/bărbați/mixt | persona (M3) — oglinda ecranului 5 creator, opțional |

## Videograf — 5 ecrane
oraș + cât te deplasezi (km) · ce filmezi (produs/eveniment/film de brand/clipuri reclame) · cu ce (telefon/cameră/pro+dronă) · prețuri (clip / ½ zi / zi) · în câte zile livrezi.

## Categoriile (calculate, nu întrebate)
- Mărime: nano <10k · micro 10–100k · mid 100–500k · macro 500k+
- Comunitate: <1% · 1–3% activă · 3–6% foarte activă · >6% excepțională (benzile din ENGAGEMENT_BANDS)
- Nișă principală + oraș

## Scoase din onboarding
bio, nume afișat (din email), stilul M6 (completat automat la final, vezi decizia 6), portofoliu (videograf: după).

## Decizii echipa (12.12.2026) — toate 4 pe recomandare
1. Engagement-ul se CALCULEAZĂ: creatorul scrie aprecieri + comentarii ale unei postări obișnuite; rate = număr ÷ urmăritori, salvat ca rata (bandă pentru afișare).
2. Publicul (vârstă + femei/bărbați/mixt) rămâne în onboarding, OPȚIONAL („Sari peste”). Aceeași întrebare la business = persona.
3. Business: maximum 2 obiective.
4. Bugetul pe benzi aliniate la grila MARKET.md: sub 300 · 300–750 · 750–2.250 · 2.250–5.000 · peste 5.000 lei.
5. (12.12, propus de chatul 2a, aprobat de echipa) Ecranul „public” include „orașele publicului tău (până la 3)”, cu orașul creatorului precompletat → audience.topCities. Regula din runda 13: un brief local potrivește și un creator din alt oraș dacă orașul brief-ului e în topCities. Cine sare peste ecran: potrivirea locală folosește doar orașul lui.
6. (12.12, decizie echipa transmisă de chatul a9, rândul B6d) Stilul M6 nu e întrebare în onboarding, dar intră cu 15% în scor: la ecranul de final, „Analizează automat” completează stilul din răspunsuri (nișă, platforme, livrabile, public) + link-ul profilului dacă există. Câmpuri marcate `ai`, cu grad de încredere, editabile; AI-ul nu suprascrie ce a scris omul. Niciun profil nou nu are 0 la stil.
