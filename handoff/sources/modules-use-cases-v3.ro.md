# Collably: modulele, funcțiile și cazurile de folosire (v3.0, 12.12.2026, după rundele 3b, 12, 13–16 și onboarding)

> **Runda 3b (Rafael, ~12:30):** toate modulele din demo merg PE BUNE (fără ecrane statice la stil, email, KPI); scorul are 7 criterii (30/20/15/15/10/5/5). Runda 12: analiza afacerii (L) e **pregătită în seed**; **5 roluri separate**; campania = fire de negociere AI în paralel, aprobate odată; demo-ul îl prezintă **doi oameni**.

**Ce e:** platforma care leagă firmele mici, evenimentele, creatorii și artiștii locali pentru colaborări plătite. AI-ul găsește cine se potrivește, propune campania, iar banii stau blocați până la livrare. HackStage.ai 2026, tema „Entertainment 2.0”, secțiunea Brand Partnerships.

**Surse (toate deciziile lui Rafael sunt obligatorii):** chestionarul, rundele 1–2 (`hackaton-scoupl-chestionar-2026-12-12.md`) și rundele 3–5 (`hackaton-collably-chestionar-runda3-2026-12-12.md`) · modulele noi ale chatului 2a (`hackaton-scoupl-module-noi-2026-12-12.md`) · contractul v3 + `docs/MARKET.md` din repo · ClickUp „Features & Ideas” · pagina lui Tudor (`landing-page`) și scheletul lui Rareș (`feat/initial-skeleton`).
**Înlocuiește** `hackaton-scoupl-module-2026-12-12.md` (v1).

**Cum se citește starea fiecărei funcții:**
- 🟢 **LIVE**: merge de-adevăratelea în demo;
- 🟡 **STATIC**: ecran pregătit, cu date fixe, fără logică;
- ⚪ **DUPĂ**: apare doar în pitch, ca „ce urmează”.

---

## 1. Actorii

| Actor | Cine e (fictiv în demo) | Ce vrea | Ce oferă |
|---|---|---|---|
| **Firmă** | „Pasul Sneakers”, magazin în Bacău | clienți noi, conținut, vânzări măsurabile | bani, produse, brief-uri |
| **Eveniment** | club, festival, lansare | artiști care cântă + creatori care promovează + sponsori | scenă, public, vizibilitate |
| **Creator** | influencer mic/micro, local | colaborări plătite, constante | postări, reels, UGC, video |
| **Artist** | DJ, trupă, muzician | booking-uri, bani, vizibilitate | set live, product placement, jingle, apariții |
| **Videograf** | producție video (rol din M2, 2a) | proiecte de filmare | filmare, montaj (scor fără engagement) |
| **Collably** (platforma) | — | comision + abonament | potrivire, încredere (bani blocați), AI |

Un **cont** are un singur rol. **Cele 5 roluri sunt separate** (creator, artist, videograf, firmă, eveniment): fiecare are profilul, chestionarul și scorul lui (decizia lui Rafael, runda 12).

## 2. Perechile (cine caută pe cine) — toate 4 decise
1. **Firmă → creator / artist** (fluxul de bază).
2. **Eveniment → artiști + creatori** (cine cântă + cine promovează).
3. **Firmă → eveniment** (sponsorizare: firma plătește, primește publicul evenimentului).
4. **Creator ↔ creator** (colaborare, ex. creator + videograf).

Toate patru folosesc **același motor**: brief → potrivire → ofertă → plată blocată → livrare → rezultate. Se schimbă doar cine e „cumpărătorul” și ce livrabile sunt cerute.

---

## 3. Harta modulelor

| # | Modul | Demo | Zona |
|---|---|---|---|
| **A** | Acces, roluri, conturi demo | 🟢 | ui + api |
| **B** | Profiluri și onboarding (chestionare pe rol) | 🟢 creator + firmă · 🟡 artist/eveniment/videograf | ui + api |
| **C** | Briefuri (text liber → AI extrage câmpurile; brief deschis) | 🟢 | ui + api |
| **D** | Motorul de potrivire (7 criterii, ambele sensuri) | 🟢 | api |
| **E** | AI: motive, pitch, sfat de preț | 🟢 | api |
| **F** | ⭐ Campanii AI pe cardul de match (catalog de 15 tipuri, 2a/M1) | 🟢 | api + ui |
| **G** | ⭐ Campanie cu mai mulți creatori + împărțirea bugetului | 🟢 | ui + api |
| **H** | Oferte, aplicări, negociere | 🟢 | ui + api |
| **I** | Plată simulată (escrow) + comision | 🟢 | ui + api |
| **J** | Livrare, revizie, dispută, recenzii | 🟢 | ui + api |
| **K** | ⭐ Rezultate: cod de reducere + link unic, KPI | 🟢 (cifre simulate) | ui + api |
| **L** | Analiza AI a afacerii (2a/M3) | 🟢 afișată din seed (pregătită dinainte) | ui + api |
| **M** | Potrivirea de stil, „ADN-ul brandului” (2a/M6) | 🟢 intră în scor (15%) | ui + api |
| **N** | Email AI ↔ AI cu skill-uri pe nișă (2a/M4) | 🟢 agenții negociază, max 3 mesaje, omul aprobă | ui + api |
| **O** | Panouri (firmă, creator, artist, eveniment) | 🟢 firmă + creator | ui |
| **P** | Model de business: planuri, comision, pagina de prețuri | 🟢 comisionul · 🟡 prețurile | ui |
| **Q** | Prima pagină + demo + pitch | 🟢 | ui + demo |

⭐ = cele 3 „vedete” alese de Rafael pentru demo.

---

## 4. Modulele în detaliu

### A. Acces, roluri, conturi demo
| ID | Funcție | Stare |
|---|---|---|
| A1 | Butoane „Intră ca firmă / creator / artist / eveniment”, cu cont demo gata făcut | 🟢 |
| A2 | Înregistrare fără parolă: nume + rol | 🟢 |
| A3 | Cookie de sesiune semnat, httpOnly, eticheta „DEMO” vizibilă pe ecran | 🟢 |
| A4 | Login real (link pe email), echipe pe cont de firmă | ⚪ |

**UC-A1 · Juriul intră ca firmă.** Prima pagină → „Intră ca firmă” → panoul „Pasul Sneakers”. Rezultat: în 1 click, fără formular.
**Reguli:** fără parole și fără date personale în demo; eticheta „DEMO” e mereu vizibilă.

### B. Profiluri și onboarding
| ID | Funcție | Stare |
|---|---|---|
| B1 | **Creator, 6 ecrane** (decizia de onboarding, 12.12): oraș · platforme + urmăritori pe benzi (<5k · 5–15k · 15–50k · 50–150k · 150k+) · **aprecieri + comentarii la o postare obișnuită → engagement calculat** (se salvează rata, banda e doar afișată) · nișe (max 3) · public „Cine te urmărește?”: vârstă + femei/bărbați/mixt + **orașele publicului (până la 3, orașul creatorului precompletat → `audience.topCities`)** (**opțional**, „Sari peste”; cine sare e potrivit local doar după orașul lui) · livrabile cu prețul **precompletat din formulă** | 🟢 |
| B2 | **Firmă, 5 ecrane:** nume + domeniu · local/național/internațional (+ oraș la local) · **maximum 2 obiective** · buget pe benzi (<300 · 300–750 · 750–2.250 · 2.250–5.000 · 5.000+ lei) · client tipic (opțional; e persona din L) | 🟢 |
| B3 | **Artist:** gen muzical · tip (DJ / trupă / solist) · livrabile (set live, product placement, jingle, apariție) + preț · oraș · rază de deplasare · link-uri cu mostre | 🟡 profiluri gata în date |
| B4 | **Eveniment:** tip (club / festival / lansare) · dată · loc · public estimat · ce caută (artiști, creatori, sponsori) · pachete de sponsorizare | 🟡 |
| B5 | **Videograf, 5 ecrane:** oraș + km deplasare · ce filmează · echipament · prețuri clip / ½ zi / zi · zile de livrare | 🟢 |
| B6 | Bară de progres, Înapoi/Înainte, o întrebare pe ecran, doar clickuri, sub 60 s | 🟢 |
| B6b | **La final, categoria calculată:** nano <10k · micro 10–100k · mid 100–500k · macro 500k+; comunitate <1% · 1–3% activă · 3–6% foarte activă · >6% excepțională; + nișa principală + oraș | 🟢 |
| B6c | **Scoase din onboarding:** bio, nume afișat (vine din email), stilul (M), portofoliul | — |
| B6d | **Stilul utilizatorilor noi (Rafael, 12.12): „Analizează automat” îl completează** la finalul onboarding-ului, din răspunsuri (nișă, platforme, livrabile, public) + link-ul profilului dacă există (**în demo link-ul doar se salvează, nu se descarcă**: date fictive, fără cereri spre URL-uri date de utilizator; în contract: `AnalyzeStyleRequest`, `mergeAiSuggestion`, main 4c7a9fd); câmpurile sunt marcate `ai`, cu grad de încredere, editabile oricând; AI-ul nu suprascrie ce a scris omul. Așa niciun profil nu pornește cu 0 la criteriul de stil (15%). | 🟢 |
| B7 | Sfatul de preț chiar la pasul cu prețul (din E3) | 🟢 |
| B8 | Pagina publică a profilului, cu nota din recenzii | 🟢 |
| B9 | Verificarea urmăritorilor (prin API-urile rețelelor) | ⚪ |

**UC-B1 · Un creator nou se înscrie.** Alege „Creator” → 4 pași din clickuri → la prețul pentru reel vede „creatori similari cer 450–700 lei” → salvează → ajunge în panou, cu firmele și briefurile potrivite. Excepții: engagement lipsă → nu poate continua (e obligatoriu); preț mult sub grilă → avertisment „vă subevaluați”.
**UC-B2 · Un DJ se înscrie.** Alege „Artist” → tip DJ, gen house, set de 2 ore 1.500 lei, apariție 800 lei, rază 100 km → apare în potrivirile evenimentelor și ale firmelor care fac lansări.
**Reguli:** prețurile fictive stau în grila reală din România (nano 300–750 lei, micro 750–2.250 lei pe postare); nimic real în date.

### C. Briefuri
| ID | Funcție | Stare |
|---|---|---|
| C1 | **Brief în text liber** („Vreau 3 reels pentru lansarea colecției de iarnă, Bacău, până în 3.000 lei, plus un DJ la eveniment”) → **AI extrage**: nișă, livrabile, platforme, buget, oraș, dată → firma confirmă câmpurile | 🟢 (~2–3 s, animația „citesc brief-ul…”) |
| C2 | Câmpuri lipsă → AI întreabă doar ce lipsește (`missing`) | 🟢 |
| C3 | **Brief deschis** (public): creatorii/artiștii potriviți îl văd și aplică | 🟢 |
| C4 | Brief cu mai multe livrabile → devine automat **campanie** (G) | 🟢 |
| C5 | Brief pentru sponsorizarea unui eveniment (firmă → eveniment) | 🟡 |
| C6 | Stări: deschis → în lucru → încheiat | 🟢 |
| C7 | Brief creativ generat (mesaje, ce să spună / ce să nu spună), din M | 🟡 |

**UC-C1 · Firma scrie un brief liber** (momentul wow). Textul de mai sus → în 2–3 s câmpurile sunt completate → „Caută” → lista apare în < 1 s.
**Excepții:** buget sub orice preț → nu apare un ecran gol: arată **cei mai apropiați** + sugestia („măriți bugetul la 400 lei → 3 creatori”).
**Securitate:** textul liber e **dată** în prompt, delimitat, niciodată instrucțiune; câmpurile extrase sunt validate din nou de schema `BriefInput`.

### D. Motorul de potrivire
| ID | Funcție | Stare |
|---|---|---|
| D1 | **Scor instant, fără AI, 7 criterii:** engagement 30 · nișă 20 · stil 15 · locație 15 · audiență ↔ persona 10 · recenzii 5 · platformă 5 (locația contează doar la briefuri locale; videograful se scorează fără engagement, 2a/M2) | 🟢 |
| D2 | Filtre dure: oferă livrabilul cerut, pe o platformă cerută; artiștii: în raza de deplasare, liberi la data evenimentului. **La brief local, un creator din alt oraș apare doar dacă orașul firmei e în `audience.topCities` (cele 3 orașe declarate la onboarding)** (runda 13–16) | 🟢 |
| D3 | **„Peste buget”**: apare, dar marcat și pus după ceilalți | 🟢 |
| D4 | **Matchul invers:** creatorul/artistul vede firmele, evenimentele și briefurile deschise potrivite | 🟢 |
| D5 | Pe card: **„Potrivire de stil 87%”**, „Audiența se potrivește cu clienții dvs.”, nota din recenzii (toate intră și în scor) | 🟢 |
| D6 | Zero rezultate → cei mai apropiați + ce să schimbi | 🟢 |
| D7 | Filtre în listă (platformă, buget, oraș), favorite | ⚪ (din ClickUp nice to have) |
| D8 | Vectori locali pentru stil (varianta A, decisă) | 🟢 doar ajută scorul de stil; motivele vin din câmpuri clare |

**UC-D1 · Lista pentru brief-ul de sneakers.** 12 rezultate: primii 3 sunt creatori din Bacău, cu engagement de 6–8% și 12–25k urmăritori; un creator de 300k e pe locul 7, marcat „peste buget”; DJ-ul apare separat, în secțiunea „Pentru eveniment”.
**Gata când:** testele dovedesc ordinea (engagement bate nișa, nișa bate locația), eticheta „peste buget” și filtrul de rază pentru artiști; lista se calculează în < 300 ms.

### E. AI (Claude)
| ID | Funcție | Stare |
|---|---|---|
| E1 | **Motive de potrivire:** 2–3 motive scurte pentru primii 5, care apar pe rând după listă | 🟢 |
| E2 | **Pitch dintr-un click**, politicos, la „dumneavoastră” | 🟢 |
| E3 | **Sfat de preț:** formula (urmăritori × engagement × livrabil, +30–50% pentru drept de reclamă) dă intervalul, AI-ul doar îl explică | 🟢 |
| E4 | **Planul B:** toate răspunsurile AI din scenariu (motive, pitch, campanii, firele AI ↔ AI, verificarea postării) sunt salvate dinainte și se servesc dacă AI-ul nu răspunde în 4 s | 🟢 |
| E5 | Extragerea câmpurilor din brief (C1) | 🟢 |
**Reguli:** cifrele vin din date, nu din model; modelul e setat doar în `src/api/ai.ts`; cheia e doar în `.env`.

### F. ⭐ Campanii AI pe cardul de match (2a/M1)
| ID | Funcție | Stare |
|---|---|---|
| F1 | Butonul „Ce campanii puteți face cu acest creator” pe card → 3 idei din **catalogul fix de 15 tipuri** (ex. „unboxing în magazin”, „challenge pe TikTok”, „outfit of the day”, „DJ set + reel de la lansare”) | 🟢 |
| F2 | Fiecare idee: format, livrabile, preț estimat din prețurile creatorului, KPI estimat din formulă (nu inventat) | 🟢 |
| F3 | „Folosește ideea” → completează brief-ul / oferta | 🟢 |
**UC-F1.** Firma deschide cardul primei creatoare → „Ce campanii puteți face” → alege „Unboxing + cod de reducere” → oferta e precompletată.
**Regulă:** AI-ul alege din catalog și adaptează textul; nu inventează tipuri noi și nici cifre.

### G. ⭐ Campanie cu mai mulți creatori
| ID | Funcție | Stare |
|---|---|---|
| G1 | Firma bifează **maximum 5 oameni**, roluri amestecate (creatori, artist, videograf) → „Creează campania” | 🟢 |
| G2 | **AI-ul propune împărțirea bugetului** după prețul și scorul fiecăruia | 🟢 |
| G3 | **Firma ajustează din slidere**; totalul (cu comisionul) nu poate trece de buget, iar bara arată cât mai rămâne. **Agentul firmei poate negocia cel mult +10% peste alocare** | 🟢 |
| G4 | „Trimite tuturor” → câte o **ofertă pentru fiecare** (H) → **câte un fir de negociere AI ↔ AI pentru fiecare, în paralel** (N) → firma **le aprobă pe toate odată** → plata blocată separat pentru fiecare (I) | 🟢 |
| G5 | Panoul campaniei: cine a acceptat, cine a livrat, banii pe fiecare, rezultatele însumate (K) | 🟢 |
**UC-G1 · Lansarea colecției de iarnă.** Buget 3.000 lei → 3 creatori (700 + 650 + 500 lei) + DJ (900 lei) = 2.750 lei + comision 10% (275 lei) = 3.025 lei → AI-ul semnalează că depășește bugetul cu 25 lei și propune 480 lei pentru al treilea creator → firma acceptă → 4 oferte trimise.
**Reguli:** suma alocărilor + comisionul ≤ buget; fiecare alocare are sursa marcată (`ai` / `manual`).

### H. Oferte, aplicări, negociere
| ID | Funcție | Stare |
|---|---|---|
| H1 | Firma/evenimentul trimite ofertă: livrabil, preț (lei), termen, brief atașat, **drept de folosire în reclame** (da/nu) | 🟢 |
| H2 | Creatorul/artistul **aplică la un brief deschis**, cu prețul lui și un mesaj | 🟢 |
| H3 | Accept / refuz; **la refuz, AI-ul propune următorul creator potrivit** | 🟢 |
| H4 | Contraofertă de preț **doar prin agentul AI** (în firul N), nu manual | 🟢 |
| H5 | Colaborare creator ↔ creator (ambele părți sunt creatori) | 🟡 |
| H6 | Mesaje între părți | ⚪ (în demo, înlocuit de N) |
**Stări (contract v3):** trimisă → acceptată → plătită/blocată → livrată → (revizie) → eliberată | dispută.

### I. Plată simulată (escrow)
| ID | Funcție | Stare |
|---|---|---|
| I1 | **Plătește** (simulat) → banii apar „blocați” | 🟢 |
| I2 | Banda de stare: plătit → blocat → livrat → eliberat | 🟢 |
| I3 | **Comisionul la vedere:** „Preț creator 700 lei · comision Collably 10% = 70 lei · plătiți 770 lei · creatorul primește 700 lei” (Pro: 7%) | 🟢 |
| I4 | Mesajul „Plată simulată, demo” pe ecran; **fără câmpuri de card, fără PDF, fără anulare după plată** | 🟢 |
| I5 | Plată reală, facturare, contract între părți | ⚪ |
**Regulă:** nicăieri date de card; toți banii sunt în lei întregi.

### J. Livrare, revizie, dispută, recenzii
| ID | Funcție | Stare |
|---|---|---|
| J1 | Creatorul apasă „Am livrat” + pune link-ul postării | 🟢 |
| J1b | **Verificarea postării (precheck):** listă ✓/✗ față de brief (mesaje, cod, ce să nu spună) înainte de confirmare | 🟢 intră în demo |
| J2 | Firma confirmă → banii se eliberează; **eliberare automată după 7 zile** dacă nu contestă | 🟢 (cele 7 zile, în demo, cu un buton „+7 zile”) |
| J3 | O revizie inclusă, apoi dispută | 🟢 |
| J4 | Recenzii 1–5 de la ambele părți, după eliberare; nota apare pe profil | 🟢 |

### K. ⭐ Rezultate: cod de reducere + link unic
| ID | Funcție | Stare |
|---|---|---|
| K1 | La acceptarea ofertei se generează automat un **cod de reducere unic** (ex. `ANA10`) și un **link unic** (`collably.ro/r/abc123`) | 🟢 |
| K2 | Panoul de rezultate pe colaborare: clickuri, comenzi, încasări (lei), **cost pe vânzare** | 🟢 cifre simulate, marcate „simulat” |
| K3 | Însumarea pe campanie + comparația „care creator a adus cel mai mult” | 🟢 |
| K4 | Pentru artiști/evenimente: bilete sau intrări aduse prin link | 🟡 |
| K5 | Legătura reală cu magazinul online (Shopify, WooCommerce) sau cu casa de marcat | ⚪ |
**UC-K1.** Colaborarea Anei e încheiată → 412 clickuri, 23 de comenzi cu `ANA10`, 4.140 lei încasări → cost pe vânzare 33 lei → „Ana a adus de 3× mai mult decât a costat”.
**Mesajul pentru juriu (2a, cifre reale):** la CPM brut, creatorul e **mai scump** decât reclama Meta, așa că **nu** vindem pe CPM, ci pe **cost pe vânzare** (codul de reducere) și pe **conținutul refolosibil** (dreptul de folosire).

### L. Analiza AI a afacerii (2a/M3) — 🟢 pregătită în seed, **panou pliabil cu 2 persona editabile**
Panoul „Collably a analizat afacerea dvs.”: recenzii, prezență online, segmente, persona clientului; în demo e un text pregătit pentru „Pasul Sneakers”. În produs, doar cu acordul firmei.

### M. Potrivirea de stil, „ADN-ul brandului” (2a/M6) — 🟢
**Paleta se extrage din logo, în browser**; cardul cu paleta, cele 6 axe de ton ca **slidere editabile** și butonul „Analizează automat” (completează doar câmpurile goale sau marcate `ai`, cu grad de încredere); pe match apare „Potrivire de stil 87%”, care intră în scor cu 15%. **Toți ~40 de utilizatori fictivi au nevoie de un profil de stil în date.**

### N. Email AI ↔ AI (2a/M4) — 🟢
AI-ul firmei și AI-ul creatorului **negociază singuri** (skill-uri pe cele 13 nișe, maxim 3 mesaje), apoi **omul aprobă**. Nimic nu pleacă în afara aplicației (inbox intern). Rezerva pentru demo: firul pregătit, dacă API-ul cade.

### O. Panouri
| Panou | Ce vede | Stare |
|---|---|---|
| Firmă | briefuri, campanii, oferte + starea plății, rezultatele (K) + KPI/CPM (2a/M5) | 🟢 |
| Creator | **pornește din „Oportunități pentru tine”** (firme/briefuri potrivite), oferte, aplicări, sfat de preț, bani blocați/eliberați, nota | 🟢 |
| Artist | evenimente și firme potrivite, booking-uri, calendar | ⚪ scos (DJ-ul nu are panou propriu în demo) |
| Eveniment | artiști + creatori potriviți, sponsori interesați | ⚪ scos din demo |
| Toate | **Clopoțel de notificări** (ofertă nouă, mesaj de la agent, plată, livrare) | 🟢 |

### P. Model de business
| ID | Funcție | Stare |
|---|---|---|
| P1 | Comision plătit de firmă peste preț: **Gratuit 10% · Pro 7%** | 🟢 |
| P2 | Planuri: **Gratuit** (3 briefuri/lună) · **Pro 99 lei/lună** (nelimitat + comision 7%) | 🟡 pagina de prețuri, prima tăiată |
| P3 | Sponsorizarea evenimentelor: același comision | ⚪ |
| P4 | Venituri viitoare: promovarea profilului, analiza afacerii ca serviciu, legătura cu magazinele online | ⚪ |

### Q. Prima pagină, demo, pitch
- Prima pagină (pornind de la cea a lui Tudor, cu corecturile): numele Collably, două butoane, **fără cifre inventate** („3h → 30s” și „78% din audiență” se scot), **prețuri în lei**, fără nume de branduri reale („Volt Energy” se înlocuiește).
- Cifrele din pitch: doar din `docs/MARKET.md` (✓).

---

## 4b. Partea a doua: „centrul de comandă” (Rafael, 12.12, proiectat de 2a ca M7–M12)
Detaliile sunt în `hackaton-scoupl-module-noi-2026-12-12.md`, „Partea a doua”.

| # | Modul (2a) | Ce face | Până mâine |
|---|---|---|---|
| R | M7 Centrul de comandă | un singur ecran: de făcut azi (≤ 3), 4 KPI, brief-ul, fluxul agenților, asistentul; **orice cifră arată „De unde vine”** | 🟢 |
| S | M8 Orchestratorul | magistrală de evenimente, rutare fixă fără AI, 8 agenți pe sectoare; **vot doar la bani/acțiuni ireversibile** (validatorul are veto, omul aprobă) | 🟢 varianta ușoară |
| T | M9 Analiza matematică | normalizare, intervale, Pareto, **campania optimă exactă** (cu penalizare de suprapunere a audiențelor), sensibilitate | 🟢 |
| U | M10 Conectori Google / Meta / Instagram | doar proiectați; demo pe date fictive, în forma API-urilor reale | ⚪ proiectat |
| V | M11 Voce | card „Pro · în curând” | 🟡 card |
| W | M12 Registrul funcțiilor | ce face și ce salvează fiecare funcție | 🟢 |

**Legături cu modulele de mai sus:** T (campania optimă) alimentează G2 (împărțirea bugetului); S trece prin vot pașii din I (plată) și J (eliberare); R adună O (panouri) și clopoțelul.
**Risc:** cu R, S, T și W pe lângă A–Q, ziua de mâine e foarte încărcată; planul B (E4) și înghețarea codului cu 3 ore înainte rămân obligatorii.

---

## 5. Scenariul demo (≤ 3 min, live, laptop + proiector, **Rafael vorbește, Rareș dă clic**, runda 17)

**Prima frază:** „76% din postările sponsorizate vin de la creatori sub 50.000 de urmăritori. Dar nimeni nu-i găsește.”
**Încheierea:** pilot în Bacău: 100 de creatori și 20 de firme în 30 de zile.
**Planul B:** răspunsurile AI din scenariu sunt salvate dinainte și se servesc dacă AI-ul nu răspunde în **4 s**.
**Povestea:** „Pasul Sneakers” din Bacău lansează colecția de iarnă și vrea o lansare în magazin, cu DJ și creatori locali.

| Timp | Ce se vede | Module |
|---|---|---|
| 0:00 | Problema, într-o frază: firmele mici nu găsesc creatori, iar creatorii mici nu găsesc firme. Prima pagină Collably. | Q |
| 0:15 | „Intră ca firmă” → panoul, cu „Collably a analizat afacerea dvs.” (o privire) | A, L |
| 0:25 | **Brief liber** → „citesc brief-ul…” → câmpurile se completează → **matchuri instant**: creatori din Bacău primii, unul marcat „peste buget”, DJ-ul la „Pentru eveniment”, un videograf etichetat, „Potrivire de stil 87%” | C, D, E, M |
| 1:00 | Cardul Anei → **„Ce campanii puteți face”** → 3 idei → „Unboxing + cod de reducere” | F ⭐ |
| 1:25 | Bifează 3 creatori + DJ → **AI-ul împarte bugetul**, firma mută un slider → „Trimite tuturor” → 4 fire **AI ↔ AI** în paralel (max 3 mesaje fiecare) → „Aprobați toate” | G ⭐, N |
| 1:50 | „Intră ca creator” (Ana) → oferta primită + sfatul de preț → acceptă → codul `ANA10` e generat | B, H, E3, K1 |
| 2:10 | Înapoi la firmă → **plătește** (simulat) → bani blocați, comisionul la vedere → Ana „Am livrat” → firma confirmă → eliberat | I, J |
| 2:30 | **Rezultatele:** 23 de comenzi cu `ANA10`, cost pe vânzare 33 lei, totalul campaniei + KPI (vânzare pe cost, nu CPM brut) | K ⭐, 2a/M5 |
| 2:45 | Modelul de bani (10% / Pro 7%) + piața: 121 mil. €, 76% sub 50k + lansarea oraș cu oraș, întâi Bacău | P, Q |

**Ce tăiem, în ordine, dacă nu ajunge timpul:** pagina de prețuri → analiza afacerii (rămâne doar verbal) → contraoferta . **Atenție (pitch 3b):** problema 30 s + demo 2 min + bani + piață; tabelul de mai sus trebuie strâns la 2 minute de demo.

## 6. Lansarea pe piață (pentru pitch)
1. **Bacău:** 50–100 de creatori și artiști locali invitați gratuit (fără niciun comision din partea lor, niciodată).
2. Firmele locale văd că au deja creatori în oraș → primul brief e gratuit.
3. Evenimentele locale (cluburi, festivaluri) aduc dintr-odată artiști, creatori și sponsori.
4. Orașul următor, după același model.

## 6b. Livrare, repo, design (rundele 13–16)
- **Navigare:** bară laterală. **Date demo:** 30 creatori / 10 firme / 4 artiști / 4 videografi / 2 evenimente.
- **Unire:** `main/` aduce branch-urile lui Rareș și Tudor la fiecare unire, dacă trec verificarea (fără să mai aștepte cererea lui Rafael).
- **Repo:** Rareș și Tudor lucrează în repo-ul lui Rareș pe branch-urile lor (`rares/*`, `tudor/*`); `main/` le unește; `sales379` rămâne doar al lui Rafael (oglindit ca `rafael/*`).
- **Demo:** rulează local pe laptop; **codul se îngheață cu 3 ore înainte**, apoi tag-ul `demo-final`.
- **Design (Rafael, 12.12, după runda 16, ÎNLOCUIEȘTE tema luminoasă):** **designul lui Tudor din landing-ul Collably**: fundal ink #07060B, panel #0E0D14, linii #1E1C26, violet #7C5CFF + coral #FF6B4A, cream #F4F1EA, grain; Outfit + JetBrains Mono (servite local); animații la apăsare, asset-uri 3D din Blender, accent pe UX. Prototip: `~/brand-partnership-hackaton/_landing-local/` (index.html, app.html, img/). Avatare cu inițiale.

## 7. Ce se schimbă în contract (le face chatul `main/`)
Lista e în `hackaton-collably-chestionar-runda3-2026-12-12.md`, secțiunea „Ce schimbă în contract”: rolurile `artist`/`event`, cele 4 livrabile noi, `Campaign` + alocări, `promoCode`/`trackingLink`/`OfferResults`, sponsorizarea, scorul 50/30/20, Pro 7%. Plus din acest document: disponibilitatea artistului la dată (D2), raza de deplasare (B3).

## 8. Ce mai e deschis
2. **Riscul de timp:** cu toate modulele live, mâine e foarte strâns; rezervele pregătite (E4, firul N) sunt obligatorii.
3. **Împărțirea muncii:** cine face UI-ul (Rareș, Tudor), cine face API-ul și demo-ul, pe noul schelet.
4. **Redenumirea Scoupl → Collably** în repo (chatul `main/`).
5. **Unirea cu munca lui Rareș și a lui Tudor:** ce opțiuni din chestionarul lui Rareș preluăm; pagina lui Tudor, cu corecturile de mai sus.
