# Biblioteca de design

Tot ce avem la design, într-un singur loc: animații, hover-uri, iconițe, culori, tokeni, componente, pagini demo și bibliotecile externe verificate. Fiecare piesă e sortată după verdictul lui Rafael.

- **Unde:** `iCloud / claude code project / biblioteca-design/`. Scurtătura e `~/claude-code-project/biblioteca-design/`.
- **Cum o vezi:** dublu-clic pe **`galerie-animatii.html`**. Toate animațiile rulează live, fiecare cu buton ↻ și cu calea spre cod.
- **Cum o încarcă un agent:** skill-ul **`biblioteca-design`** (`~/.claude/skills/biblioteca-design/`; copie în `6-reguli/`).
- **Făcută** pe 1 decembrie 2026, din proiectele de pe MacBook-Pro-Rosu.

## Harta

```
biblioteca-design/
├── CITESTE-MA.md            ← indexul (ești aici)
├── galerie-animatii.html    ← TOATE animațiile, live, într-o pagină
├── galerie-poze/            ← pozele reale folosite de galerie
├── galerie-video/           ← 6 înregistrări ale animațiilor care merg doar pe site (cutii → europalet, textura, profilul, 3D, lupa, construcția)
├── 1-aprobate/        ⭐    ← ce i-a plăcut lui Rafael, cu data — de aici pornești
│   ├── 01-sticla-lichida-FABRICA   aplicații (16.11)
│   ├── 02-site-rafaeloartist-live  site live + adaosurile din 05.11
│   ├── 03-S07-premium              tonul preferat pentru site (29.10)
│   ├── 04-pontaj-TV                ecran public (26.09, 21.10)
│   └── 05-catalog-tipar-rafaelo    tipar (23.11)
├── 2-aplicatii-in-uz/       ← ce rulează azi în PinoHub, Eleazar, AHC, PinoArt (infrastructură, nu stil)
├── 3-laborator-neales/      ← arătate lui Rafael, nealese (doar ca piese)
├── 4-respinse/              ← ce NU facem (cu cuvintele lui)
├── 5-iconite/               ← cele 77 de iconițe Lucide din FABRICA, ca .svg
├── 6-reguli/                ← gustul (design-rafael), cifrele (design-app), metoda pentru site-uri, skill-ul bibliotecii
├── 7-externe/               ← biblioteci externe premium, sterilizate
│   ├── CATALOG.md                  ce să folosim, unde, licențe, excluse
│   ├── biblioteci/                 GSAP, Anime.js, Motion, Lenis, AutoAnimate, NumberFlow, Open Props, Radix Colors…
│   ├── fonturi/                    Archivo, Instrument Sans, JetBrains Mono, Geist, Geist Mono, Inter (local, cu diacritice)
│   ├── iconite/                    Lucide (toate), Lucide Animated, Phosphor (regular + duotone), Hugeicons gratuit
│   └── sterilizare/                unealta: carantină → listă albă → sha512 → scanare → SHA-256
└── actualizeaza.sh          ← recopiază 1–6 din proiecte și caută chei
```

## Regula

1. **Pornești din `1-aprobate/`.** Rafael a respins de multe ori variante „corecte” fără suflet. Ce e aici a trecut deja de el.
2. **`3-laborator-neales/`** se folosește doar ca piese. **`4-respinse/`** nu se refolosește. Stă aici ca să nu-l refacem din greșeală.
3. **`2-aplicatii-in-uz/` e infrastructură, nu stil.** Rafael a respins „biblioteca standard” (shadcn/Tailwind pe valorile implicite: „standard Claude Code library, nu e ok”).
4. **Gustul și cifrele** se citesc înainte de orice lucru vizual: `6-reguli/design-rafael-SKILL.md` (ce i-a plăcut) și `6-reguli/design-app-SKILL.md` (câte culori, fonturi, mărimi, durate).
5. **Iconițe:** o singură familie, Lucide. Phosphor intră doar ca înlocuitor complet.
6. **Externe:** se folosesc din `7-externe/`, local, fără CDN. Într-un proiect se instalează numai cu acordul lui Rafael pe comanda exactă, cu versiunea fixată. Orice bibliotecă nouă trece întâi prin `7-externe/sterilizare/`.
7. **Copiile sunt instantanee.** Originalul rămâne în proiect (calea e în tabelele de mai jos). Modifici în proiect, apoi rulezi `actualizeaza.sh`.

---

## Caut… → mă uit în

| Caut | Unde (⭐ = aprobat) | Ce e acolo |
|---|---|---|
| **Să văd totul mișcându-se** | **`galerie-animatii.html`** | aplicații, site, ecran TV, aplicații în uz, biblioteci externe, laboratorul A1–A8 |
| **Animații de aplicație** | ⭐ `1-aprobate/01-sticla-lichida-FABRICA/` | pastila care curge între file, cifre care cresc (`creste-ui`), inel și bare care se umplu (`inel-ui`, `val-ui`), apariții (`urca-ui`, `iese-ui`), puls. Specificația completă, cu CSS și JS: `sticla-lichida.md` §4–6 |
| **Animații de site** (elegante, o singură dată) | ⭐ `1-aprobate/03-S07-premium/componente/RaSystem.tsx` (stratul „v5.1”) | titlul urcă din fantă, poza se deschide ca o cortină și iese din zoom, linia de deasupra titlului se trasează, intrarea paginii pe rând, curba `--ease` (expo-out) |
| | ⭐ `1-aprobate/02-site-rafaeloartist-live/componente/` | `RaSystem` (`ra-rise`, `ra-up`, `ra-trace`, `ra-wide`), `RaHome` (cortină, rolă), `RaPacking` (cutii → europalet), `CountUp`, `ProductRibbon`, `RaBuild` (cadre legate de derulare) |
| **Animații pe ecran public / TV** | ⭐ `1-aprobate/04-pontaj-TV/` | 26 de animații scurte (`style.css` + `animations.js`) și mesajele calde aprobate (`messages.js`) |
| **Cifre care se rotesc / numără** | ⭐ FABRICA `creste-ui` · ⭐ site `CountUp.tsx` · extern **NumberFlow** (`7-externe/`) | NumberFlow = recomandarea pentru PinoHub și FABRICA |
| **Mișcare pe text, derulare, aranjare** | `7-externe/biblioteci/gsap@3.15.1/` | SplitText (rânduri din mască), ScrollTrigger (legat de derulare), Flip (grilă ↔ listă), DrawSVG, MorphSVG |
| **Animații fără React** (FABRICA, Pi, TV) | `7-externe/biblioteci/animejs@4.5.0/` · `motion@14.14.0/motion.js` | val pe grilă, cronologii, arcuri fizice |
| **Animațiile care merg doar pe site** (cutii → europalet, textura crud ↔ grunduit, profilul, pânza 3D, lupa, construcția) | `galerie-video/` + galeria → „Doar pe site” | înregistrate din bancul local al site-ului (build-ul din 05.11); codul în `1-aprobate/02-…/componente/` |
| **Fonturi** | `7-externe/fonturi/fonturi.css` | cele 6 fonturi ale noastre, locale, verificate pe diacritice; galeria → Externe → „Fonturile noastre” |
| **Iconițe animate** | `7-externe/iconite/lucide-animated@0f99209/` | Lucide Animated (React); 10 reproduse în galerie cu Motion vanilla |
| **Liste care se rearanjează** | `7-externe/biblioteci/auto-animate@0.11.0/` | adaugi, ștergi, sortezi, iar lista se mișcă singură |
| **Mai multe idei de mișcare** | `3-laborator-neales/animatii-A1-A8/` | A1 cortină, A2 titlu din mască, A3 derulare cu inerție, A4 secțiune fixată, A5 hover + cursor-punct, A6 galerie trasă, A7 poze din ceață, A8 literă care se lățește |
| **Hover** | ⭐ `03-S07-premium/…/RaSystem.tsx` | hover calm: zoom 1,035, card ridicat 2 px, umbră fină |
| | ⭐ `02-site-rafaeloartist-live/componente/` | `DrawLink` (subliniere desenată), `ArrowButton` (cercul alunecă și se rotește), `SiteHeader` (bară de sticlă, dropdown), `TextureLoupe` |
| | ⭐ `01-sticla-lichida-FABRICA/fabrica-input.css` | hover și apăsare pe carduri și butoane de sticlă |
| **Iconițe** | `5-iconite/lucide-fabrica/` · `7-externe/iconite/` | Lucide: cele 77 din FABRICA (fișiere) și setul complet (arhivă zip, ~2.490 SVG). Phosphor, Hugeicons, Lucide Animated: arhive zip + `galerie/` cu iconițele din comparație |
| **Culori** | ⭐ `01-…/sticla-lichida.md` §2 · ⭐ `02-…/tokens.json` · ⭐ `05-…/SISTEM.md` · `7-externe/biblioteci/radix-colors@3.0.0/` | aplicații (sticlă caldă + portocaliu), site, tipar; Radix = 12 trepte pe culoare, cu rol fix pe fiecare treaptă |
| **Curbe de mișcare, umbre, tokeni CSS** | `7-externe/biblioteci/open-props@1.7.23/` | `easings` (inclusiv spring cu `linear()`), `shadows`, `sizes`; se iau valori, nu tot pachetul |
| **Cifre de design și verificarea lor** | skill-ul `design-app` (copie în `6-reguli/`) | bugetul pe profiluri (admin, operator, TV, telefon, site, tipar), blocarea Tailwind/shadcn, cele 4 scripturi de verificare |
| **Efect de sticlă** | ⭐ `01-sticla-lichida-FABRICA/` · ⭐ `02-…/SiteHeader.tsx` | sticlă clară (blur ~12 px, muchia de sus mai luminoasă), nu lăptoasă |
| **Componente gata făcute** | `2-aplicatii-in-uz/pinohub/componente-ui/` | 46 de componente shadcn/Radix |
| **O bibliotecă externă: e bună? e sigură?** | `7-externe/CATALOG.md` · `7-externe/sterilizare/` | verdict, licență, activitate, vulnerabilități; unealta de verificat pentru biblioteci noi |
| **Alte pagini demo** | ⭐ `01-…/fabrica-panou-glass.html` · ⭐ `04-pontaj-TV/index.html` · `3-laborator-neales/*` · `4-respinse/*` | dublu-clic. Laboratorul merge mai bine servit: `python3 -m http.server 8794 --directory "<folder>"` |

---

## Ce e în fiecare folder

### 1-aprobate ⭐

| Folder | Verdictul lui Rafael | Sursa (originalul) |
|---|---|---|
| `01-sticla-lichida-FABRICA` | 16.11 👍 „vreau grafica exact cum mi-ai făcut în artifact”. Instalat în FABRICA | `~/fabrica/design/fabrica-panou-glass.html`, `~/fabrica/app/ui/input.css`, `~/fabrica/app/static/app.css`, skill `design-rafael/references/sticla-lichida.md` |
| `02-site-rafaeloartist-live` | 09.10 👍 designul live (Archivo lat, textură vie). 05.11 👍 adaosurile: header de sticlă, cutii → europalet, `RaMacro`, `RaProfile`. **Adaosurile sunt pe MAIN, nepublicate** | `~/Desktop/Dekstop/framer-website-rafaeloart/design/main-cod/` (fără `RaData.tsx` = date) |
| `03-S07-premium` | 29.10 👍 „îmi place mai mult stilul ăsta”. Pe 30.10 a decis totuși să rămână site-ul live | `…/framer-website-rafaeloart/design/componente/` |
| `04-pontaj-TV` | 👍 „bun, e ok”, apoi „mai premium, glossy, powerful colors but simple”; 21.10 👍 mesajele | `~/eleazar-audit-wt/scripts/pontaj-pi/kiosk/` (fără `config.js` și `app.js`) |
| `05-catalog-tipar-rafaelo` | 23.11 👍 „e ok totul” | `~/catalog-rafaelo-ro/v5/SISTEM.md` |

### 2-aplicatii-in-uz (infrastructură, fără verdict de stil)

| Folder | Ce e | Sursa |
|---|---|---|
| `pinohub` | `styles.css` (11 animații: `shimmer`, `skeleton-sweep`, `ken-burns`, `aurora-drift`…) + 46 de componente shadcn | `~/pinohub-business/src/` (identic în celelalte clone `pinohub-*`) |
| `eleazar` | `index.css` (7 animații), `tailwind.config.ts`, `App.css` | `~/eleazar-audit-wt/src/` |
| `rezervari-ahc` | `stiluri.css`: doar CSS-ul extras din pagină (sticlă `lg*`, `card3d`, `kenburns`, `sheen`) | `~/Applications/rezervari-ahc-web/index.html` |
| `pinoart-descrieri` | design system-ul descrierilor PinoArt + exemplul de descriere | `~/Downloads/pinoart-design-system*`, `~/pinoart-canvas-description.html` |

| Biblioteci npm în proiecte | PinoHub | Eleazar | FABRICA (local, fără CDN) |
|---|---|---|---|
| stil | Tailwind 4 + shadcn/Radix | Tailwind 3 + shadcn/Radix | Tailwind compilat local |
| animații | `motion`, `gsap`, `lottie-react`, `tw-animate-css` | `framer-motion`, `tailwindcss-animate`, `@formkit/auto-animate` | CSS + JS propriu |
| iconițe | `lucide-react` (+ `@phosphor-icons/react`, `react-icons` → de eliminat) | `lucide-react` | Lucide (`iconite.py`) |
| altele | `three` | `three` | ECharts, htmx, three, fontul Geist |

### 3-laborator-neales (arătate, nealese)

| Folder | Ce s-a întâmplat | Sursa |
|---|---|---|
| `animatii-A1-A8` | 27.10: laboratorul de mișcări. Rafael a ales „niciuna”, dar A1 (cortina) și A2 (titlul din mască) au intrat apoi în S07 Premium | `…/design/catalog-animatii/` |
| `atlas-17-stiluri` | 27.10: 17 stiluri (s01–s17). Din ele a ales S08, apoi S07 | `…/design/atlas-stiluri/publicare/` |
| `galerie-5-directii-03.11` | 03.11: Aurora Glass, Cinematic, Editorial, Lab, Soft. Niciuna aleasă; pe 05.11 a rămas la site-ul live | `…/design/lucru/galerie/` |

### 4-respinse (ce NU facem)

| Folder | Cuvintele lui Rafael | Sursa |
|---|---|---|
| `futurist-V1-V4-29.10` | „absolut toate sunt bullshit, nu au treabă cu eleganța și rafinamentul” | `…/design/futurist2/` |
| `apple-peste-S07-28.10` | „I don't like it” (regulile Apple rămân ca disciplină: o rază, spațiere egală, 3 formate de poză) | `…/design/arhiva/componente-apple-2026-10-30/` |
| `site-2030-material-room-05.11` | „nu are treabă ce este; trebuie clasic; nu așa” | `…/design/lucru/galerie/spine.html` |
| `heritage-bej-maro-09` | bej și maro respinse după ce le-a văzut | `~/rafaelo-export-plan/` |

### 5-iconite
`lucide-fabrica/*.svg` se pune direct în HTML sau ca `<img>`. Culoarea vine din `currentColor`, grosimea e 2. Setul complet e în `7-externe/iconite/lucide-static@1.85.0/lucide-static@1.85.0-svg.zip`.

### 6-reguli
- `design-rafael-SKILL.md` + `istoric-reactii.md`: gustul (lista verde și cea roșie, toate reacțiile, cu data);
- `design-app-SKILL.md` + `design-app-verificare.md`: cifrele și verificarea automată;
- `site-web-metoda-SKILL.md`: procedura pentru site-uri;
- `biblioteca-design-SKILL.md`: skill-ul care încarcă biblioteca.

Sunt copii; originalele sunt în `~/.claude/skills/`.

### 7-externe
Catalogul (`CATALOG.md`) are recomandarea pe context (site, React, FABRICA/Pi/TV), tabele cu versiune, licență, activitate și greutate, excluse cu motiv, și sursele. Copiile sunt verificate: amprentă sha512 față de npm, scanare de cod, manifest SHA-256 în `sterilizare/amprente-sha256.txt`. Nimic nu e instalat în proiecte.

Licențe de reținut:
- **GSAP**: „Standard No Charge” (Webflow); gratuit și comercial, dar nu e open-source.
- **React Bits** și **Animate UI**: MIT + Commons Clause, deci fără revânzare.
- **Remix Icon**: licență proprie.

`module-galerie.js` e generat de `sterilizare/construieste_module.py`. Împachetează NumberFlow și AutoAnimate (module ES) ca să meargă din `file://`.

## Întreținere

| Ce | Cum |
|---|---|
| Recopiezi 1–6 din proiecte | `bash actualizeaza.sh` (caută și chei; NU atinge `7-externe/`, galeria și `galerie-poze/`) |
| Verifici biblioteca dintr-o privire | `bash ~/.claude/skills/biblioteca-design/scripts/stare.sh` |
| Verifici galeria în Chrome (erori, poze, telefon) | `~/pino-marketing/venv/bin/python -I ~/.claude/skills/biblioteca-design/scripts/verifica_galerie.py` |
| Verifici o bibliotecă externă nouă | `bash ~/.claude/skills/biblioteca-design/scripts/sterilizeaza.sh <repo-uri.txt> <pachete-npm.txt>` |
| Verifici că externele n-au fost modificate | `cd 7-externe && shasum -a 256 -c sterilizare/amprente-sha256.txt` |

**Galeria e făcută de mână.** Când se schimbă o animație aprobată, schimbi și placa ei. CSS-ul fiecărei secțiuni e copiat din sursa scrisă sub placă. Desenele de pontaj se citesc direct din `1-aprobate/04-pontaj-TV/animations.js`. „Mod ușor” sare la starea finală, fără blur, iar animațiile care nu se văd stau pe pauză.

## Ce NU e aici, intenționat
- cheile și fișierele de configurare cu chei (`config.js`, `.env`); `actualizeaza.sh` caută și șterge orice copie suspectă;
- datele de business (`RaData.tsx`, prețuri, clienți);
- pozele mari: paginile din `3-` și `4-` care trimit la poze din proiect le arată doar dacă deschizi originalul;
- conținut de la terți care dă instrucțiuni agenților (skill-uri AI găsite pe GitHub): se citește doar ca date, după sterilizare.
