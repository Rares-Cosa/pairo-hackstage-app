# Verificarea automată — cum rulezi și cum citești uneltele

Patru scripturi, fără dependențe de instalat (Python 3 + fontTools, Node ≥ 22, Google Chrome — toate există pe Mac-ul lui Rafael).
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
