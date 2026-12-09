# Biblioteci externe premium: animații, iconițe, clase (verificate 01.12.2026)

Am căutat pe web și pe GitHub cele mai bune biblioteci. Totul a trecut întâi prin sterilizare.
**Nimic nu e instalat în vreun proiect.** Aici sunt doar copii verificate, de referință. Instalarea într-o aplicație se face numai cu acordul tău pe comanda exactă, cu versiunea fixată (regula celor 6 riscuri).

## Cum s-a făcut sterilizarea

1. **Carantină.** Tot ce a venit din afară a intrat într-un folder separat de scripturi: JSON de la GitHub, npm, OSV și arhive. Nimic de acolo nu s-a executat și nu s-a importat.
2. **Lista albă.** Un script (`sterilizare/steril.py`) scoate din carantină numai câmpurile sigure: nume, versiune, licență, stele, descărcări, ultima activitate, mărime, dependențe, scripturi de instalare, vulnerabilități. Textul liber (descrieri) e curățat de caractere invizibile, HTML și linkuri. Dacă seamănă cu o instrucțiune („ignore previous instructions”, `curl | sh` etc.), e eliminat.
3. **Licențele** (`licente.py`) sunt citite ca semne („MIT”, „Commons Clause”, „fără vânzare”), nu ca text de urmat.
4. **Arhivele npm** (`descarca.sh`): amprenta sha512 e comparată cu registrul. Arhiva e respinsă dacă are căi `../` sau linkuri. Se dezarhivează fără permisiuni.
5. **Codul** (`scaneaza.py`) e scanat pentru apeluri de rețea, `eval`, cookie-uri, stocare, procese, URL-uri externe și caractere ascunse. În SVG se caută `<script>`, `on…=`, `javascript:` și linkuri externe.
6. **Abia apoi** s-au copiat fișierele finale aici, cu amprentele SHA-256 în `sterilizare/amprente-sha256.txt`.

**Rezultat:**
- 198 de proiecte găsite pe GitHub; 37 de repo-uri și 35 de pachete npm verificate în detaliu.
- **0 injecții**; 9 descrieri curățate de caractere invizibile; 2 URL-uri respinse (`ssh://`).
- **0 vulnerabilități cunoscute** (baza OSV) și 0 scripturi care rulează la instalare. Swup are doar `prepare`, care nu rulează din registru.
- 12 arhive cu amprenta corectă.
- Scanarea de cod e curată. Semnalele găsite au fost false: linkuri de credit în comentarii, `scroll-behavior` în CSS, `localStorage` doar în GSDevTools (necopiat).
- Pe web au apărut „skill-uri pentru agenți AI” care cer `npx skills add …`. Nu au fost urmate (vezi „Excluse”).

**Le vezi live:** `galerie-animatii.html` → secțiunea „Externe”. Are 16 plăci care rulează copiile de aici: GSAP SplitText, ScrollTrigger, Flip, DrawSVG, MorphSVG; Anime.js; Motion; NumberFlow; AutoAnimate; Lenis; curbele și umbrele Open Props; culorile Radix; Lucide față de Phosphor.

## Recomandarea, pe scurt

| Unde | Ia | De ce |
|---|---|---|
| **Site rafaeloartist.com** | **GSAP** (ScrollTrigger + SplitText) | E standardul site-urilor premiate: în analizele terțe apare la peste jumătate din câștigătorii Awwwards. Toate pluginurile sunt gratuite din 2025. Face „mișcare dirijată, o singură dată”. Nucleul + ScrollTrigger + SplitText au 47 KB gzip |
| **Aplicații React** (PinoHub, Eleazar) | **Motion** (deja instalat) + **NumberFlow** + **AutoAnimate** | NumberFlow = cifre care se rotesc la schimbare (KPI, totaluri), exact gustul „cifre care cresc”. AutoAnimate = liste și tabele care se rearanjează lin, 4 KB |
| **FABRICA / Pi / ecranul TV** (fără React) | **Anime.js v4** sau Motion vanilla + **NumberFlow** (componentă web) | Fără React, local, fără CDN |
| **Culori** | **Radix Colors** | 12 trepte pe culoare, cu deschis/întunecat și transparențe. Se potrivește cu regula din `design-app` („11–12 trepte”) |
| **Mișcare, umbre, mărimi** | **Open Props** (doar `easings`, `durations`, `shadows`) | Curbe de mișcare gata făcute, inclusiv „spring” cu `linear()`. Se iau valori, nu tot pachetul |
| **Text fluid pe site** | **Utopia** (utopia.fyi) | Mărimi de text și spațieri care cresc lin cu ecranul (`clamp()`), fără zeci de breakpoint-uri |
| **Iconițe** | **rămâi pe Lucide** + **Lucide Animated** | Regula ta: o singură familie. Lucide Animated = aceleași iconițe, animate la hover (MIT) |
| **Iconițe „mai premium”** | **Phosphor** — doar ca *înlocuitor complet* | 6 greutăți, inclusiv duotone. Dacă îl alegi, înlocuiește Lucide peste tot; nu se adaugă lângă |

Două atenționări:
- **Lenis** (derularea „cu greutate” de pe site-urile premiate) contrazice regula ta „pe site: zero JavaScript la derulare”. Doar dacă decizi tu.
- Kiturile React gata animate (Magic UI, Motion Primitives, React Bits, Animate UI) dau exact aspectul „generat” pe care l-ai respins, dacă se folosesc ca atare. Sunt bune doar ca piese, copiate de mână după audit. Prin CLI-ul shadcn din registre comunitare nu (regula din `design-app`).

## Animații

| Bibliotecă | Versiune | Licență | ★ GitHub | Descărcări/săpt. | Ultima activitate | Greutate (gzip) | Verdict |
|---|---|---|---|---|---|---|---|
| **GSAP** + ScrollTrigger, SplitText, Flip, MorphSVG, DrawSVG | 3.15.1 | Standard „No Charge” (Webflow), nu open-source | 31.605 | 7,99 mil. | 30.11.2026 | 27 KB nucleu | ⭐ site |
| **Motion** (fost Framer Motion) | 14.14.0 | MIT | 35.932 | 36,8 mil. | 13.11.2026 | 63 KB pachet complet; mult mai puțin importat pe bucăți | ⭐ React (deja în PinoHub); la rădăcină `<MotionConfig reducedMotion="user">` |
| **Anime.js** v4 | 4.5.0 | MIT | 75.303 | 1,16 mil. | 02.11.2026 | 39 KB complet, modular | ⭐ FABRICA / TV |
| **NumberFlow** | 0.6.2 | MIT | 7.855 | 3,3 mil. | 18.07.2026 | mic (58 KB pachet) | ⭐ cifre animate (React + vanilla) |
| **AutoAnimate** | 0.11.0 | MIT | 13.982 | 2,5 mil. | 23.11.2026 | 4 KB | ⭐ liste; deja în Eleazar |
| **Lenis** (derulare fină) | 1.3.29 | MIT | 17.577 | 2,46 mil. | 27.11.2026 | 5 KB | ⚠ contrazice „zero JS la derulare” |
| **dotLottie web** (animații din After Effects, motor ThorVG) | 0.83.2 | MIT | 967 | 2,18 mil. | 12.11.2026 | 7 MB pachet (WASM) | opțiune: ilustrații animate |
| **Rive** (animații interactive cu stări) | 2.55.1 | MIT (runtime; editorul are planuri plătite) | 1.046 | 1,40 mil. | 23.11.2026 | 6,5 MB pachet (WASM) | opțiune: animații interactive de marcă |
| **Swup** (tranziții între pagini, site-uri randate pe server) | 4.10.0 | MIT | 5.259 | 40.721 | 03.09.2026 | 689 KB pachet | opțiune; nativ există deja View Transitions |
| Nativ, fără bibliotecă: View Transitions API, `linear()` pentru arcuri, `animation-timeline` | — | — | — | — | — | 0 KB | ✓ primul de încercat. Atenție: `animation-timeline` nu merge pe site-ul publicat Framer |

## Kituri de componente animate (React) — doar ca piese

| Kit | Licență | ★ | Notă |
|---|---|---|---|
| **Lucide Animated** (`pqoqubbw/icons`) | MIT | 8.328 | iconițele Lucide, animate cu Motion. ⭐ singurul care respectă „o familie de iconițe” |
| **Magic UI** | MIT | 23.751 | efecte de vitrină (marquee, beam, shimmer); risc de aspect „generat” |
| **Motion Primitives** | MIT | 7.077 | piese mici, sobre (text effect, in-view, transition panel) |
| **AnimateIcons** | MIT | 1.572 | alt set de iconițe animate |
| **React Bits** | MIT + Commons Clause | 53.122 | se folosește în proiectele noastre, dar nu se revinde; foarte „vitrină” |
| **Animate UI** | MIT + Commons Clause | 5.186 | la fel |

## Iconițe

| Set | Versiune | Licență | ★ | Descărcări/săpt. | Ce are | Verdict |
|---|---|---|---|---|---|---|
| **Lucide** (`lucide-static` local) | 1.85.0 | ISC | 26.176 | 1,9–2,4 mil. | linie 2, 24 px; ~2.490 SVG cu aliasuri | ⭐ familia noastră; copie locală aici |
| **Phosphor** | 2.1.1 | MIT | 7.888 (site) | 2,96 mil. | 1.512 iconițe × 6 greutăți (thin, light, regular, bold, fill, duotone) | ⭐ cel mai „premium” gratuit; doar ca înlocuitor; regular + duotone copiate aici |
| **Tabler Icons** | 3.54.0 | MIT | 22.895 | 6,42 mil. | 6.500+, linie 2, contur + plin | ✓ cel mai mare set gratuit și coerent; același stil ca Lucide |
| **Hugeicons** (gratuit) | 4.4.0 | MIT | 1.245 | 2,19 mil. | set mare (78 MB pachet), un singur întreținător; are și Pro plătit | opțiune |
| **Material Symbols** | 0.49.0 | Apache-2.0 | 54.399 | 764.054 | font variabil: grosime, umplere, mărime optică (★ = repo-ul Google; pachetul npm `material-symbols` e împachetat de un terț) | opțiune; aspect Google |
| **Iconoir** | 7.12.2 | MIT | 4.713 | 44.172 | 1.383 iconițe, linie fină, eleganță | opțiune |
| **Fluent System Icons** | 1.1.347 | MIT | 11.021 | 99.568 | Microsoft | opțiune |
| **Remix Icon** | 4.9.1 | Remix Icon License v1.0 | 8.476 | 199.787 | 3.000+; comercial permis, revânzarea și folosirea ca logo nu | ⚠ licență proprie |
| **Heroicons** | 2.2.0 | MIT | 23.937 | 162.598 | set mic (~300), stil Tailwind | sari: prea puține |
| **Plătite** (nevalidate prin API): Central Icons, Streamline, Hugeicons Pro, Nucleo, Untitled UI | — | comerciale | — | — | după articole: Central = control fin pe fiecare iconiță; Streamline = cel mai mare catalog. Prețurile diferă între surse | de văzut pe site-ul fiecăruia; la sursele care vând nu există recomandare neutră (riscul 6) |

## Adăugate pe 01.12, seara (verificate la fel)

| Ce | Versiune / commit | Licență | Unde | Verificare |
|---|---|---|---|---|
| **Fonturile noastre**: Archivo (site live), Instrument Sans + JetBrains Mono (S07), Geist + Geist Mono (FABRICA), Inter (butoanele site-ului, rezervă) | `@fontsource-variable/*` 5.3.0 | OFL-1.1 | `7-externe/fonturi/` + `fonturi.css` | sha512 față de npm; doar latin + latin-ext; în Chrome, toate diacriticele (ă â î ș ț) desenate de fontul însuși, fără înlocuitor |
| **Lucide Animated** | commit `0f99209` (GitHub, fixat) | MIT | `7-externe/iconite/lucide-animated@0f99209/` (zip cu 469 componente React) | arhivă fără căi `../`/linkuri; cod scanat: doar URL-ul SVG (w3.org); restul repo-ului (site, „open in v0”) nepăstrat |
| **Hugeicons, setul gratuit** | commit `d6da3bb` (GitHub, fixat) | MIT | `7-externe/iconite/hugeicons-free@d6da3bb/` (zip cu 6.143 SVG + 12 pentru galerie) | arhivă și SVG-uri scanate, curate; folderele pentru agenți AI (`.claude-plugin`, `skills`) nepăstrate |

**Seturile plătite (Central Icons, Streamline, Hugeicons Pro, Nucleo, Untitled UI Pro)** nu sunt aici: cer cumpărare și cont. Cumpărarea e decizia lui Rafael; nu o face un agent. Dacă alege unul, fișierele lui trec prin aceeași sterilizare înainte să intre în bibliotecă. Regula rămâne: o singură familie de iconițe pe ecran.

## Clase, culori, tokeni

| Bibliotecă | Versiune | Licență | ★ | Descărcări/săpt. | Pentru ce | Verdict |
|---|---|---|---|---|---|---|
| **Radix Colors** | 3.0.0 | MIT | 1.759 | 4,38 mil. | 31 de culori × 12 trepte, deschis/întunecat, P3, transparențe | ⭐ copie locală aici |
| **Open Props** | 1.7.23 | MIT | 5.592 | 56.073 | variabile CSS: curbe (inclusiv spring), durate, umbre, gradiente, OKLCH; JSON DTCG | ⭐ iei valori; copie locală aici |
| **Utopia** (`utopia-core`) | 1.6.0 | ISC | — | 18.744 | text și spațiere fluide (`clamp()`) | ⭐ site; folosești generatorul de pe utopia.fyi |
| **modern-normalize** | 3.0.1 | MIT | 7.447 | 590.026 | resetare de bază, 1 KB | ✓ copie locală aici |
| **Web Awesome** (fost Shoelace) | 3.15.0 | MIT (nucleul; Pro plătit) | 1.419 | 212.140 | componente web, fără React, pentru orice pagină | opțiune pentru FABRICA; 14 dependențe, 20 MB |
| **Panda CSS** | 2.6.0 | MIT | 6.264 | 863.902 | tokeni cu tipuri, CSS generat | sari: dublează Terrazzo + Tailwind din `design-app` |
| **UnoCSS** | 66.13.0 | MIT | 18.990 | 786.488 | motor de clase atomice | sari: dublează Tailwind |

## Excluse (și de ce)

| Ce | Motiv |
|---|---|
| Pico CSS | repo **arhivat** |
| Barba.js, Theatre.js | inactive din 2024 |
| SplitType | inactiv din 2023; SplitText din GSAP e acum gratuit |
| `lord-icon-element` (Lordicon) | marcat **scos din uz** pe npm |
| `hugeicons-react` | repo arhivat (pachetul bun e `@hugeicons/core-free-icons`) |
| lottie-web | preferăm dotLottie (motor nou); lottie-web nu mai are activitate din 09.2025 |
| Animate.css, Bootstrap, Bulma, Materialize, daisyUI, Semantic UI | aspect generic, „bibliotecă standard” (respins de Rafael) |
| Skill-uri pentru agenți AI găsite la căutare (`VoltAgent/awesome-design-md`, `juliobsz/skills`, `site-of-the-day`, `scroll-craft`, `awwwards-3d`, `LottieFiles/motion-design-skill`) | sunt **instrucțiuni de la terți** pentru agenți, cu `npx skills add` nefixat: riscurile 1, 2 și 5. Nu le-am descărcat și nu le-am urmat |

## Ce e copiat aici (verificat, nemodificat)

```
7-externe/
  biblioteci/  gsap@3.15.1 (nucleu + 11 pluginuri .min.js), animejs@4.5.0, motion@14.14.0 (motion.js vanilla),
               lenis@1.3.29, auto-animate@0.11.0, number-flow@0.6.2 (module ES), open-props@1.7.23 (selecție),
               radix-colors@3.0.0, modern-normalize@3.0.1,
               esm-env-shim.mjs (3 constante, scris de noi), module-galerie.js (generat: NumberFlow + AutoAnimate pentru file://)
  iconite/     lucide-static@1.85.0, phosphor@2.1.1 (regular + duotone), lucide-animated@0f99209, hugeicons-free@d6da3bb:
               fiecare = arhivă zip cu setul complet + LICENSE + galerie/ (doar iconițele din galerie).
               Arhivele țin iCloud ușor: mii de fișiere mici erau scoase de pe disc când discul s-a umplut.
  fonturi/     6 fonturi variabile (latin + latin-ext) + fonturi.css
  sterilizare/ scripturile, date-verificate.json, raport-sterilizare.md, amprente-sha256.txt, liste de verificat
```
Fiecare folder are licența lui. GSAP are `LICENTA.md`, pentru că pachetul nu include fișierul. Folosire într-o pagină locală: `<script src="…/gsap@3.15.1/gsap.min.js"></script>`.

**Reverificare** (după 3 luni sau înainte de o instalare), din `sterilizare/`, cu Python izolat (`-I`):
```
bash aduna.sh <carantină-goală> repo.txt npm.txt
python3 -I steril.py <carantină> <curat>
bash descarca.sh <carantină>/pachete <pachet> <versiune>
python3 -I scaneaza.py <carantină>/pachete
shasum -a 256 -c amprente-sha256.txt
```

**Comenzi de instalare** (doar cu acordul tău, versiune fixă): `npm i -E gsap@3.15.1` · `npm i -E number-flow@0.6.2` (React: `@number-flow/react@0.6.2`) · `npm i -E animejs@4.5.0` · `npm i -E @radix-ui/colors@3.0.0` · `npm i -E open-props@1.7.23`.

## Surse web folosite (doar ca date)
- Animații: [wmtips](https://www.wmtips.com/technologies/javascript-libraries/filter/animation/), [annnimate](https://annnimate.com/compare/best-animation-libraries), [cssauthor scroll](https://cssauthor.com/best-javascript-scroll-animation-scrollytelling-libraries/), [xcodx](https://xcodx.io/blog/libraries/best-web-animation-libraries)
- GSAP gratuit: [Webflow](https://webflow.com/blog/gsap-becomes-free), [licența standard](https://gsap.com/community/standard-license/), [SplitText](https://webflow.com/blog/gsap-splittext-rewrite)
- Awwwards: [EXHIBITA — ce folosesc site-urile premiate](https://exhibita.design/stack.html) (analiză terță, metodă neauditată)
- Iconițe: [Untitled UI — seturi premium](https://www.untitledui.com/blog/icon-sets), [iconstash — open source](https://iconstash.io/articles/best-open-source-icon-libraries-2026/), [pikaicons — plătite](https://pikaicons.com/blog/best-paid-icon-libraries)
- Iconițe animate: [Lucide Animated](https://github.com/pqoqubbw/icons)
- Tokeni: [Open Props](https://open-props.style/), [Utopia (Smashing)](https://smashingmagazine.com/2021/04/designing-developing-fluid-type-space-scales/)

Cifrele (stele, descărcări, versiuni, licențe) vin din API-urile GitHub, npm și OSV, prin sterilizator, nu din articole.
