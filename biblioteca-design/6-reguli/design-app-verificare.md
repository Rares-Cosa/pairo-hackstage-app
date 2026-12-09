# Verificarea automată — cum rulezi și cum citești uneltele

Nouă scripturi, fără dependențe de instalat (Python 3 + fontTools + Pillow + numpy, Node ≥ 22, Google Chrome — toate există pe Mac-ul lui Rafael): 4 de verificare (mai jos, 1–5), 5 de construcție și migrare (6–9).
Calea: `~/.claude/skills/design-app/scripts/`. Notă: mai jos `$S` = această cale.

| Script | Ce verifică | Unde se uită | Când |
|---|---|---|---|
| `audit_static.py` | câte fonturi, mărimi, greutăți, culori, raze, umbre, spațieri, durate, iconițe, valori arbitrare, stiluri inline, emoji | codul (CSS, clase Tailwind, TSX/HTML, HTML din Python) | la început (inventar) și înainte de „gata” |
| `contrast.py` | perechile text/fundal ale temei (WCAG 2.2) în modul deschis și întunecat | fișierul CSS cu tokenii | la fiecare schimbare de culoare |
| `fonturi.py` | diacriticele românești, cifrele tabulare, greutăți, licență | fișierele de font | când alegi sau schimbi un font |
| `audit_runtime.mjs` | ce vede utilizatorul: stiluri calculate, contrast pe fundalul real, ținte, text tăiat, ieșiri din ecran, poze neclare/deformate, diacritice în fontul încărcat, capturi | pagina în Chrome | înainte de „gata”, pe 3 lățimi |

Coduri de ieșire (toate): `0` = ok · `1` = există 🔴 (nu se predă) · `2` = eroare de rulare.

## 1. Inventarul unei aplicații existente (primul pas, mereu)

```bash
python3 $S/audit_static.py ~/bright-trade-sync --out audit/design-inventar.md --json audit/design-inventar.json
python3 $S/audit_static.py ~/fabrica/app --py --out audit/design-inventar.md     # --py: HTML-ul generat din Python
```
Fără `--rules` scriptul doar numără. Tabelul „Bugetul de design, pe scurt” e răspunsul la „câte culori / fonturi / mărimi folosim acum”.
Sărite implicit (se văd în raport): teste, `*.stories.*`, `supabase/` (emailurile și funcțiile server au regulile lor), `scripts/`,
CSS-ul generat de Tailwind și fișierele `.bak*`. `--toate` le include.

Cifre măsurate pe 01.12.2026 cu `audit_static.py` (de comparat după curățenie):

| | PinoHub (bright-trade-sync) | Eleazar (rafaelo-main) | FABRICA (app, `--py`) | Regula (admin) |
|---|---|---|---|---|
| Familii de font | 3 | 2 | 2 | 2 |
| Mărimi de text distincte | 17 | 20 | 34 | 6 (≤ 5 pe ecran) |
| Greutăți | 4 | 6 | 4 | 3 (+700 la KPI) |
| Clase din paleta implicită Tailwind | 65 (12 nuanțe, 390 folosiri) | 319 (18 nuanțe) | 37 | 0 |
| Culori scrise direct (hex/rgb/oklch) | 23 | 83 | 182 | 0 în afara tokenilor |
| Raze | 10 | 8 | 13 | 3 |
| Valori de spațiere | 22 | 23 | 30 | 9 |
| Umbre | 7 | 12 | 31 | 2 |
| Biblioteci de iconițe | 2 (lucide + phosphor) | 1 | SVG proprii | 1 |
| Durate de animație | 21 | 7 | 9 | 3 |
| Animații în buclă (fără rotița de încărcare) | 21 | 52 | 7 | 0 |
| Valori arbitrare `[…]` | 573 | 607 | 32 | 0 |
| Stiluri inline cu valori directe | 12 | 525 | 115 | 0 |
| Emoji în cod | 51 | 236 | 3 | 0 |
| ş/ţ cu sedilă (greșit) | 11 | 0 | 0 | 0 |

## 2. Verificarea cu reguli

```bash
cp $S/../templates/design-rules.admin.json ./design-rules.json        # alege profilul: admin / operator / tv / mobil / site
python3 $S/audit_static.py . --rules design-rules.json --out audit/design-static.md --json audit/design-static.json
```
🔴 = blochează predarea (font străin, mărime în afara scalei, culoare scrisă direct, paleta Tailwind implicită, a doua bibliotecă de iconițe);
🟠 = se repară înainte de predare; 🟡 = de revăzut (z-index, emoji, majuscule rărite, arbitrare de layout).

## 3. Contrastul temei

```bash
python3 $S/contrast.py --css src/styles.css                 # Tailwind v4 / shadcn v4 (oklch)
python3 $S/contrast.py --css src/index.css                  # Tailwind v3 / shadcn v3 (canale HSL „222 47% 11%”)
python3 $S/contrast.py "#696C72" "#F2F3F5"                  # o pereche
python3 $S/contrast.py --css src/styles.css --rules design-rules.json   # + perechile din contrast.perechi
```
Găsește singur perechile shadcn (`--X` / `--X-foreground`, inclusiv `--success`, `--warning`, `--sidebar-*`) pe `:root` și pe `.dark`.
Rândurile 🟡 („dacă e folosit așa”) contează doar când culoarea chiar e folosită așa (roșul ca text de eroare, bordura ca singur contur al
unui câmp). ᴾ³ = culoare OKLCH în afara sRGB: contrastul e aproximativ. WCAG nu rotunjește: 4,49:1 pică.

Găsit pe 01.12.2026: PinoHub — textul alb pe roșul de ștergere (4,26:1 deschis, 3,57:1 întunecat) și pe verdele de succes (2,62:1);
Eleazar — 14 perechi sub prag (alb pe verdele principal 2,59:1, bara laterală 1,95:1).

## 4. Fonturile

```bash
python3 $S/fonturi.py ~/fabrica/app/static/vendor/fonts
python3 $S/fonturi.py public/fonts/
```
`.woff2` se citește doar cu modulul `brotli` (neinstalat; nu-l instala fără acord): scriptul folosește fratele `.woff`/`.ttf` dacă există,
altfel verificarea se face în pagină de `audit_runtime.mjs`.

## 5. În browser (ce vede utilizatorul)

```bash
# server local pornit (npm run dev) sau o pagină statică
node $S/audit_runtime.mjs --url http://localhost:5173 --pages /,/comenzi,/facturi --widths 1440,1280,390 \
     --rules design-rules.json --out audit/design-runtime.md --json audit/design-runtime.json --shots audit/capturi
node $S/audit_runtime.mjs --url "file:///Users/rosugiuseppe/fabrica/design/fabrica-panou-glass.html" --widths 1440,390
# modul întunecat al temelor shadcn
node $S/audit_runtime.mjs --url http://localhost:5173 --add-class dark --out audit/design-runtime-dark.md
# durate de animație (implicit se emulează reduced-motion, ca stările finale să fie stabile)
node $S/audit_runtime.mjs --url http://localhost:5173 --motion normal
```

**Pagini cu cont** (Supabase etc.) — fără parole sau tokeni în fișiere:
1. pornește un Chrome separat: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9222 --user-data-dir="$HOME/.chrome-audit"`;
2. Rafael (sau tu, cu el de față) se loghează de mână în acel Chrome;
3. `node $S/audit_runtime.mjs --connect http://127.0.0.1:9222 --url http://localhost:5173 --pages /dashboard`.
Scriptul deschide file noi și le închide; nu citește cookie-uri sau stocare. Profilul `~/.chrome-audit` rămâne pe disc: se șterge
când nu mai trebuie (are sesiunea).

**Pagina QA**: stările interactive (eroare, gol, încărcare, dialog deschis, toate variantele de buton și insignă) nu apar singure pe o
pagină normală. O rută doar de dezvoltare (ex. `/__design`) care le arată pe toate e cea mai bună țintă pentru `audit_runtime.mjs`
și nu cere cont. Schelet: `templates/pagina-qa.md`.

Ce prinde (testat pe `scripts/test/fixture-probleme.html`, rulează autotestul după orice modificare a scriptului):
🔴 element ieșit din ecran (și când `body` are `overflow-x: hidden`) · 🔴 pagină fără meta viewport pe telefon · 🔴 font neîncărcat ·
🔴 font fără ă/ș/ț · 🟠 contrast sub 4,5:1 / 3:1 pe fundalul real (transparențe compuse) · 🟠 ținte sub 24 px (44 px pe telefon și la
profilurile operator / tv / mobil), cu excepția de spațiere WCAG 2.5.8 · 🟠 text tăiat fără „…” · 🟠 poză deformată · 🟡 poză neclară
(sursa sub lățimea afișată × densitate) · plus inventarul: fonturi, mărimi, greutăți, culori față de tokeni, raze, umbre, spațieri, iconițe,
durate, curbe, bucle infinite, z-index, formate de poză.

```bash
node $S/audit_runtime.mjs --url "file://$S/test/fixture-probleme.html" --widths 390   # trebuie: 1🔴 5🟠 2🟡, nimic despre .scroller
```

**Teste suplimentare în browser** (`--teste focus,spatiere,reflow,daltonism` sau `--teste toate`):
- `focus`: apasă Tab prin pagină (max 60 de opriri) și compară fiecare element focusat cu el însuși nefocusat: 🟠 focus invizibil
  (WCAG 2.4.7), 🟠 element acoperit de o bară fixă când primește focus (2.4.11), 🟡 outline sub 2 px (2.4.13);
- `spatiere`: aplică spațierea maximă cerută de WCAG 1.4.12 (rând 1,5, litere 0,12 em, cuvinte 0,16 em, paragraf 2 em) și
  raportează textul care se taie doar atunci (🟠);
- `reflow`: adaugă lățimea de 320 px (WCAG 1.4.10);
- `daltonism`: capturi cu protanopia / deuteranopia / tritanopia / achromatopsia (cere `--shots`) — se verifică pe ochi că nicio
  stare nu se distinge doar prin culoare.
Mereu: 🟡 paragraf cu peste 80 de caractere pe rând, 🟡 titlu h1–h3 sub 1,25 × textul de corp, 🟠 `transition: all`, la profilul
`tv` 🟡 text în zona nesigură (96 px lateral, 60 px sus/jos). Autotest: `test/fixture-interactiune.html` (3 🟠, 2 🟡, nimic despre
elementele corecte).

## 6. Paleta și tokenii (construcție)

```bash
python3 $S/paleta.py --accent "#c2410c" --iesire tema/            # tema.css + paleta.json + paleta.html (previzualizare)
python3 $S/tokeni.py --reguli design-rules.json --tema tema/tema.css --iesire src/design/
node $S/verifica_blocare.mjs --proiect . --css src/design/tailwind-v4.css --tema tema/tema.css   # 0 scăpări = blocat
```
`paleta.py` iese cu 0 doar dacă toate perechile trec contrastul (îl rulează singur la final). Accentul cu L > 0,54 primește text
închis pe butonul principal (scriptul spune asta); pentru text alb alege un accent mai închis. Treptele: 1–2 fundal, 3–5
componentă, 6–8 borduri (8 ≥ 3:1), 9–10 plin, 11 text secundar (≥ 4,6:1 față de suprafața gri), 12 text (≥ 13:1).
`tokeni.py`: numele de text sunt treptele proiectului în ordine (xs sm base lg xl 2xl…), razele sm/md = control, lg/xl = container,
umbrele sm = ridicat, lg = plutitor, curbele `ease-out` și `ease-exit`.

## 7. Migrarea unei aplicații existente

```bash
python3 $S/migreaza.py ~/bright-trade-sync --reguli design-rules.json --tema tema/tema.css --out audit/migrare.md --patch audit/migrare.patch
git switch -c design/migrare && python3 $S/migreaza.py . --reguli design-rules.json --tema tema/tema.css --aplica   # doar „auto”
```
Planuri măsurate pe 01.12.2026 (nimic aplicat): PinoHub 1.099 auto / 701 manual în 106 fișiere; Eleazar 3.331 / 1.438 în 248;
FABRICA 495 / 135. „Manual” = ochi de om (spațieri în afara scalei, alb/negru, nuanțe fără sens semantic, transition-all, iconițe).

## 8. Regresia vizuală

```bash
node $S/audit_runtime.mjs --url http://localhost:5173 --pages /,/comenzi --widths 1440,390 --shots audit/inainte
# … migrarea …
node $S/audit_runtime.mjs --url http://localhost:5173 --pages /,/comenzi --widths 1440,390 --shots audit/dupa
python3 $S/compara_capturi.py audit/inainte audit/dupa --iesire audit/diferente
```
La o migrare de design diferențele sunt așteptate: tabelul spune unde să te uiți (zona în px), ochiul decide dacă e bine.

## 9. Testele noi în browser (audit_runtime.mjs v1.1 + audit_teste.mjs, 01.12.2026)

```bash
node $S/audit_runtime.mjs --url http://localhost:5173/__design --rules design-rules.json --teste toate --shots audit/capturi --out audit/runtime.md
node $S/audit_runtime.mjs --url http://localhost:4173 --pages /,/orders --rules design-rules.json --teste perf [--cpu 2 --retea 4g] [--repaus 60]
```
- Fără `--pages` se auditează exact adresa din `--url` (înainte se ducea la rădăcina site-ului).
- Analiticele (GA4, Meta, Ads, TikTok, Clarity, Vercel, Shopify monorail) sunt blocate implicit: auditul nu apare în statisticile lui
  Rafael. `--fara-blocare` le include (doar la măsurarea vitezei reale a magazinului).
- `perf` se rulează pe build (`vite build && vite preview`), nu pe serverul de dezvoltare (CSS-ul vine prin JS, nimic comprimat);
  raportul o spune singur. Indicele CPU sub 1000 = laptop lent → fără `--cpu 4`.
- `--json-complet` scrie toate datele brute ale testelor (depanare).

**Ce au găsit, pe aplicații reale (doar citire, 01.12.2026):**

| Unde | Ce |
|---|---|
| pinoart.ro (1440 + 390) | 13 🔴 · 186 🟠 · 148 🟡: 105 ținte sub 44 px pe telefon; inele de focus de 1–1,5:1 (culoarea textului pe fundal de aceeași culoare); 3 imagini hero cu `loading="lazy"` în primul ecran; 3.980 de elemente DOM (buget 1.400); CSS 69 KB (buget 60); 5 fișiere de font, 151 KB (buget 4 / 120); LCP de laborator 1,05–1,24 s, CLS 0 |
| PinoHub (cod) | 19× `focus-visible:outline-none` în Tailwind v4 (focusul dispare în Contrast mare); `<Toaster>` fără durată (4 s) și sus-dreapta; **113× `toast.error` care dispar singure**; 5 texte cu „...”; un buton de 4 cuvinte |
| PinoHub (migrare) | `canonic.mjs`: 995 de liste de clase din 6.017 se pot strânge (`h-4 w-4` → `size-4` de 224 de ori); `migreaza.py`: toate cele 59 de iconițe phosphor au pereche lucide verificată în 0.575, plus 128 de atribute `weight` (25 `fill` = decizia lui Rafael) |
| FABRICA (cod) | butoane „OK — AM EXPORTAT” și „Salvează comenzile” peste 16 caractere (operator); din cercetare: 9 animații infinite (umbre, `left`, fundal mișcat), 11 fișiere de font posibile (≈ 500 KB, 4 WOFF fără `font-display`) |

**Alarme false reparate pe pinoart.ro** (de reținut la scripturi noi): `naturalWidth` al unei imagini cu `srcset` e împărțit la densitate
(832w afișat la 100 px raportează 100) → `imagine.neclara` dădea 72 de alarme false, `perf.imagine_grea` 41; acum se citește
lățimea din descriptorul `w`/`x` al candidatului încărcat (5 și 5 rămase, reale). Lazy „în primul ecran” număra slide-urile din
carusel (în dreapta ecranului sau suprapuse) → acum doar ce e în ecran, vizibil și neacoperit de altă imagine. Inelul implicit al
Chrome (`outline: auto`) e dublu și vizibil → nu mai e „subțire”. Hover-ul pe carduri schimbă poza din interior → se compară și
descendenții. O bordură de 0 px care își schimbă culoarea în Contrast mare nu e focus vizibil.

## 10. Texte, tipar, regresie, fișa lunară

```bash
python3 $S/ro_tipografie.py pagina.html [--profil print] [--exceptii nume-produse.txt]   # tipografia RO (nu pe text scos din PDF)
python3 $S/gama.py "#F97316" "#2563EB" [--profil tipografie.icc] [--prag 3] [--tac 300]   # culoarea de ecran la tipar
node $S/canonic.mjs --proiect ~/bright-trade-sync --css src/styles.css [--tema tailwind-v4.css] --out plan-canonic.md
python3 $S/compara_capturi.py inainte dupa --iesire dif [--max-procent 0.1 --max-fereastra 28]
python3 $S/scorecard.py audit/istoric --adauga audit/static.json audit/runtime.json --out audit/scorecard.md
bash $S/test/ruleaza_teste.sh        # autotestul scripturilor: 41 de reguli plantate, toate trebuie prinse
```
`gama.py` pe FOGRA39: #F97316 → 0/65/93/0, ΔE 2,8 ✅ · #2563EB ΔE 5,9 ❌ · #000 → 326 % cerneală (textul negru se scrie #000 și iese
doar K în lanțul de catalog). `compara_capturi.py`, testat: o schimbare de 4.000 px + o bordură de 1 px dispărută (280 px) = exact
0,55 %; imagini identice = 0 și SSIM 1.

## Alarme false cunoscute și limite

- **Contrast nedeterminat** pe poze, gradienți, sticlă (blur): nu se poate calcula; se numără separat și se verifică pe captură
  (designul „sticlă lichidă” din FABRICA are tot textul în cazul ăsta).
- **Fonturi pe subseturi** (Google Fonts): scriptul cere întâi glifele românești (`document.fonts.load`), apoi măsoară. Dacă un font
  tot apare „fără ș”, verifică fișierul cu `fonturi.py` înainte să-l arunci.
- **Clase dinamice** (`bg-${culoare}-500`): auditul static le numără, dar nu le poate verifica → audit_runtime.
- **`cn()` / `tailwind-merge`**: auditul static numără și clasele care pierd conflictul; cifrele sunt ușor mai mari decât în browser.
- **Duratele** în browser se măsoară doar cu `--motion normal`.
- **Ținte**: linkurile din interiorul unui paragraf sunt excepție (WCAG 2.5.8); controalele native nestilizate nu sunt recunoscute ca excepție.
- **Grafice** (recharts, echarts): culorile seriilor sunt conținut; pune graficele în `exceptii.selectori` sau `exceptii.fisiere` dacă
  folosesc paleta de date, nu culorile interfeței.
