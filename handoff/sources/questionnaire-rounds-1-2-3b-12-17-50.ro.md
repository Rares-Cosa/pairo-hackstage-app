# Scoupl: răspunsurile lui Rafael la chestionar (12.12.2026)

## Hackatonul
- Jurizarea: **inovație/idee** + **business/piață**.
- Termen: **azi/mâine**, demo **≤ 3 min**, doar **live** (fără video de rezervă).
- Problema: **ambele părți la fel**. Firmele mici nu găsesc creatori, iar creatorii mici nu găsesc firme.

## Produsul
- După pitch: **ofertă + plată în aplicație**.
- Creatorul vede: **firme potrivite pentru el** (match invers), **briefuri deschise** (aplică la ele), **sfaturi de preț de la AI**.
- Urmăritori: **declarați, fără verificare** în demo.
- Bani: **comision pe colaborare + abonament pentru firme**.

## Demo
- Plata e **simulată**, fără bani reali.
- Pașii plății: **plătit → bani blocați → livrat → eliberat**, cu comisionul Scoupl la vedere.
- Limba **română**, piața **România**, prețuri în **lei (RON)**.
- Momentul wow: **brief → matchuri instant**.
- Date fictive: **~30 creatori, ~10 firme**.
- Cont: **fără parolă**, alegi rolul (conturi demo gata făcute).
- Stil: **curat, tip Apple**.

## Logica
- Scorul: **engagement**, apoi **nișa**, apoi **locația**.
- Creatorul peste buget apare, marcat **„peste buget”**.
- Prima mișcare o pot face **ambii**: firma trimite ofertă, creatorul aplică la brief.


## Runda 2 (6–10), adăugată 12.12

### Diferențiere (puncte la „idee”)
- Toate patru: **creatori mici și locali**, **brief → rezultat instant**, **AI explică de ce**, **bani blocați = încredere**.
- Scenariul demo: **magazin local de sneakers din Bacău**.
- Concurenții: nu contează, nu-i pomenim.

### Bani (puncte la „business”)
- Comision **10%**, plătit de firmă peste preț.
- Abonament: **Gratis** (3 briefuri pe lună) + **Pro 99 lei/lună** (nelimitat + comision mai mic).
- Pagina de prețuri e **în aplicație**. E prima tăiată dacă nu ajunge timpul.
- Cifrele de piață vin din surse reale RO/UE (secțiunea „Cifre de piață”, mai jos).

### Oferta
- Conține: **preț + livrabil**, **termen de livrare**, **brief-ul atașat**, **dreptul de folosire** (firma poate refolosi clipul în reclame).
- Livrarea: banii se **eliberează automat după X zile** dacă firma nu contestă (propun 7 zile).
- Nemulțumire: **o revizie inclusă, apoi dispută**.
- Recenzii: **ambele părți, 1–5 stele**. Nota intră în scorul de potrivire.

### AI
- Pitch-ul: **politicos, la „dumneavoastră”** (stil email de afaceri).
- Sfatul de preț: **formulă** (urmăritori × engagement × livrabil → interval în lei) + **AI explică** de ce.
- Brief-ul: **text liber → AI extrage câmpurile** (nișă, livrabil, buget, oraș, platforme). Apoi matchurile vin instant.
- Zero rezultate: arată **cei mai apropiați** + **ce să schimbi** („măriți bugetul la 400 lei → 3 creatori”).

### Demo și priorități
- Acceptăm ~2–3 s pentru extragerea AI, cu animația „citesc brief-ul…”, apoi lista în <1 s.
- **Engagement obligatoriu** la înscriere.
- Tăiem primul: **pagina de prețuri**.
- Prezentarea: **laptop + proiector**, întâi desktop.

### Ce mai trebuie schimbat în contract (pe lângă cele de mai sus)
6. `engagementRate` devine obligatoriu (nu mai e opțional).
7. Brief: intrare de text liber + endpoint de extragere (ex. `POST /api/brief/parse` → Brief).
8. Offer: preț, livrabil, termen, brief, drept de folosire (da/nu), stări `trimisă → acceptată → plătită/blocată → livrată → (revizie) → eliberată | dispută`, comision 10%, eliberare automată după 7 zile.
9. Review: de la cine, pentru cine, 1–5, text. Media intră în scor.
10. Plan de abonament pe firmă: `free | pro`.
11. Match: steag `overBudget` + răspunsul pentru zero rezultate (cei mai apropiați + sugestii).
12. PriceAdvice: interval min–max în lei + explicație.

## Cifre de piață (cercetare 12.12, surse reale)
✓ = cifra văzută în sursă. ~ = apare doar în rezumatul căutării; verificați de mână înainte de pitch.

| Cifra | An | Sursa |
|---|---|---|
| Influencer marketing în România: **121 mil. €, +8%** ✓ | iun. 2026 | MOCAPP + HypeAuditor: https://www.revistabiz.ro/piata-de-influencer-marketing-din-romania-atinge-un-nou-maxim-istoric-121-de-mil-de-euro/ |
| **76%** din postările sponsorizate pe Instagram din RO vin de la creatori **sub 50k**; engagement influenceri 1,71% față de branduri 0,57% (~3×) ✓ | 2026 | MOCAPP + HypeAuditor (același link) |
| **324.760** conturi de influenceri în RO (62.960 IG, 261.800 TikTok), +13,4% ✓ | 2026 | MOCAPP + HypeAuditor |
| Bugetele în RO: Instagram 58%, TikTok 35%, YouTube 6% ✓ | 2026 | MOCAPP + HypeAuditor |
| Piața globală: **32,55 mld. $** (2022: 16,4) ✓ | 2025 | https://influencermarketinghub.com/influencer-marketing-statistics/ |
| **26,1 mil. IMM-uri în UE** (99,8% din firme) ✓; RO: ~1,04 mil. IMM-uri (suma mea din fișa CE) ~ | 2024–2025 | Comisia Europeană, Annual Report on European SMEs |
| 51% din marketeri vor mai mult cu nano-creatori, 53% cu micro ✓ | 2026 | IMH Benchmark Report 2026 |
| Engagement pe conturi de 1–10k: TikTok 8,1% / Reels 7,9%; pe conturi de peste 1M: 7,6% / 4,5% ✓ | 2025 | IMH |
| Prețuri RO pentru o postare IG: **nano 60–150 €, micro 150–450 €** (~750–2.250 lei); drepturile de reclamă adaugă +30–50% ✓ | 2026 | https://quasa.io/ro/media/cat-costa-un-influencer-in-romania-cand-tariful-nu-este-public |
| Concurentul de tip marketplace ia ~15% de la creator + 5–10% de la brand ~ | 2025–2026 | pagina de prețuri Collabstr (de verificat) |
| Publicitatea în RO: 818 mil. €, online +19% ✓ | 2025 | BRAT |

**Nu folosiți:** o cifră doar pentru Europa (nu există una de încredere), un procent „firme mici care folosesc influenceri” (nu există sursă) și cifra „15–20 mld. €” de pe bloguri.

**Fraze pentru pitch:**
1. „În România, influencer marketingul a ajuns la 121 de milioane de euro, iar 76% din postările sponsorizate vin deja de la creatori sub 50.000 de urmăritori.”
2. „Avem peste 324.000 de conturi de creatori și un milion de IMM-uri (26 de milioane în UE). O postare micro costă 150–450 €, un preț pe care și-l permite orice afacere mică.”
3. „Creatorii au de 3 ori engagement-ul brandurilor, iar peste jumătate dintre marketeri vor mai mult nano și micro.”

**Pentru datele de test:** prețurile creatorilor fictivi trebuie să stea în grila reală (nano 300–750 lei, micro 750–2.250 lei pe postare; reel-ul puțin peste). Altfel juriul observă.
**Pentru business:** în pitch spunem doar „sub comisioanele obișnuite ale marketplace-urilor”, fără nume (Rafael: concurenții nu se pomenesc), și numai după ce cifra ~15% + 5–10% e verificată de mână. Copia oficială e în repo: docs/MARKET.md (a84d070).

## Runda 3 (chatul a9, ~11:40–12:00)
Detaliile sunt în `hackaton-collably-chestionar-runda3-2026-12-12.md`. Pe scurt:
- **Numele: Collably.** Stack-ul: **al nostru** (Next.js + SQLite). Repo-ul echipei: Rares-Cosa/hackstage-app, branch-urile `rafael/*`.
- Intră **artiștii** (muzicieni, DJ, trupe) și **evenimentele**, cu 4 livrabile noi (set live, product placement, jingle, apariție) și 4 perechi (firmă → creator/artist, eveniment → artiști + creatori, firmă → eveniment, creator ↔ creator).
- Rezultatele vin prin **cod de reducere + link unic** pe fiecare colaborare (cifre simulate în demo).
- **Campanie cu 3–5 creatori**: AI-ul împarte bugetul, firma ajustează.
- Scenariul: **sneakers Bacău + DJ la lansare**. Lansarea pe piață: oraș cu oraș, întâi Bacău.
- Comision Pro: **7%** (confirmat).

## Runda 3b (chatul 2a, ~12:30), ÎNLOCUIEȘTE runda 3 unde se contrazic
Rafael a fost întrebat explicit despre contradicții și a ales:
- **În demo merg PE BUNE toate modulele:** M1 campanii, M4 email AI ↔ AI, M5 KPI, M6 potrivirea de stil. Plus nucleul și cele 3 vedete din runda 3 (campanii pe card, cod de reducere, campanie cu 3–5 creatori). **Nu mai sunt ecrane statice** pentru stil, email și KPI.
- **Scorul are 7 criterii: engagement 30 · nișă 20 · stil 15 · locație 15 · persona 10 · recenzii 5 · platformă 5.** Stilul și persona intră în scor (nu mai sunt doar etichete). Varianta simplă 50/30/20 din runda 3 e anulată.
- **Videograful** apare în rezultate, cu etichetă (3–4 în date).
- **Emailul AI ↔ AI:** agenții negociază singuri (maxim 3 mesaje), **omul aprobă la final**.
- **Pitch-ul de 3 minute:** problema (30 s) → demo live (2 min) → bani (model de business) → piață (cifre RO).

## Runda 12 (chatul 2a, ~12:40)
- **Analiza afacerii (M3): pregătită în date** (apare instant). Persona intră oricum în scor.
- **Campania cu 3–5 creatori + DJ:** câte un **fir de negociere AI pentru fiecare, în paralel**. Firma vede toate negocierile odată și le aprobă pe toate.
- **Rolurile sunt separate, 5 la număr: creator · artist · videograf · firmă · eveniment.** Fiecare are livrabilele lui.
- **Demo-ul îl prezintă doi oameni:** unul vorbește, celălalt dă clic.

## Rundele 13–16 (chatul 2a, ~13:00): logică, design, branch-uri, module

### Logică
- **Brief local:** apare și un creator din alt oraș, **dacă orașul brief-ului e în top 3 orașe ale audienței lui** (contează unde e publicul, nu unde stă el).
- **Refuz într-o campanie:** **AI-ul propune următorul din listă**, cu același buget. Firma aprobă înlocuitorul.
- **Eliberarea după 7 zile:** în demo **firma confirmă manual**. Cele 7 zile apar doar ca text („se eliberează automat pe 19.12”).
- **La scor egal și același preț:** câștigă **cel cu mai multe vizualizări estimate** (urmăritori × rata de reach).

### Design
- Accent **albastru electric**. **Temă luminoasă** (proiector).
- Creatorii fictivi au **inițiale colorate, fără poze** (zero risc de chipuri reale).
- **Cardul de match arată fără clic:** scorul + 2 motive · prețul + „peste buget” · potrivirea de stil % + paleta · vizualizările estimate + engagement.

### Branch-uri și lucru în echipă
- **Rareș și Tudor lucrează în repo-ul lui Rareș, pe branch-uri proprii** (ex. `rares/ui`, `tudor/landing`). Chatul `main/` le aduce și le unește. **Repo-ul nostru (sales379) rămâne doar al lui Rafael.**
- **Demo-ul rulează local, de pe laptop** (SQLite, fără deploy). Hotspot de rezervă pentru apelurile AI.
- **Codul se îngheață cu 3 ore înainte de demo**, pentru 5–6 repetiții.
- Versiunea finală: **tagul `demo-final` pe main**.

### Module
- **DJ-ul (artistul)** apare doar în rezultate + ofertă, **fără panou propriu**. Evenimentul e un brief al firmei.
- **Contraoferta** există doar prin agentul AI, în negociere (fără ecran separat).
- **Verificarea postării înainte de publicare (M6) intră ÎN DEMO**: creatorul încarcă textul și coperta, AI-ul bifează mesajele obligatorii, interdicțiile, marcajul de publicitate, tonul și culorile.
- **Notificări:** clopoțel în aplicație, fără emailuri reale.

### Onboarding (Rafael, ~13:20)
- Ecranul **„public” (opțional)** întreabă și **„orașele publicului tău (până la 3)”**, cu orașul creatorului precompletat. Datele intră în `audience.topCities` și alimentează regula din runda 13 (brief local → creator din alt oraș, dacă orașul e în top 3).
- Fallback: creatorul care sare peste ecran e potrivit local doar după orașul lui.
- **Stilul la utilizatorii noi** (Rafael, prin chatul a9): la finalul onboarding-ului, „Analizează automat” completează stilul din răspunsuri (nișă, platforme, livrabile, public) + link-ul profilului, dacă există. Câmpurile sunt marcate `ai`, cu grad de încredere, și editabile. Niciun profil nou nu are 0 la stil.

## Runda 17 (chatul 2a, ~13:40): prezentarea
- **Prezentatorii: Rafael vorbește, Rareș dă clic.**
- **Planul B:** răspunsurile AI pentru scenariul demo sunt **salvate dinainte**. Dacă AI-ul nu răspunde în 4 s, apare răspunsul pregătit, fără să se observe. (Plus hotspot.)
- **Prima frază:** „76% din postările sponsorizate vin de la creatori sub 50.000 de urmăritori. Dar nimeni nu-i găsește.” (cifra MOCAPP + HypeAuditor 2026 ✓)
- **Încheierea, ce cerem:** **pilot în Bacău: 100 de creatori și 20 de firme în 30 de zile.**

## Runda mare: 50 de întrebări despre aplicație (chatul 2a, ~14:00). Toate pe varianta recomandată.

**Firma și brief-ul**
1. Primul ecran: panoul cu **„Brief nou”** (câmp mare de text liber), dedesubt campaniile și ofertele.
2. Câmpuri negăsite de AI: **chip-uri editabile**, cele lipsă marcate.
3. **Top 10 + „Vedeți mai mulți”.**
4. Filtre: **chip-uri rapide** (oraș, preț, platformă, rol).

**Potrivirea**
5. „Peste buget” apare **până la +50%** peste bugetul maxim.
6. Scorul: **procent 0–100, colorat.**
7. Motivele: **un șablon dă motive instant**, apoi AI-ul le rafinează în 1–2 s.
8. Schimbarea unui chip → **lista se reordonează imediat.**

**Campania**
9. Împărțirea bugetului: **fiecare primește cel puțin prețul lui**, iar restul merge spre scorurile mari.
10. **Maxim 5 oameni.** 11. **Roluri amestecate permise** (creatori + DJ + videograf).
12. Comision **pe fiecare ofertă**, arătat și însumat în totalul campaniei.

**Negocierea AI**
13. Agentul firmei urcă **maxim +10% peste alocare**, niciodată peste bugetul total.
14. Firul arată ca **bule de chat, cu subiect.**
15. După 3 runde fără acord: **„Necesită decizia dvs.”** + cea mai bună ofertă.
16. Creatorul are un **ecran simplu de setări ale agentului** (preț minim, reducere maximă %, nișe refuzate).

**Oferta și plata**
17. Plata: **rezumat + buton „Plătiți (simulat)”, FĂRĂ câmpuri de card.**
18. Comisionul: **rând separat** „Comision Collably 10%”.
19. **Rezumat pe ecran, fără PDF** (un PDF ar părea document fiscal).
20. **Fără anulare după plată în demo**, doar dispută.

**Rezultate și KPI**
21. KPI **pe fiecare colaborare + totalul campaniei.**
22. Grafic **linie pe 7 zile: vizualizări + vânzări.**
23. Cod **NUME + reducere** (ex. ANA10), unic garantat.
24. Cifrele simulate vin **din formulă** (vizualizări estimate ± variație fixă), la fel la fiecare repetiție.

**Stilul (M6)**
25. Paleta se extrage **din logo, în browser** (fără server, fără AI). Firma o poate corecta.
26. Pe card: **% + paleta firmei lângă cea a creatorului.**
27. **Firma mută singură sliderele de ton**; ce mută devine `manual`.
28. Verificarea postării: **listă ✓/✗ + corectura într-un rând.**

**Analiza afacerii (M3)**
29. **Panou pliabil** pe pagina firmei, deschis la prima vizită.
30. **2 persona.** 31. **Persona se editează**; potrivirea se recalculează.

**Creatorul**
32. Primul ecran: **„Oportunități pentru tine”**, cu ofertele primite deasupra.
33. Sfatul de preț: **în onboarding (preț precompletat) + la fiecare ofertă.**
34. **Profil public simplu:** cifre, nișe, prețuri, paletă, recenzii, colaborări trecute cu KPI.
35. Aplicare: **un clic**, preț precompletat + mesaj scris de AI, editabil.

**Designul**
36. **Bară laterală stânga.** 37. **Geist.** 38. **Animații discrete.**
39. Așteptarea AI-ului: **carduri schelet + „citesc brief-ul…”.**

**Datele demo**
40. **30 creatori, 10 firme, 4 artiști, 4 videografi, 2 evenimente** + 1 campanie încheiată cu KPI.
41. **Nume românești inventate + handle**, verificat că nu sunt conturi reale cunoscute.
42. Resetarea demo-ului: **scurtătură de tastatură ascunsă**, doar în modul demo.
43. Orașe: **majoritatea Bacău** + Iași, București, Cluj.

**Securitate și calitate**
44. Limită AI **pe utilizator pe minut + plafon zilnic de cost.**
45. Teste: **unit pe logică + un test cap-coadă al scenariului demo** înainte de înghețare.
46. **Pagină internă „apeluri AI”** (durată, cost), doar pentru echipă, ascunsă în demo.

**Branch-uri și proces**
47. `main/` unește **ori de câte ori un branch e verde, maxim la 1 oră.**
48. **Branch-urile lui Rareș și Tudor se aduc la fiecare unire**, dacă trec verificarea (nu mai e nevoie de cererea lui Rafael).
49. „Gata” = **merge în scenariul demo + test + verificare verde.**
50. Dacă diseară nu sunt gata toate modulele: **ordinea de construcție votată + tăieri pe listă.** Ordinea: nucleu → campanii → negociere → KPI → stil → verificare. Se taie de la coadă: prețuri, videograf, verificare.

## Rolul lui Rafael (cu Claude)
Backend, AI, pitch, funcționalități, module, logică, use case-uri.

## Ce nu se potrivește cu contractul de acum (îl schimbă chatul main/)
1. Moneda: `Euros` → lei (RON).
2. `engagementRate` e opțional, dar e criteriul principal. Trebuie obligatoriu sau o valoare implicită pentru cine nu-l știe.
3. Lipsesc: Ofertă (cu stări de plată și comision), brief public/deschis, aplicarea creatorului, matchul invers creator → firme, sfatul de preț.
4. Limba UI: română (în DECISIONS era „deschis”, presupus engleză).
5. Ordinea scorului din DECISIONS (nișă, preț, platformă, oraș, audiență) trebuie refăcută: engagement → nișă → locație.
