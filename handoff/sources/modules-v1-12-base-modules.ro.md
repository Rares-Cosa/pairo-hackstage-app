# Scoupl — funcțiile și modulele aplicației (12.12.2026, actualizat 11:35 după contractul v3)

**Surse:** chestionarul lui Rafael (`hackaton-scoupl-chestionar-2026-12-12.md`), lista din ClickUp „Features & Ideas → List” (21 must have + 9 nice to have + 3 adăugate), `docs/PRODUCT.md`, `docs/DECISIONS.md`, `contract/domain.ts` + `api.ts` din `sales379/brand-partnership-hackaton`. Repo-ul lui Rareș (`hackstage-app`) are doar commitul inițial; chatul echipei din ClickUp nu are idei de produs.
**Regula de prioritate:** unde ClickUp și chestionarul se contrazic, câștigă chestionarul (e mai nou și e decizia lui Rafael).

**Prioritate:** **P0** = intră în demo (fără el demo-ul pică) · **P1** = dacă rămâne timp azi/mâine · **P2** = doar în pitch, ca „ce urmează”.

---

## Pe scurt: 12 module

| # | Modul | Ce rezolvă | Prioritate | Zona |
|---|-------|-----------|-----------|------|
| M1 | Acces și roluri | intri fără parolă, alegi rolul | P0 | ui + api |
| M2 | Chestionar creator | profilul creatorului în < 1 min | P0 | ui + api |
| M3 | Chestionar firmă | profilul firmei în < 1 min | P0 | ui + api |
| M4 | Profiluri și date demo | ~30 creatori, ~10 firme, toate fictive | P0 | api + demo |
| M5 | Briefuri | firma descrie ce vrea; brief public | P0 | ui + api |
| M6 | Motorul de potrivire | scor instant, ambele sensuri | P0 | api |
| M7 | AI (Claude) | motive, pitch, sfat de preț | P0 | api |
| M8 | Oferte și aplicări | firma oferă, creatorul aplică, celălalt răspunde | P0 | ui + api |
| M9 | Plată simulată (escrow) | plătit → blocat → livrat → eliberat, cu comision | P0 | ui + api |
| M10 | Panouri | ecranul principal pentru firmă și pentru creator | P0 | ui |
| M11 | Model de business | comision + abonament firme, la vedere | P0 (afișat) / P2 (real) | ui + pitch |
| M12 | Prima pagină + demo + pitch | juriul înțelege în 5 secunde | P0 | ui + demo |

Transversal (în toate modulele): interfață în **română**, prețuri în **lei**, stil curat tip Apple, merge pe telefon, date doar fictive, uneltele AI declarate în `docs/AI-TOOLS.md`.

---

## M1 — Acces și roluri (P0)
**Scop:** juriul intră în aplicație în 2 clickuri, fără parolă.
**Funcții:**
- P0 **Conturi demo gata făcute:** butoane „Intră ca firmă” / „Intră ca creator” + listă de conturi fictive (ex. „Atelier Sneakers Iași”, „Ana, creator fitness Cluj”).
- P0 **Alegerea rolului** la înregistrare: creator sau firmă (ClickUp „Role selection”).
- P1 Înregistrare nouă fără parolă (doar nume + rol; fără email în demo → nimic personal de protejat).
- P2 Login real (email cu link), roluri noi (videografi, editori — ClickUp nice to have).
**Date:** `Session { profileId, role }` într-un cookie semnat.
**Gata când:** din prima pagină ajungi în panoul firmei în ≤ 2 clickuri.

## M2 — Chestionar creator (P0)
**Scop:** profilul creatorului, doar cu clickuri, sub un minut.
**Pași (P0):** 1) platforme + urmăritori (declarați, fără verificare) + **engagement** (opțional, cu „nu știu” → valoare implicită); 2) nișe (max 3); 3) ce livrează + preț de la (lei); 4) orașul.
- P0 bară de progres, Înapoi / Înainte (ClickUp).
- P1 **Sfat de preț AI** chiar la pasul 3 („creatori similari cer 400–700 lei pe reel”, vezi M7).
- P1 editarea răspunsurilor + matchuri recalculate (ClickUp nice to have).
**Diferență față de ClickUp:** „audience size range” devine număr exact de urmăritori; „content type” devine „ce livrează + preț” (deja în contract).

## M3 — Chestionar firmă (P0)
**Pași (P0):** 1) industria; 2) raza (local / național / internațional) + orașul; 3) obiective (notorietate, vânzări, lansare…); 4) buget (interval în lei).
- P0 bară de progres, Înapoi / Înainte.
- P1 alegerea abonamentului la final (vezi M11), doar afișat.

## M4 — Profiluri și date demo (P0)
**Scop:** potrivirea rulează pe date salvate, iar demo-ul are cu cine să potrivească.
- P0 salvarea profilurilor în SQLite (ClickUp „Save profiles”).
- P0 **~30 creatori + ~10 firme fictive**, într-un singur fișier în `demo/`, marcat fictiv. Distribuite ca demo-ul să arate toate cazurile: creatori mici cu engagement mare, creatori mari cu engagement mic, câțiva peste buget, câțiva din alt oraș.
- P0 pagina publică a creatorului: platforme, urmăritori, engagement, nișe, prețuri, oraș.
- P1 pagina publică a firmei.
**Regulă:** nimic real (fără persoane, firme sau branduri existente, fără logo-uri reale).

## M5 — Briefuri (P0)
**Scop:** firma spune „vreau X, în nișa Y, cu bugetul Z”.
- P0 **formular de brief:** ideea (text liber), nișa, ce livrabil, platformele, bugetul (lei), raza + orașul.
- P0 **brief public (deschis):** firma îl publică, iar creatorii potriviți îl văd și aplică (M8).
- P1 brief închis (doar pentru matchuri, nepublicat).
- P1 starea briefului: deschis → în lucru → încheiat.
**Date noi:** `Brief` primește `id`, `businessId`, `visibility: "open" | "private"`, `status`.

## M6 — Motorul de potrivire (P0) — inima demo-ului
**Scop:** momentul wow: **brief → matchuri instant**.
- P0 **Scor instant (fără AI, în milisecunde):** engagement → nișă → locație, în această ordine de importanță. Propunere de ponderi: **engagement 50 · nișă 30 · locație 20** (locația contează doar la briefuri locale; la cele naționale primește toată lumea punctajul).
  - Engagement lipsă → valoare implicită pe nișă, marcată „estimat”.
  - Filtre dure: oferă livrabilul cerut, pe cel puțin una din platformele cerute.
- P0 **Peste buget:** creatorii scumpi **apar**, dar marcați „peste buget” și puși după ceilalți (decizia lui Rafael).
- P0 **Matchul invers:** creatorul vede firmele potrivite și **briefurile deschise** potrivite (aceeași formulă, în oglindă).
- P1 filtre în listă: platformă, buget, oraș (ClickUp nice to have).
- P1 favorite (ClickUp nice to have).
**Gata când:** brief trimis → listă ordonată în < 300 ms; testele acoperă ordinea (engagement bate nișa, nișa bate locația) și eticheta „peste buget”.
**Diferență față de DECISIONS:** acolo ordinea era nișă, preț, platformă, oraș, audiență; trebuie refăcută (o refac `main/` + `api/`).

## M7 — AI cu Claude (P0)
**Scop:** valoarea AI pe care o vede juriul, fără să întârzie lista.
- P0 **Motive de potrivire:** 2–3 motive scurte pentru primele matchuri, generate după afișarea listei, care apar pe rând (lista nu așteaptă modelul).
- P0 **Pitch dintr-un click** pentru matchul ales (ClickUp).
- P0 **Sfat de preț pentru creator:** interval în lei, calculat din creatorii similari din baza de date (nișă, urmăritori, livrabil); AI doar explică cifra. **Cifra vine din date, nu din model** (fără statistici inventate).
- P1 editarea și copierea pitch-ului; tonul formal / prietenos (ClickUp nice to have).
- P1 **Rezervă pentru demo:** motive și pitch pregătite dinainte pentru briefurile din scenariu, dacă rețeaua sau API-ul cad (demo-ul e doar live).
**Securitate:** textul liber (idee, bio) intră în prompt ca date delimitate, nu ca instrucțiuni; cheia doar în `.env`, modelul doar în `src/api/ai.ts`.

## M8 — Oferte și aplicări (P0)
**Scop:** după pitch, colaborarea pornește în aplicație. Prima mișcare o poate face oricare parte.
- P0 **Firma trimite ofertă** unui creator (din match): brief, livrabil, preț în lei, termen.
- P0 **Creatorul aplică la un brief deschis**, cu prețul lui și un mesaj (poate fi pitch-ul AI din perspectiva creatorului).
- P0 **Accept / refuz** de cealaltă parte (în ClickUp era nice to have; chestionarul îl face obligatoriu).
- P1 contraofertă de preț.
- P2 mesaje în aplicație.
**Date noi:** `Offer { id, briefId, businessId, creatorId, initiatedBy: "business" | "creator", priceRon, deliverable, status }`.

## M9 — Plată simulată / escrow (P0)
**Scop:** juriul vede cum circulă banii și cum câștigă platforma. **Nu există bani reali.**
- P0 **Pașii plății:** plătit → bani blocați → livrat → eliberat, cu o bandă de stare vizibilă pe ofertă.
- P0 **Comisionul la vedere** pe fiecare ofertă: „Prețul creatorului 1.000 lei · comision Scoupl 10% = 100 lei, plătit de firmă peste preț · Firma plătește 1.100 lei · Creatorul primește 1.000 lei” (contract v3: creatorul își păstrează prețul întreg).
- P0 cine apasă fiecare pas: firma „Plătește” (simulat) → creatorul „Am livrat” → firma „Confirmă” → banii se eliberează.
- P1 anulare / dispută (doar starea, fără logică).
- P2 plată reală (procesator de plăți, facturare, contract între părți).
**Date noi:** `Offer.paymentStatus: "unpaid" | "paid" | "held" | "delivered" | "released"`, `commissionPct`, `commissionRon`, `payoutRon`. Toți banii în lei întregi.
**Regulă:** pe ecran scrie clar „plată simulată, demo”, ca nimeni să nu creadă că plătește de-adevăratelea.

## M10 — Panouri (P0)
- P0 **Panoul firmei:** briefurile mele, matchurile pe fiecare brief, ofertele și starea plății.
- P0 **Panoul creatorului:** firme potrivite, briefuri deschise potrivite, ofertele primite / aplicările mele, sfatul de preț, banii (blocați / eliberați).
- P0 pagina unui match: profilul, motivele, pitch-ul, butonul de ofertă (ClickUp „Match detail page”).
- P1 notificări pentru matchuri noi (ClickUp nice to have).

## M11 — Model de business (P0 afișat / P2 real)
**Scop:** juriul punctează business-ul, deci modelul trebuie să se vadă în aplicație, nu doar în slide-uri.
- P0 **Comision pe colaborare**, afișat în M9.
- P0 **Abonament pentru firme** (contract v3): **Gratuit** 0 lei, 3 briefuri/lună, comision 10% · **Pro** 99 lei/lună, briefuri nelimitate, comision 7% (7% e provizoriu). Pagina „Prețuri” doar afișează, plățile nu funcționează.
- P2 abonamente reale, facturare.
**Decis în contract v3 (main/, 12.12):** comisionul îl plătește firma peste preț; Gratuit 10%, Pro 99 lei + 7%. **Rămâne de fixat de Rafael:** cei 7% de la Pro.

## M12 — Prima pagină, demo și pitch (P0)
- P0 **Prima pagină:** în 5 secunde: „Firmele mici găsesc creatori, creatorii mici găsesc firme”, cu două butoane (firmă / creator). Fără cifre sau testimoniale inventate.
- P0 **Scenariul de demo ≤ 3 min, live** (în `demo/`):
  1. (0:00) problema, într-o propoziție, pe prima pagină;
  2. (0:20) „Intră ca firmă” → brief local → **matchuri instant**, cu „peste buget” marcat → motive AI;
  3. (1:20) pitch dintr-un click → ofertă;
  4. (1:50) „Intră ca creator” → oferta primită + sfat de preț → acceptă;
  5. (2:20) plată simulată: plătit → blocat → livrat → eliberat, comisionul la vedere;
  6. (2:45) modelul de business: comision + abonament.
- P0 prezentarea finală: problemă, soluție, demo, business (ClickUp).
- P0 lista uneltelor AI și a bibliotecilor (ClickUp, regula hackathonului).
- ClickUp „Demo video”: **scos** (Rafael: doar live, fără video de rezervă). Rezerva reală e M7 P1.

---

## Ce se schimbă în contract (le face chatul `main/`)
1. `Euros` → `Lei` (întregi) peste tot.
2. `engagementRate`: rămâne opțional la introducere, dar potrivirea folosește o valoare implicită marcată `engagementEstimated: true`.
3. Entități noi: `Brief` cu `id/businessId/visibility/status`; `Offer` (M8 + M9); `PriceAdvice { minRon, maxRon, basedOn }`; `Session`.
4. Rute noi: `GET /api/briefs/open`, `POST /api/briefs`, `GET /api/matches/for-creator`, `POST /api/offers`, `POST /api/offers/:id/respond`, `POST /api/offers/:id/payment` (pas următor), `POST /api/price-advice`, `POST /api/session/demo`.
5. `Match` primește `overBudget: boolean` și `engagementEstimated: boolean`.
6. DECISIONS: limba interfeței = română; ordinea scorului = engagement → nișă → locație.

## Ce se schimbă în ClickUp
- **De adăugat (P0):** Brief public + aplicarea creatorului · Matchul invers (creator → firme/briefuri) · Sfat de preț AI · Ofertă + accept/refuz · Plată simulată cu pașii + comision · Pagina de prețuri (abonament) · Conturi demo fără parolă · Eticheta „peste buget” · Rezervă AI pentru demo.
- **De mutat la must have:** „Send partnership request in-app” și „Accept / decline a request” (acum sunt oferte, M8).
- **De schimbat:** „audience size range” → urmăritori exacți + engagement; „content type” → livrabile + preț.
- **De scos sau de trecut la nice to have:** „Demo video”.

## Votul celor 6 perspective (pe setul de module)
- Arhitect ✅ 12 module, fiecare cu datele lui; scorul e separat de AI; nimic dublat.
- Tester ✅ cu condiție: teste pe ordinea scorului, pe „peste buget” și pe trecerile de stare ale plății; rezerva AI pentru demo-ul live.
- Securitate ✅ fără bani reali, fără date personale (fără email în demo), textul liber delimitat în prompturi, plata marcată „simulată”.
- Business ✅ cu condiție: Rafael fixează comisionul și prețurile planurilor înainte de pitch.
- Utilizator ✅ ambele părți au un drum clar; „peste buget” și „estimat” se înțeleg dintr-o privire.
- Pitch ✅ demo-ul atinge ideea (match instant + AI) și business-ul (comision + abonament) în 3 minute.
→ **6/6, cu cele 2 condiții de mai sus.**

## De decis de Rafael
1. Comisionul la Pro (provizoriu 7%; Gratuit 10% și Pro 99 lei sunt deja în contractul v3).
2. Numele aplicației: **Scoupl** (repo-ul nostru) sau **Collably** (pagina lui Tudor din 12.12, 11:25).
3. Ponderile scorului (propunere: 50 / 30 / 20).
4. Cine construiește ce: Rafael (backend, AI, logică, pitch), Rareș și Tudor (interfață, design?).
