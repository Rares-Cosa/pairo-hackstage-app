# Collably: răspunsurile lui Rafael, rundele 3–5 (12.12.2026, ~11:40–12:00, chatul a9)

Continuă `hackaton-scoupl-chestionar-2026-12-12.md` (rundele 1–2). Răspunsurile sunt **decizii ale lui Rafael** (obligatorii). Toate variantele marcate „recomandat” au fost alese.

> **⚠ ÎNLOCUIT PARȚIAL (~12:30, „Runda 3b” din `hackaton-scoupl-chestionar-2026-12-12.md`):** Rafael a ales ulterior: **toate modulele merg PE BUNE în demo** (campanii, email AI ↔ AI, KPI, stil; fără ecrane statice) și **scorul are 7 criterii: engagement 30 · nișă 20 · stil 15 · locație 15 · persona 10 · recenzii 5 · platformă 5** (50/30/20 e anulat). Emailul AI ↔ AI: agenții negociază singuri, maxim 3 mesaje, omul aprobă. Analiza afacerii (M3): **pregătită în seed** (runda 12). Campania: câte un fir de negociere AI pentru fiecare creator/DJ, în paralel, aprobate odată. Demo-ul îl prezintă doi oameni. Restul de mai jos rămâne valabil.

## Decizii date direct în chat
- **Numele aplicației: Collably** (nu Scoupl).
- **Repo-ul echipei: `Rares-Cosa/hackstage-app` (privat), dar NU pe `main`.** Branch-urile noastre sunt oglindite automat acolo ca `rafael/app`, `rafael/ui`, `rafael/api`, `rafael/demo`.

## Runda 3
| Întrebare | Decizia |
|---|---|
| Pe ce schelet construim? | **Al nostru** (Next.js + SQLite, contractul v3). Din scheletul lui Rareș (`feat/initial-skeleton`) luăm doar ce e bun (ex. opțiunile chestionarului); Rareș și Tudor lucrează pe UI în al nostru. |
| Cât de larg, cu tema „Entertainment 2.0”? | **Creatori + artiști (muzicieni, DJ, trupe) + evenimente** ca a treia parte. |
| Cum vede firma rezultatele? | **Cod de reducere + link unic** pentru fiecare colaborare; firma vede vânzările și clickurile aduse (în demo, cifre simulate). |
| Mai mulți creatori pe un brief? | **Da, o campanie cu 3–5 creatori**: o ofertă și o plată blocată pentru fiecare. |

## Runda 4
| Întrebare | Decizia |
|---|---|
| Ce construim efectiv pentru demo? | **Nucleul + 3 vedete.** Merg de-adevăratelea: brief → matchuri, ofertă, plată simulată, **campanii AI pe cardul de match**, **rezultate cu cod de reducere**, **campanie cu mai mulți creatori**. **Ecrane statice pregătite:** analiza afacerii, potrivirea de stil, email AI ↔ AI, videograful. |
| Scorul în demo | **Simplu: engagement 50 · nișă 30 · locație 20.** Stilul și persona apar pe card ca etichete separate, fără să intre în scor. (Propunerea cu 7 criterii, 30/20/15/15/10/5/5, rămâne pentru după hackathon.) |
| Comisionul la Pro (99 lei/lună) | **7%** (Gratuit: 10%). Îl plătește firma, peste preț. |
| Lansarea pe piață („oul sau găina”) | **Oraș cu oraș, întâi Bacău:** 50–100 de creatori și artiști locali invitați gratuit, apoi firmele locale, apoi orașul următor. |

## Runda 5
| Întrebare | Decizia |
|---|---|
| Ce oferă artiștii | **Toate patru:** set live / concert la eveniment · product placement în videoclip · muzică / jingle pentru reclamă · apariție / meet & greet. |
| Ce perechi intră | **Toate patru:** firmă → creator/artist · eveniment → artiști + creatori · firmă → eveniment (sponsorizare) · creator ↔ creator (colaborare). |
| Scenariul demo | **Sneakers Bacău + lansare cu DJ:** 3 creatori locali pentru reels + un DJ la evenimentul de lansare din magazin. |
| Împărțirea bugetului în campanie | **AI-ul propune** (după prețul și scorul fiecăruia), **firma ajustează** din slidere; totalul nu poate depăși bugetul. |

## Ce schimbă în contract (le face chatul `main/`)
1. Rolurile (runda 12, 2a): **5 roluri SEPARATE**: `creator | artist | videographer | business | event` (artistul NU mai e subtip de creator).
2. Livrabile noi: `live-set`, `product-placement`, `jingle-license`, `appearance`.
3. `Campaign { id, briefId, businessId, budgetLei, allocations[{creatorId, amountLei, source: "ai"|"manual"}] }`, cu suma alocărilor ≤ buget; fiecare alocare devine o `Offer`.
4. `Offer.promoCode` + `Offer.trackingLink` (unice) + `OfferResults { clicks, orders, revenueLei, source: "simulated" }`.
5. Sponsorizare: brief-ul unei firme poate ținti un `event`; colaborare creator ↔ creator = ofertă în care ambele părți sunt creatori.
6. Scor (Runda 3b): `engagement .30 · niche .20 · style .15 · location .15 · persona .10 · reviews .05 · platform .05`.
7. `PLANS.pro.commissionRate = 0.07` (nu mai e provizoriu).
