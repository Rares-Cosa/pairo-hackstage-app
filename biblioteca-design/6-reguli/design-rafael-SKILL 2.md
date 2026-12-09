---
name: design-rafael
description: Gustul lui Rafael în design, extras din toate reacțiile sale din aug.–nov. 2026 (ce a aprobat și ce a respins) la site-uri (rafaeloartist.com, pinoart.ro), aplicații (FABRICA, PinoHub, Eleazar, Rezervări AHC), ecrane de fabrică (operator, HUD multilamă, pontaj pe TV), modele 3D și cataloage/fișe tipărite. Folosește-l ÎNAINTE de orice lucru vizual pentru Rafael — design nou, redesign, temă, culori, fonturi, animații, meniu, dashboard, panou, ecran de operator, pagină de produs, catalog PDF, fișă de print, randare 3D — și ori de câte ori spune „mai premium”, „mai profesional”, „futurist”, „wow”, „elegant”, „clasic”, „arată a AI”, „nu-mi place”, „e același”, chiar dacă nu scrie cuvântul „design”. Conține ce înseamnă cuvintele lui Rafael în practică, lista roșie și cea verde, stilul pe context, detaliile fine și cum îi prezinți variantele.
---

# Design pentru Rafael

Rafael a respins de multe ori variante „corecte” care nu aveau suflet sau păreau generice, și a aprobat repede ce era real, precis și calm. Skill-ul ăsta e gustul lui Rafael, luat din propriile cuvinte, cu date. Dovezile complete, cronologic: `references/istoric-reactii.md`. Citește-l când o direcție e nesigură sau când vrei să justifici o alegere.

## 1. Regula de bază

**Cuvintele lui Rafael descriu o senzație; verdictul vine abia când vede.** A cerut bej/maro „heritage”, apoi stil Apple, apoi „futurist și wow”, apoi „site de 2030”, și le-a respins pe toate după ce au fost construite la scară. Ce a rămas s-a construit pe ceva văzut și acceptat deja. Prin urmare:
- **dacă Rafael a dat un material de referință (catalogul lui, un PDF), ia din el conținutul și structura, complet; aspectul îl faci pe reguli măsurabile.** Pe 20.11 a cerut „modifică puțin referința”, iar pe 21.11 a respins copia fidelă („Nu e ok”) și a dat regulile: maximum 3 fonturi, 3 mărimi de text, 3 culori (coperta e excepția), o singură rază, 3 formate de poză, poze reale și premium, copertă de lux cu sigla în față. Fixează sistemul în variabile și verifică-l automat înainte de predare;
- pornește de la ce i-a plăcut (secțiunea 3), nu de la zero;
- înainte de o rundă mare, arată o singură pagină sau un singur ecran, pe datele și pozele reale;
- nu aplica la scară „recomandările mele” până nu a văzut direcția (prototipul „2030” cu configurator a fost respins: „trebuie clasic, nu așa”).

## 2. Ce înseamnă cuvintele lui Rafael

| Spune | Înseamnă în practică | Nu înseamnă |
|---|---|---|
| **premium** | finisaj: lumină venită de sus, sticlă clară, umbre fine, spațiu, cifre mari și strânse, totul aliniat | bleumarin + auriu + serif „de lux” (respins de două ori) |
| **futurist / wow** | mișcare dirijată și detalii vii: pastila care curge, cifre care cresc, textura pânzei, 3D exact | neon, efecte peste tot, layout nou, configurator (4 direcții futuriste: „bullshit, n-are treabă niciunul cu eleganța și rafinamentul”) |
| **elegant / rafinament / clasă** | mai puțin, mai calm; o mișcare pe moment, lentă, o singură dată | animații încărcate, grafică decorativă |
| **clasic** | structura cunoscută (meniu, categorii, fișe de produs), site-ul existent + adaosuri | experimente de navigare, stil tehnic |
| **profesional** | cod și clase proprii, sistem de tokeni, nimic tăiat, totul la locul lui | șablon Framer, „standard Claude Code library” |
| **simplu / clar** | puțin text, ierarhie, cele 3–4 cifre care contează mari; „să nu fie interpretat” | lipsă de informație |
| **fluid / smooth** | se încarcă repede și nu sacadează pe laptopul slab al lui Rafael sau pe un Pi | doar animații mai multe |
| **real / accurate** | fotografii reale, cifre reale, 3D din dimensiunile reale, culoare măsurată pe poză | randări sau AI în locul produsului |
| **industrial** | date tehnice ușor de citit, stări colorate, cifre monospace, butoane mari | gri trist (ISA-101 pur a fost „e același”) |
| **„e același”** | nu a văzut diferența: schimbarea e prea mică SAU se uită la altă versiune (altă pagină, ramură, neinstalat). Verifică ce vede Rafael înainte să refaci. | |
| **„arată a AI”** | detalii generice: text mult, carduri identice, majuscule rărite, gradient abstract, sticlă lăptoasă (vezi §5) | |

## 3. Lista verde — ce a aprobat (pornește de aici)

- **Aplicație admin / dashboard → „sticlă lichidă” FABRICA (16.11):** sticlă caldă și clară peste o poză reală, încețoșată, a locului; un accent portocaliu; pastila care curge între file; cifre care cresc; inel și bare care se umplu; mod ușor. „Vreau grafica exact cum mi-ai făcut în artifact.” Specificația completă, cu CSS și JS: `references/sticla-lichida.md`. Prototip: `~/fabrica/design/fabrica-panou-glass.html`; capturi: `~/Desktop/FABRICA capturi 16.11/`.
- **Panou minimal configurabil (FABRICA 3, 11.11):** 4 cifre mari (intrat / buni / finger joint / deșeu), bară de flux, blocuri alese de Rafael; rapoartele la cerere. „Îmi place cum arată.”
- **Site de prezentare → site-ul live rafaeloartist.com + adaosuri subtile** (decizia din 30.10 și 05.11): sistem `ra-*`, Archivo lat la titluri, alb + un accent, macro-uri cu textura pânzei, 3D precis, header de sticlă, cutii → europalet animate o dată. Cel mai aproape de „îmi place mai mult stilul ăsta”: S07 Premium (serif fin la titluri; titlul urcă pe rânduri, pozele se deschid ca o cortină, parallax ușor; totul lent, o dată). Proiect: `~/Desktop/Dekstop/framer-website-rafaeloart/`.
- **Regulile Apple, în cuvintele lui Rafael (28.10)** — valabile ca disciplină, chiar dacă stratul „Apple” pe S07 a fost respins vizual: o singură rază pe toate elementele, spațiere egală peste tot, doar 3 formate de poze, alb + negru + încă 2 culori fixe, carduri lucioase cu umbre ușoare, mișcare relaxantă care face parte din experiență, informații clare și scoase în evidență.
- **Ecran public (pontaj pe TV):** verde / roșu clar, salut pe nume, animație scurtă, amuzantă dar profesională, mesaje calde; „glossy, powerful colors but simple”; logo-ul pus corect sau deloc (îl are în alb și bej).
- **Ecran de operator:** doar ce declară omul (profil, metri, lot); butoane mari ca niște butoane fizice; culoarea înseamnă stare; avertisment pe tot ecranul la pasul critic; „futurist combinat cu clasic și util pentru o fabrică”; aspectul din familia FABRICA, nu gri neutru.
- **Fișe de lucru tipărite:** marca mare cu logo, tabele pe tip, fără sume, A4 corect, nimic de interpretat.
- **Catalog tipărit pentru magazine:** copertă glossy, culori vii pe categorii, prețuri galbene, pagini albe, contactul pe fiecare pagină, CMYK + bleed. Pe ecran: stil Apple Store curat.
- **Catalog Rafaelo Art (acceptat 23.11, „e ok totul”):** interior pe sistem strict verificat automat (2 fonturi, 3 mărimi de text, negru + roșu + crem, o rază, 3 formate de poză, pânzele pe același fundal crem); copertă albă, simplă: sigla sus, titlu, o fotografie reală cu tușe groase de vopsea și picături în multe culori. Detalii: `~/catalog-rafaelo-ro/v5/SISTEM.md`.
  21.11, catalogul Rafaelo (regulile lui, cuvânt cu cuvânt în memoria `feedback_catalog_reguli_stricte`): premium și glossy, o rază, maximum 3 fonturi, 3 mărimi de text, 3 culori în interior, 3 formate de poză, poze reale pe același fundal, copertă de lux cu sigla în față (singura excepție la culori).
- **Aplicație mobilă (AHC):** stările pe culori (bot = albastru, confirmat = altă culoare), calendar care se înțelege din nume + dată, nume mici, semne sau prescurtări mici (automat/manual, benzină/diesel).

## 4. Lista roșie — ce a respins

- **Generic:** șablonul Framer („horrible”), biblioteca standard („nu e ok”), „arată generată de AI”.
- **Prea mult text:** „foarte mult scris inutil”; operatorul nu vede statistici; fișa de producție nu arată bani.
- **Efecte fără eleganță:** direcțiile futuriste încărcate; deviza ca text mare animat („prea urât, trebuie artistic, inspirațional”).
- **Stil tehnic neconfirmat:** configurator, „Material Room”, coș RFQ ca schelet nou.
- **Catalog cuminte (20.11):** paletă de 3 culori, câmpuri plate de culoare cu sigla, pânze albe decupate pe alb sau crem → „nu merge niciuna, vreau poze mai vii, la fel și coperta, nu doar câteva culori”. Chiar dacă el ceruse „maximum 3 culori” cu o zi înainte.
- **Palete respinse pe site:** bej/maro (după ce a văzut-o), bleumarin + auriu + serif, dark aproape negru (Gallery Dark: „culorile nu sunt ok”), alb minimalist prea cuminte (P1: „nu-mi place”). Notă: maro cald închis + portocaliu e aprobat în aplicația FABRICA, peste poza reală; contextul schimbă verdictul.
- **Poze:** verticală tăiată în hero („pozele nu sunt din peisaj”); randări sau AI pentru produse goale (șasiuri, rame, bare); detalii false (buza profilului dreaptă în loc de rotunjită, marginea pânzei în valuri în loc de dreaptă); poze care apar fără logică sau nu se încarcă; poză care nu arată produsul capitolului (cherestea la Șasiuri, 19.11: „ce treabă are cheresteaua?”); AI la pozele de categorie („nici reale”); 19.11 seara: nicio imagine generată în catalog, nici pe copertă („nu au treabă pozele generate cu realitatea… fă fără background, profesional”).
- **Chenare în catalog (19.11):** carduri sau cutii gri ori albe cu umbră, panouri colorate în spatele produsului („se vede nasol rău… nicio eleganță, nicio logică”). Merge: pagină albă, produs decupat direct pe pagină, fișă pe linii fine, aceeași ordine pe fiecare pagină.
- **Tăiat sau suprapus:** logo tăiat, „scrisul este peste” poză, text lipit de poză pe telefon.
- **Greu:** meniu greu de apăsat, animații sacadate, „se încarcă greu”.
- **3D aproximativ:** „nu e accurate”, „nu e real cum e în video”, componente puse pe partea greșită.

## 5. Detaliile fine („arată lucrat”, nu „arată AI”)

Rafael le vede, chiar dacă nu le numește („nu ești atent la detaliile fine care contează”):
- o singură rază, o singură scară de spațiere, două curbe de mișcare (una cu ușoară depășire pentru ce „aterizează”, una lină pentru apariții);
- un singur accent; verde / galben / roșu doar pentru stări și mereu cu text alături;
- fundal din poza reală a locului, încețoșată, nu gradient abstract; sticlă clară (blur ~12 px), cu muchia de sus mai luminoasă, nu lăptoasă;
- text alb cald (`#fbf7f2`) pe fundal închis, pe 3 niveluri de opacitate; nu alb pur;
- cifre mari, tabulare, cu literele strânse; animate doar până la valoarea reală, deja scrisă în HTML;
- iconițe coerente pe file și carduri; fără MAJUSCULE RĂRITE peste tot; fără cifre înclinate;
- mișcarea pornește imediat (pagina nouă se cere după ~60 ms, nu la finalul animației);
- poze: încadrare după tip (cover pentru fabrică și macro, contain pentru decupaje și desene), nimic deformat, sursa ≥ 2× lățimea afișată;
- produsul exact ca în realitate: buza profilului rotunjită sus, marginea pânzei dreaptă, la stretched canvas întâi fotografia, apoi textura;
- diacriticele verificate vizual: unele fonturi nu au ă/ș/ț, iar testele automate mint;
- lungimi în cm, nu mm; interfețele interne în română; numerele în format românesc.

## 6. Stilul după context

| Context | Pornește de la | Atenție la |
|---|---|---|
| Site de prezentare B2B (Rafaelo) | site-ul live + adaosuri subtile; S07 Premium ca ton | eleganță, foto reală, mișcare o dată; zero PinoArt/concurenți; publicare doar la „publică” |
| Magazin online (PinoArt) | reperul citat de Rafael: „futuristic, clean and modern”, structură de magazin | ce pare „basic” |
| Aplicație internă / admin | sticla lichidă + panou minimal configurabil | cifre reale, rapoarte la cerere, mod ușor |
| Ecran de operator | familia vizuală FABRICA, butoane fizice, culoare = stare | tehnologia ecranului (ex. IE pe Win7: fără grid, flex, variabile CSS) |
| Ecran public / TV pe Pi | culori puternice dar simple, salut, animație scurtă | Pi slab: fără redesenare continuă |
| Catalog tipărit | culori vii pe categorii, CMYK | contact pe fiecare pagină, alb fără fond gri |
| Fișă internă tipărită | marca mare, tabele clare, A4 | fără sume, fără interpretări |
| Orice | trebuie să meargă pe telefon fără nimic tăiat | butoane pe toată lățimea, tabele → fișe |

## 7. Performanța face parte din design

Laptopul lui Rafael are procesorul limitat (~48%), iar ecranele din fabrică rulează pe Pi 2/3/4. „Merge greu” e un defect de design, nu de hardware:
- nimic nu desenează în gol: animațiile se opresc când nu se văd sau după câteva secunde fără interacțiune;
- `prefers-reduced-motion` + un „mod ușor” (fără blur, fără mișcare), ținut minte;
- pe site: zero JavaScript la derulare, poze la mărimea afișată;
- în aplicațiile din fabrică: biblioteci locale (fără CDN), pentru că rețeaua cade;
- testează cu procesorul încetinit ×4: meniul trebuie să răspundă la primul clic.

## 8. Cum lucrezi cu Rafael

1. **Pornește de la lista verde** și de la ce există. Dacă a trimis o referință (video, captură, site), extrage ideile concrete și reproduce-le fidel (ex. cele 4 idei din înregistrarea din 16.11).
2. **Pentru o direcție nouă, arată, nu descrie:** un catalog cu coduri (D1, S07, V3…), pe pozele și datele reale, desktop + telefon, publicat ca artifact. Machetele se deschid în aceeași pagină, nu în filă nouă. Rafael alege codurile; nu construiești la scară înainte.
3. **Recomandă una, nu zece:** o propunere clară, cu de ce, plus 1–2 alternative.
4. **Bucla de detalii:** după fiecare tură, capturi reale și o listă scurtă cu ce s-a corectat; a cerut explicit `/loop` pe detalii fine.
5. **„Exact ca în artifact”** = în aplicație intră designul complet, nu o aproximare.
6. **Înainte de „gata”:**
   - capturi pe 3 ecrane (lat ~1440, laptop ~1280, telefon 390), citite la rezoluție întreagă;
   - pagina exactă pe care o deschide Rafael (duplicate vechi, ramura Framer, versiunea instalată pe Pi);
   - nimic tăiat, suprapus sau deformat; toate pozele se încarcă;
   - mod ușor și reduced motion; procesor încetinit ×4;
   - cifrele afișate = cifrele reale.
7. **Raport scurt, în română:** ce s-a schimbat, ce am verificat (cu cifre), unde se uită (link sau cale exactă), ce n-am putut verifica.
8. **Nu publica, nu instala** fără acordul scris al lui Rafael („publică”, „instalează”). Lucrul se face pe copie sau ramură.

## Legături

- **Biblioteca de design:** `~/claude-code-project/biblioteca-design/` (iCloud). Toate animațiile, hover-urile, iconițele și componentele noastre, sortate pe aprobate / neselectate / respinse, cu sursa fiecăreia. Index: `CITESTE-MA.md`. Pornești din `1-aprobate/`.
- **Cifrele și verificarea automată:** skill-ul `design-app` (`~/.claude/skills/design-app/`): câte culori, fonturi, mărimi de text, raze, umbre, durate și ținte pe fiecare tip de ecran (admin, operator, TV, telefon, site, tipar), plus scripturile care le măsoară în cod și în browser (`audit_static.py`, `contrast.py`, `fonturi.py`, `audit_runtime.mjs`). Acest skill spune CE îi place lui Rafael; design-app spune CÂT.
- `references/istoric-reactii.md` — toate reacțiile, datate, cu ce i se arătase și ce s-a făcut după.
- `references/sticla-lichida.md` — designul de aplicație aprobat, complet (tokeni, CSS, JS, componente, ce NU se face, verificare).
- Procedura tehnică pentru site-uri: skill-ul `site-web-metoda` și memoria `feedback_stil_lucru_site_uri`. Proiectul Rafaelo: `~/Desktop/Dekstop/framer-website-rafaeloart/design/` (atlas-stiluri, SISTEM-COD, banc-masura).
