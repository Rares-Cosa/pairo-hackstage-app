# Regulamentul de afișare — rafaeloartist.com

> Se aplică la ORICE adăugare, modificare sau schimbare de structură (pagini, secțiuni, componente, texte, imagini, efecte).
> Cererea lui Rafael (5 oct 2026): „un singur stil de font, 2 tipuri de px ca dimensiune, site cât mai clean, reguli clare și trasabilitate”.
> Versiune: **6.0** · 2026-10-28 (stil Apple peste S07, mai jos). Înainte: **5.0** · 2026-10-28 (S07 · Bibliotecă de materiale, mai elegant). Înainte: **4.1** (S08). Înainte: **3.0** · 2026-10-09. Alegerea lui Rafael din catalogul „Direcții Futuriste” (https://claude.ai/artifact/8phhf3EWK5AaL7RiAodvXT, sursa `design/metoda/catalog-futurist/`): **C1 Alb de atelier · FX4 tipografie cinetică · FX6 fabrica în derulare · FX8 configurator 3D · T1 T2 T3 T4 T5 T6 T8 T9 T10 T11 T13**. Bază: cercetările M8 (33 de site-uri premiate) și M9 (24 de tehnici + buget de viteză). Versiunea 2.1 de mai jos rămâne valabilă unde nu e înlocuită aici.

## v6.0 — stil Apple peste S07 (28 oct 2026, seara)
Rafael: „facem Apple style; glossy cards; radius pe tot site-ul la fiecare element la fel, se păstrează totul. Totul cât mai smooth, umbre ușoare;
informații aranjate; spacing egal între toate, păstrat peste tot; doar 3 dimensiuni de poze; o paletă primară alb și negru și încă 2 culori
care se păstrează pe tot site-ul; informații clar explicate, ieșite în evidență; motion clean și relaxant, care face parte din UX”.
Construit pe ramura Framer **„S07 Apple”** (`q00l3yvvh`, redenumită din „S07 Bibliotecă”). Conținutul S07 rămâne tot.
- **Litere:** fontul sistemului (SF Pro pe Mac și iPhone), Inter în rest (`Inter Fallback` cu aceleași proporții, fără salt la încărcare).
  Titluri 600, text 17 px, etichete 13 px la 500 în gri (nu mai e mono). Formularul Framer și stilurile de text native: Inter.
- **Paleta (4 culori, aceleași peste tot):** alb `#FFFFFF` (carduri), negru `#1D1D1F` (text, linii și text secundar ca transparențe ale lui:
  64 % text secundar, 10 % linii), gri `#F5F5F7` (fondul), portocaliu `#EB6A1C` (acțiunea principală; hover `#F07A2E`; textul de pe el e negru, 6,6:1).
  Roșul de eroare `#B3261E` apare doar la erorile din formular.
- **O singură rază: 18 px** pe tot ce e rotunjit (carduri, butoane, cipuri, câmpuri, poze, meniul). Pozele lipite de marginea cardului au 0 și le
  rotunjește cardul.
- **Spațierea, o singură scară:** 8 · 16 · 24 · 48 · 96 px (`--s1`, `--sr`, `--s2`, `--s3`, `--sec`); sub 810 px: 8 · 16 · 16 · 32 · 64.
  Între carduri 24, în card 24 (cardurile mici 16), rânduri de tabel 16, între blocuri 48, între secțiuni 96. Antetul și subsolul stau pe
  același container ca pagina (1280 px, margine 24 / 16), deci logo-ul, textul și subsolul încep pe aceeași linie.
- **Doar 3 formate de poze:** 1:1 (carduri de pânză, profile, rânduri), 4:3 (linii, pași, fabrică, secvența pânzei), 16:9 (benzi late:
  „Feel the weave.”, deviza din About pe ecran lat, poza de la mostre deasupra textului). Pe ecrane sub 1100 px, deviza rămâne doar text.
- **Carduri lucioase:** alb cu gradient fin (#FFFFFF → #FBFBFD), margine albă de 1 px, umbră ușoară. **3 umbre:** `--sh0` controale,
  `--sh1` carduri, `--sh2` card la hover.
- **Mișcare calmă, ca parte din UX:** apariție la derulare (0,9 s, 20 px, o singură dată); cardul se ridică 2 px la hover și poza se mărește 3 %;
  apăsarea micșorează butonul la 0,98; derulare lină la ancore; totul oprit la „reduced motion”.
- **Verificare automată:** `design/banc-masura/test-apple.mjs` (12 pagini × telefon/tabletă/desktop): raze, spațiere, formate de poze, culori,
  umbre, font, text lipit de margine sau de poză. Rezultatul 28 oct: toate în regulă; excepție cunoscută: formularul nativ Framer (Inter).

## v4.0 — S08 · Fișă tehnică (28 oct 2026)
Alegerea lui Rafael din atlasul de stiluri (https://claude.ai/artifact/EMoryXxZ7FA8RUFSSPxfmC): „mergem pe s08”. Produsul arătat ca piesă de
inginerie: fișă, citiri, desenul profilului la scară. Construit pe ramura Framer **„S08 Fișă tehnică”** (`bc9ykeofa`); main rămâne cu v3 + 137.
- **V-A1 (v4.0). Două familii.**
  - **Space Grotesk** (variabil) pentru text și titluri.
  - **JetBrains Mono** pentru etichete (12 px, majuscule, 0,04em), butoane și meniu (13 px), cotele desenelor.
  - Literele de rezervă `Space Grotesk Fallback` / `JetBrains Mono Fallback` au aceleași proporții (`size-adjust`, `ascent-override`; valorile
    în `tokens.json` → `font.fallbackMetrics`). Fără ele, schimbul de literă muta About cu CLS 0,28; cu ele, 0,008.
- **V-A3 (v4.0). Mărimi:** M 12 (mono), B 13 (butoane mono), T 17, R 22 (citiri; 20 pe telefon), D 40; XL doar pentru H1-ul de pe acasă
  (40–60 px), cifre (44–72 px), deviză (30–56 px) și banda „Feel the weave.”. Greutăți 400 și 500.
- **V-B (v4.0). Culori:** fond `#ECECEA`, panouri `#FFFFFF`, cerneală `#111111` (text și linii de secțiune), text secundar `#5F5F5B`,
  linii fine `#D9D9D5`, accent `#EB6A1C` (doar acțiuni), text accent `#B4470C` (coduri M01, T01, linkuri). Contraste: `#5F5F5B` pe fond 5,4:1,
  `#B4470C` pe fond 4,7:1, pe alb 5,6:1, cerneala pe portocaliu 6,3:1.
- **V-C (v4.0). Layout:** coloana de 1360 px (32 / 24 / 16 px margine), panouri albe cu colțuri de 14 px, elemente mici cu 10 px, etichete cu 8 px.
  Antet de secțiune = linie de cerneală + titlu + etichetă mono (`ra-hd`, `ra-head`). Eticheta de deasupra unui titlu devine mono automat.
- **V-E (v4.0). Desene:** profilele stau pe hârtie milimetrică (`ra-bp`, `ra-draw`), cu semne de tăiere și etichete mono în colțuri.
  Grila e singurul gradient permis.
- **V-F (v4.0). Mișcare:** apariție la derulare din JavaScript (`useReveal`), o singură dată; ce e în ecran la deschidere nu clipește.
  Efectele cu `animation-timeline` au fost scoase: nu merg în site-ul publicat de Framer (vezi 137). Pânza 3D a plecat de pe acasă;
  rămâne în configuratorul de produs.
- **Imagini (v4.0, decizia lui Rafael din 28 oct):** Higgsfield e permis pentru imagini de PRODUS, doar cu poza reală ca referință.
  Fiecare imagine se compară cu produsul real (profil, colțuri, culoare, țesătură) și se respinge dacă schimbă ceva.
  Aplicat (146): modulele M01–M06 de pe acasă, cu nota vizibilă „AI” sub grilă. Propuneri de confirmat de Rafael: marcarea
  (AI Act art. 50, imagini realiste ale unor obiecte reale); fabrica, oamenii și istoria rămân în fotografii reale.

## v5.0 — S07 · Bibliotecă de materiale, mai elegant (28 oct 2026, seara)
Rafael: „e ok, dar vreau să mergem pe S07, mai elegant puțin”. Construit pe ramura Framer **„S07 Bibliotecă”** (`q00l3yvvh`, creată din S08,
deci păstrează pozele, formularul și corecturile); S08 rămâne neatinsă pe ramura ei, pentru comparație.
- **Litere:** Instrument Sans (text 17 px, titluri 40 px la 500, H1 40–60 px); JetBrains Mono doar pentru etichete mici (12 px, litere normale).
- **Culori:** fond `#F5F5F3`, carduri `#FFFFFF`, text `#161616`, text secundar `#66665F` (5,3:1 pe fond), linii fine `#E1E1DC`,
  portocaliul `#EB6A1C` doar pe acțiunea principală.
- **Forme:** butoane cu colțuri de 8 px (fără cerc negru), carduri cu 10 px, filtre și etichete ca pastile; separarea secțiunilor cu linii
  fine, nu de cerneală; fără hârtie milimetrică și fără semne de tăiere.
- **Acasă:** titlul mare, apoi biblioteca celor 10 pânze (macro-uri reale, filtre după fibră și gramaj cu numărul de pânze, „+ Add to sample list”),
  cele 6 linii, secvența pânzei (Blender, pe alb), profilele (buza rotunjită), rolele în tabel, cifrele, fabrica (poze reale, în culori), termenii,
  cererea de mostre. „Up to six” din machetă NU e folosit: nu e confirmat.
- **Mișcare:** apariție lină la derulare, imaginile se așază încet (opacitate + 1,04 → 1), zoom pe țesătură la hover (1,15); filtrele cu tranziție
  nativă (View Transitions). Au ieșit efectele tehnice S08 (crucea de măsură, scanarea portocalie, hârtia milimetrică).

## v4.1 — mai multe poze, mai multe efecte (28 oct 2026, „premium totul”)
- **Poze:**
  - 6 imagini de studio pentru module și meniu, plus 5 antete de linie: Higgsfield, doar din pozele reale, verificate;
  - antetul barelor de șasiu și cele 6 profile: randări Blender din dimensiunile reale;
  - acasă, banda „Ten canvases, close up.”: cele 10 macro-uri REALE ale pânzelor.
- **Proveniența se scrie lângă imagine:** „AI studio render made from our own product photos” / „3D render from our real profile
  dimensions” (eticheta mono, sub imagine sau sub grilă).
- **Efectele (toate din JavaScript sau din animații CSS simple; niciunul din `animation-timeline`):**
  - **trasarea profilului:** conturul se desenează în 0,9 s la fiecare schimbare de profil (acasă și în configurator);
  - **comutatorul Desen / Randare 3D** pe panoul profilului;
  - **crucea de măsură:** pe desen, cu mouse-ul, citește în cm punctul de sub cursor, raportat la colțul profilului;
    nu există pe ecranele tactile;
  - **scanarea:** la prima apariție, o linie portocalie de 2 px trece peste imagine, iar imaginea se descoperă odată cu ea (o dată);
  - **secvența 3D:** 30 de cadre Blender, legate de poziția secțiunii în ecran, fără sticky (Framer are `overflow:hidden`
    pe rădăcină); se desenează doar la derulare, fără buclă;
  - **zoom-ul la hover:** 1,035–1,2× pe imaginile din carduri și pe macro-uri, doar unde există mouse.
- **Corectura lui Rafael (28 oct, după runda 2):** barele de șasiu și ramele goale („șasiurile fără pânză”) apar DOAR în fotografii
  reale. Fără randări 3D și fără imagini AI ale lor: „nu sunt poze reale, nu se potrivește”. Au ieșit rama randată (antetul barelor),
  randările celor 6 profile (comutatorul 3D de pe acasă) și imaginea AI M02. Buza profilului se desenează rotunjită sus, nu dreaptă.
- **Reguli de mișcare:** nimic nu rulează „în gol”. La „reduced motion”, în editor și fără JavaScript, totul e vizibil și static
  (secvența arată piesele desfăcute și toate etichetele).

## v3.0 — ce se schimbă (9 oct)
- **V-A1 (v3.0). Două familii.**
  - Inter pentru text.
  - **Archivo** (variabil, Google Fonts) pentru titluri: `ra-d` 40 px, lățime 112, greutate 700. Și pentru cuvintele-semnătură.
- **V-A3 (v3.0). Trei mărimi.**
  - Rămân T 17 px și D 40 px.
  - Se adaugă **XL** (`ra-xl`, 56–232 px), doar pentru cuvinte-semnătură decorative (`aria-hidden`), ex. „CANVAS” pe acasă, și titlul benzii „Feel the weave.”.
  - **Deviza din About** (27 oct 2026) folosește XL la clamp 30–56 px, dar la **greutatea 500** și lățimea 104: mare și liniștită, nu grea. Prima încercare, la 88 px și greutatea 850, a fost respinsă de Rafael („e prea urât, trebuie elegant”). E a treia și ultima excepție.
  - În afara celor trei locuri, XL nu se folosește pentru text de citit. Și nici majuscule la mărimile D/XL (V-A4).
- **V-B (v3.0). C1 = P1 cu mai mult contrast:**
  - Ink #141414;
  - Ink 2 #4F4F4B;
  - Surface 2 #F3F3F1;
  - Surface 3 #EAEAE6.
  - Portocaliul rămâne doar pentru „apasă aici”.
- **V-F (v3.0). Mișcare — buget de viteză** (M9):
  - 0 KB de efecte la încărcare;
  - un efect semnătură pe pagină, plus maximum două secundare;
  - un singur WebGL pe pagină, niciodată elementul principal și niciodată în primul ecran pe telefon;
  - se animă doar transform, clip-path și opacity; efectele legate de derulare sunt CSS (`animation-timeline: view()`);
  - totul se oprește la „reduced motion” și în editorul Framer.
  - **Ce e unde:**

    | Pagina | Efecte |
    |---|---|
    | Acasă | T4 (litere cu textură) + FX4 (lățire la derulare) + T1 (pânza 3D) + T10/T13 (intro și banner) + T9 (bandă cu viteză) + T3 (poza care se deschide) |
    | Produs | FX8 (configurator 3D) + T5 (desen) + T2 (textura vie, WebGL) + T11 (crud ↔ grunduit) |
    | About | FX6 (tur pe orizontală) |
    | Șasiuri | T5 |
    | Peste tot | T8 (intrare lină) |
- **V-F2 (v3.0). Gradient doar pentru umbrirea obiectului 3D** (lumina de pe fața pânzei). Pe interfață tot nu există gradient, umbre sau sticlă.


> Statut: **în vigoare**. Rafael a ales pe 5 oct: D1 Inter · D3 strict 17/40px · D5–D6 ambianța caldă (#F4F0EC + #8F6232). D2, D4, D7 și D8 sunt varianta recomandată, adoptată implicit; se pot schimba cu acordul lui. **Nu se publică nimic: modificările se fac doar pe COPIE.**

## Fișierele infrastructurii de afișare
| Fișier | Rol |
|---|---|
| `REGULI-AFISARE.md` | regulile (acest fișier) |
| `tokens.json` | **sursa unică** de valori: font, mărimi, culori, spațieri, raze, lățimi |
| `MIGRARE.md` | cum trecem proiectul Framer (COPIA) de la starea actuală la reguli, pe loturi |
| `verifica-afisare.mjs` | verificarea pe pagina randată (Chrome): orice valoare din afara `tokens.json` = încălcare |
| `seo/verifica-framer.js` + auditul din `MIGRARE.md` | verificarea în editorul Framer (stiluri, formatare directă) |

---

## V-A. Tipografie
- **V-A1. Un singur font: Inter**. Fără italic, fără alte familii (DM Serif Display, Jost, Inter Display, Fragment Mono ies). Inter e fontul implicit Framer, are cifre tabulare, ș/ț cu virgulă și ẞ, și e deja folosit pe 67% din texte.
- **V-A2. Două greutăți: 400 (normal) și 600 (semibold)**. Greutatea „bold” a fiecărui stil e fixată la 600, ca `<strong>` să nu aducă 700 sau 900.
- **V-A3. Două mărimi, aceleași pe toate breakpoint-urile**:

  | Token | Mărime | Interlinie | Spațiere litere | Folosit pentru |
  |---|---|---|---|---|
  | **T** (text) | **17px** | 1.5 | 0 | tot textul, inclusiv H3, etichete, butoane, tabele, subsol, texte legale |
  | **D** (display) | **40px** | 1.1 | −0.02em | H1, H2, cifre-cheie |

  40px încape pe un telefon de 320px pentru cuvinte de până la 15 litere [R1 3.7].
- **V-A4. Ierarhia se face prin greutate, culoare și spațiu, nu prin mărime.** Spațiul de deasupra unui titlu e mai mare decât cel de dedesubt. Fără majuscule la textul D; majusculele sunt permise doar la etichete scurte de T, cu spațiere 0.06em.
- **V-A5. Stilurile de text Framer: doar acestea 7.** Niciun text fără stil, nicio formatare directă:

  | Stil Framer | Tag | Mărime / greutate | Culoare |
  |---|---|---|---|
  | `H1` | h1 (unul pe breakpoint, regula SEO C3) | D / 600 | C-INK |
  | `H2` | h2 | D / 600 | C-INK |
  | `H3` | h3 | T / 600 | C-INK |
  | `Body` | p | T / 400 | C-INK |
  | `Body Strong` | p (etichete, butoane, capete de tabel) | T / 600 | C-INK |
  | `Body Muted` | p (legende, meta, texte legale) | T / 400 | C-INK-2 |
  | `Figure` | p (cifre-cheie, NU titlu) | D / 600 | C-INK |

  Fără h4–h6. Specificațiile, codurile, adresele și cifrele nu sunt niciodată titluri.
- **V-A6. Lățimea textului:** paragrafele au maximum 560px (circa 70 de caractere la 17px). Textul e aliniat la stânga, niciodată justificat, iar casetele de text n-au înălțime fixă.
- **V-A7. Tabelele de specificații** folosesc T cu cifre tabulare (`tnum`). Pe telefon pot derula orizontal.
- **V-A8. Titlurile D au cuvinte de maximum 15 litere.** Un cuvânt mai lung se reformulează sau titlul trece pe T/600.

## V-B. Culoare (v2.0: P1 „Studio White · Cadmium”, aleasă de Rafael pe 6 oct; D1 Gallery Dark e retrasă)
> Conceptul: atelierul pictorului, cu pânză albă grunduită și un singur tub de oranj cadmiu. Tokenurile își păstrează ID-urile din Framer (script `schimbari/096`).

  | ID | Rol | Valoare | Contrast |
  |---|---|---|---|
  | C-INK | text principal, focus | `#161616` | 18.1 pe alb · 16.87 pe Surface 2 |
  | C-INK-2 | text secundar | `#5B5B57` | 6.82 pe alb · 6.36 pe Surface 2 |
  | C-SURFACE | fundal | `#FFFFFF` | — |
  | C-SURFACE-2 | fundal alternativ, carduri, subsol | `#F7F7F5` | — |
  | C-SURFACE-3 | hover pe carduri | `#EEEEEB` | — |
  | C-ACCENT | buton principal (fundal), marcaje | `#EB6A1C` | textul pe accent e C-INK: 5.7 |
  | C-ACCENT-TEXT | linkuri text | `#B4470C` | 5.46 pe alb · 5.09 pe Surface 2 |
  | C-ACCENT-HOVER | hover pe butonul principal | `#F7832F` | C-INK pe el: 7.1 |
  | C-LINE | linii decorative | `#E4E4E0` | decorativ |
  | C-LINE-STRONG | contur de câmp de formular | `#7E7E79` | 4.08 pe alb (≥ 3:1, V-G1) |
  | C-ERROR | erori de formular | `#B3261E` | 6.54 pe alb |

  Fără gradiente, fără overlay, fără sticlă, fără umbre în pagină (doar panoul meniului are o umbră foarte fină). Textul nu stă pe fotografii.
  Tabelul de mai jos e versiunea 1.0, păstrată pentru istoric.

- **V-B1. Doar aceste 7 culori**, fiecare scrisă ca token Framer, niciodată ca valoare directă:

  | ID | Rol | Valoare | Contrast pe alb / pe C-SURFACE-2 |
  |---|---|---|---|
  | C-INK | text principal; fundal pentru secțiunile-card închise (text alb 16.83) | `#201D15` (fostul Foreground-1) | 16.83 / 14.84 |
  | C-INK-2 | text secundar | `#55524E` (fostul Foreground-2) | 7.77 / 6.85 |
  | C-SURFACE | fundal | `#FFFFFF` | — |
  | C-SURFACE-2 | fundal alternativ | `#F4F0EC` | — |
  | C-ACCENT | linkuri, butoane, focus | `#8F6232` | 5.30 / 4.68 (alb pe accent: 5.30) |
  | C-LINE | linii despărțitoare (decorativ) | `#E7E7E7` | — |
  | C-ERROR | erori de formular | `#B90101` | 6.85 / 6.04 |

  Contraste calculate cu formula WCAG 2.x. Toate trec 4.5:1 pentru textul T.
- **V-B2. Un singur accent, cu un singur sens:** „poți apăsa aici”. Accentul nu e decor, fundal de secțiune sau culoare de titlu.
- **V-B3. Ies din uz ca text:** #888 (3.54:1 la mărimea T, pică), Foreground-3, tan #CDA274 (2.33:1), teal, gradientele, #222, roșurile directe. Cele 4 tokenuri orfane se rezolvă la migrare.
- **V-B4 (v1.1). Text pe fotografie: permis doar peste stratul „Overlay”** (gradient închis Ink 85% → 10%), care asigură contrast ≥ 4.5:1 pentru textul alb în zona textului. Gradientul de overlay e singurul gradient permis. Sticlă (fundal alb 72% + blur 20px) doar pentru meniu și pilule. Umbre: niciuna. Fără mod întunecat pe tot site-ul; secțiunile-card închise (C-INK) sunt permise.
- **V-B5.** Orice pereche nouă text–fundal se verifică: minimum 4.5:1 pentru T și 3:1 pentru D.

## V-C. Spațiu și layout
- **V-C1. Scara de spațiere:** 0, 4, 8, 16, 24, 32, 48, 64, 96, 128 px. Orice gap și padding vine din scară.
- **V-C2. Lățimi maxime:** 1200px (container), 560px (text), 100% (imagini pe toată lățimea). Nimic altceva.
- **V-C3. Breakpoints:** Desktop ≥ 1200 (cadru 1200) · Tablet 810–1199 (cadru 810) · Phone ≤ 809 (cadru 390). Cele 3 pagini abătute se aliniază.
- **V-C4. Marginea laterală:** 16px pe telefon, 32px pe tabletă, 48px pe desktop.
- **V-C5 (v1.1). Raze:** 24px (carduri mari, hero, secțiuni-card) · 16px (imagini în carduri) · 20px (câmpuri) · 999px (butoane, pilule, cercuri). Regula „produsul nu se rotunjește” e retrasă la cererea lui Rafael (stil premium).
- **V-C6. Linii:** 1px C-LINE. Fără borduri groase sau colorate.
- **V-C7. Aceeași structură pe fiecare tip de pagină** (acasă, linie de produs, companie, legal), printr-un singur layout template cu Header și Footer.

## V-D. Componente (fiecare există o singură dată, ca componentă Framer)
- **V-D1 (v2.0). Buton principal:** fundal C-ACCENT, **text C-INK** T/600 (nu alb: alb pe #EB6A1C are doar 3.0:1), înălțime ≥ 48px, padding 12×24, rază 999. **Buton secundar:** contur 1px C-INK, text C-INK. Nu există alte variante.
- **V-D2 (v2.0). Link:** C-ACCENT-TEXT (#B4470C), subliniat (stilul de link Framer `Link`). Nu se folosește `<button>` în interiorul unui `<a>`.
- **V-D3. Card:** fundal C-SURFACE sau C-SURFACE-2, rază 20, padding 24 sau 32, fără umbră.
- **V-D4. Tabel de specificații:** HTML (nu imagine), T cu cifre tabulare, linii C-LINE, capete de tabel `Body Strong`.
- **V-D5. Formular:** câmpuri înalte de ≥ 48px, rază 20, etichetă vizibilă deasupra (nu doar placeholder), erorile în C-ERROR, cu text.
- **V-D6. Navigație:** o singură componentă Header (nu 3 copii) + meniu de telefon ca variantă de componentă (nu overlay cu conținut unic). Butonul „Request samples” e permanent.
- **V-D7. Subsol:** o singură componentă: hartă a site-ului, datele legale ale firmei (doar fapte ✅), documente pentru descărcare.

## V-E. Imagini și iconițe
- **V-E1. Doar fotografii reale** ale fabricii, produselor și oamenilor. Fără imagini generate de AI cu acestea; AI doar pentru curățare, mărire sau reîncadrare a pozelor reale, cu notare.
- **V-E2. Formate de imagine:** 4:3 și 16:9 (plus 1:1 pentru detalii de material). Fiecare imagine are dimensiune sau `aspect-ratio` fix (fără salturi de layout).
- **V-E3. Rezoluție „Auto” în Framer;** sursa cel puțin dublul lățimii afișate. Imaginile mărite peste rezoluția lor sunt încălcare.
- **V-E4. Alt text** pe orice imagine cu conținut (regula SEO C5).
- **V-E5. Diagramele** (profile, dimensiuni) se desenează vectorial (SVG), la scară reală, cu textul în HTML.
- **V-E6. Iconițe:** un singur set, cu linie de 1.5px, în C-INK. Fără insigne sau iconițe de șablon.

## V-F0. Componentele cu cod (v1.2), sursa în `design/componente/`
| Cod ales | Componentă | Regulă |
|---|---|---|
| H4 | `ArrowButton`: buton cu săgeată în cerc, variantele primary / light / outline | V-D1: e singurul buton principal pe paginile noi |
| H3 | `DrawLink`: link cu subliniere care se desenează | V-D2 |
| A7 | `CountUp`: cifră 40px care crește la apariție; în HTML apare valoarea finală | doar cifre ✅ |
| X5 | `TextureLoupe`: lupă pe textura pânzei, se mută și din tastatură | V-E1, V-G |
| X6 | `ProductRibbon`: bandă de produse cu buton Pauză | WCAG 2.2.2 |
| A4 | parallax nativ (`parallaxEffect.speed` 85%) | doar pe o poză într-un cadru rotunjit, într-un strat absolut; oprit pe telefon (100%) |
| M2 | `SiteHeader`: bară albă 72px, „Products” deschide panoul cu 6 plăci foto; pe telefon sertar „Menu”; „Request samples” permanent | V-D6; aria-expanded, Esc închide; în componentele Header, Header 2, Header 3 |
| F2 | `SiteFooter`: Products · Tools & documents · Company · Contact + linia legală (F-01…F-03 ✅); pe telefon acordeoane | V-D7; adresa, telefonul, e-mailul apar doar după ✅ |

Toate respectă „reduced motion”. Se modifică doar prin fișierele `.tsx` și scriptul `schimbari/097` (verificare de tip înainte). Meniul și subsolul folosesc `@container`, deci arată corect și pe breakpoint-urile din editor. Listele de linkuri sunt liste simple (Framer nu transmite o listă pusă în altă listă).

## V-F1b. Paginile în cod propriu (v2.1, 6 oct seara: „profesional, cu CSS și clase proprii, nu blocurile Framer”)
- **Sistemul `RaSystem.tsx`:** clase cu prefixul `ra-` (`ra-wrap`, `ra-sec`, `ra-d`, `ra-btn--primary`, `ra-chip`, `ra-spec`, `ra-table`, `ra-card`, `ra-item`, `ra-sample`, `ra-hub`…) + variabile CSS pe `.ra` (`--ink`, `--bg2`, `--acc`, `--acc-t`, `--line`…), valorile din `tokens.json`. Responsive prin `@container`.
- **Paginile:** `RaHome` (acasă) și `RaLinePage` (cele 6 linii + hub-ul „Our products”, cu `line="all"`). În Framer rămân doar Header (sticky) + pagina în cod + Footer.
- **Pagina de produs** `RaProductPage` (PP1 + PP4 + PP2 + PP6 din M3 §7) stă pe două șabloane CMS: `/stretched-canvas/{slug}` (colecția Canvases) și `/canvas-fabric/{slug}` (Rolls). Slug-ul e legat de câmpul CMS; conținutul vine din date. Fără tab-uri sau acordeoane (B8).
- **Documentația completă** a sistemului (hartă, componente, link-uri, imagini, formular, verificare): `design/SISTEM-COD.md`.
- **Încadrarea imaginilor** (V-E2b): fotografiile umplu cadrul, decupajele se încadrează întregi după zona reală a produsului (`Pic` + `trim`); nicio imagine sau text tăiat. Logo-ul se afișează exact pe zona desenului.
- **Datele de produs** au o singură sursă: `design/date/produse.json`, generat de `design/date/construieste_date.py` → `RaData.tsx`. Nu se scriu de mână în componente. Contradicțiile găsite pe site stau în `design/date/DE-CONFIRMAT.md`.
- **HTML semantic:** un H1 pe pagină, H2 = 40px, H3 = 17/600, `<table>` pentru comparații, breadcrumb + JSON-LD `BreadcrumbList`, filtre și galerie cu `aria-pressed`, lupa se mișcă și din tastatură, banda are buton Pauză.
- **Verificare:** de tip, lipind fișierul cu dependențele (`schimbari/103`); SEO: `seo/verifica-framer.js` citește H1-ul și textele paginilor în cod din `produse.json`.

## V-F. Mișcare (detaliat în `design/cercetare/E-efecte-biblioteci.md`, regulile EF-01…EF-22)
- **V-F1.** Doar efectele native Framer + Motion. Excepție: un singur efect WebGL (OGL), doar cu aprobare. Fără GSAP, Lenis, three.js, Spline, Rive sau Lottie.
- **V-F2.** Hero-ul (H1 și imaginea principală) e vizibil din prima clipă, fără efect de apariție.
- **V-F3.** Durate 200–600ms, ease-out, deplasare ≤ 16px. Pe pagină: cel mult 3 tipuri de efect și un singur efect-semnătură.
- **V-F4. „Reduced motion” activ.** Nimic nu se mișcă singur mai mult de 5 secunde fără buton de pauză (cele 7 bucle actuale ies). Fără parallax pe telefon, fără scroll-jacking, fără cursor personalizat.

## V-G. Accesibilitate (WCAG 2.2 AA)
- **V-G1.** Contrast minim 4.5:1 pentru T și 3:1 pentru D și elementele grafice (V-B).
- **V-G2.** Ținte de apăsare ≥ 24×24px (butoanele noastre au ≥ 48px).
- **V-G3 (v2.0). Focus vizibil:** inel de 2px C-INK cu 3px distanță. Header-ul fix nu acoperă elementul cu focus.
- **V-G4.** Se citește la 320px fără derulare orizontală (excepție: tabelele) și la zoom 200%.
- **V-G5.** Ce apare la hover apare și la focus și la atingere.

## V-H. Trasabilitate și proces
- **V-H1. Zero formatare directă.** Orice text are unul din cele 7 stiluri (V-A5), orice culoare e un token (V-B1). Formatarea directă găsită la audit = încălcare.
- **V-H2. `tokens.json` e sursa unică.** O valoare nouă intră întâi acolo (cu acordul lui Rafael și un rând în jurnal), apoi în Framer.
- **V-H3. Orice modificare** e un script `schimbari/NNN-*.js`, rulat întâi pe COPIE, cu backup și verificare înainte și după. Pe ORIGINAL doar cu `--aprobat`.
- **V-H4. Poarta de afișare:** auditul Framer pe COPIE (zero noduri fără stil, zero formatare sau culori directe, un H1 pe breakpoint). `verifica-afisare.mjs` rulează doar pe URL-uri publicate, deci pe copie nu se poate (nu publicăm).
- **V-H5.** Fiecare încălcare din rapoarte poartă ID-ul regulii (V-…), prin câmpul `rules` din `tokens.json`.
- **V-H6. Excepții:** doar scrise în jurnal, cu motiv, pagină și aprobare. Excepția înregistrată de la început: acest regulament înlocuiește, pentru acest site, regula UX-09 („5–7 trepte tipografice”) din `~/reguli-aplicatii/REGULI.md` și tipografia din planul Vitrine din septembrie.

---

## D. Decizii (luate pe 5 oct 2026; prima variantă = cea aplicată)
| # | Întrebare | Recomandat | Alternativă |
|---|---|---|---|
| D1 | Fontul | **Inter** (gratuit, deja 67% din site, cel mai curat tehnic) | un font distinctiv licențiat (ex. Klim, de la ~$60/stil, plată unică) sau unul gratuit cu mai mult caracter (Archivo, Instrument Sans). Se schimbă dintr-un singur loc |
| D2 | Câte greutăți | **2** (400 + 600) | 1 (titlurile mici se disting doar prin culoare și spațiu, slab) |
| D3 | „2 tipuri de px” | **strict 17 și 40 peste tot** | 2 roluri: T 17 peste tot; D 56 pe desktop și 36 pe telefon (ca GOV.UK) |
| D4 | H2 față de H1 | **identic** (D/600), diferă doar prin poziție | H2 = D/400 |
| D5 | Fundalul alternativ | **#F4F0EC**, cald, al brandului (pânză crudă) | #F5F5F7, gri Apple |
| D6 | Accentul | **#8F6232**, maro de lemn | roșu-vermilion doar pentru marcaje de măsură + linkuri închise la culoare |
| D7 | Umbre | **fără** | o singură umbră foarte fină pentru meniuri |
| D8 | Raze | **0 / 20 / 999** | colțuri drepte peste tot (stil elvețian) |
