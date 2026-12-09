# Catalog Rafaelo Art 2026 — v5: sistemul strict (cererea lui Rafael din 21.11.2026)

> „Vreau un catalog profesional cu toate produsele mele. Stilul să fie premium; glossy, cu respectare radius peste tot la fel; 3 fonturi maxim și 3 dimensiuni de text.
> Tot catalogul conține maxim 3 culori (face excepție coperta). Folosim cele mai premium SVG, poți folosi și Blender și Higgsfield. Pozele trebuie să pară cât mai reale
> și premium; dacă nu sunt, generezi până când este; ai grijă la structură; la textură să se potrivească și la lemn. Ai grijă ca pozele să fie maxim 3 dimensiuni.
> MARE ATENȚIE! Coperta trebuie să fie luxury și premium, într-un stil artistic și convingător, cu logo în față. Trebuie să fie o copertă plină de suflet, exact pentru clienții noștri.”

v4 (catalogul 2025 păstrat ca design) a fost respins pe 21.11: „Nu e ok.” Regulile de mai jos sunt cele care contează acum și se verifică automat cu `python3 v5/audit.py`.

| Regula | Cum e respectată |
|---|---|
| maximum 3 fonturi | 2: Playfair Display (titluri), Inter (text). TTF statice în `v5/fonts/` |
| 3 mărimi de text | `--t1` 34 pt (titluri), `--t2` 13 pt (subtitluri, texte de prezentare), `--t3` 8,5 pt (tot restul). Nicio altă mărime, nici pe copertă |
| maximum 3 culori | negru `#000000` (K 100), roșu `#D51224` (C10 M100 Y90 K0), crem `#EBE1CC` (C8 M10 Y22 K2) + albul hârtiei. Fotografiile și mostrele de vopsea sunt conținut. Coperta 1 și 4 (excepția): alb, cu fotografia tușelor de vopsea în 8 culori |
| aceeași rază | `--r` = 4 mm pe orice cutie, pastilă, tabel, mostră |
| maximum 3 formate de poză | L 186 × 124 mm, M 90 × 124 mm, S 42 × 42 mm (clasele `.fL .fM .fS`). Mostrele de culoare au toate 28 × 11 mm |
| poze reale și premium | toate cele 10 pânze: generate după macro-ul real al fiecăreia (dos + față, pene, capse), aduse pe ACELAȘI fundal crem cu `pregateste.py` (umbra păstrată). Șevalete, role, rotunde, Canvas Pad, rame, bare: fotografii reale, decupate pe același crem |
| SVG | pictogramele fișelor tehnice și secțiunile celor 5 profile (la scară) sunt desenate vectorial, doar în culorile catalogului |
| copertă | **din 23.11** („e ok totul, dar schimbă coperta; vreau să fie imagine simplă cu pete de culori și brush strokes”): fond alb, sigla sus (78 mm), „Materiale pentru artă”, deviza, apoi o fotografie reală cu 8 tușe groase de vopsea și picături (galben → verde); coperta 4: aceleași tușe culcate, jos, sub contact. Făcută cu `coperta_foto.py` din `foto-coperta/tuse-seedream.png`. Coperta vișinie (21–23.11) a fost înlocuită; fișierele ei au rămas în `img/coperta-final.jpg` |
| toate produsele | 40 de pagini: despre, cuprins, 10 pânze (+ tabel, + „cum e făcută”), rotunde și ovale, 5 profile, 10 role, 5 șevalete, 2 rame, 3 Canvas Pad, Amsterdam (formate, seturi, 102 nuanțe, medii), Maimeri Acrilico 29, Polycolor 52, Boesner 31, medii Maimeri, noutăți Royal Talens |

## Fișiere
`gen.py` (pagini), `stil.css` (sistemul), `pregateste.py` (fundal crem exact + copertele vechi), `coperta_foto.py` (coperta nouă: hârtia → alb exact, culorile aduse în gama de tipar), `audit.py` (verifică regulile), `vezi.py` (redă câteva pagini pe o planșă),
`foto_noi.py` + `retus_boesner.py` + `retus_in.py` (fotografiile din 23.11), `pagina.py` (pagina de prezentare), `culori.json` (hex → CMYK pentru tipar). Ieșiri în `out/`.
```
python3 -I v5/gen.py && python3 v5/audit.py                 # HTML + verificarea regulilor
python3 v3/unelte/render.py v5/out/catalog.html --dpi 110    # PDF de ecran + PNG
python3 -I v5/gen.py tipar && python3 v3/unelte/render.py v5/out/catalog-tipar.html --dpi 30
python3 v3/tipar/cmyk.py v5/out/catalog-tipar.pdf v5/out/catalog-tipar-cmyk.pdf --culori v5/culori.json && python3 v3/tipar/preflight.py v5/out/catalog-tipar-cmyk.pdf
```

## Ce nu s-a putut face
- Higgsfield (23.11): Rafael a pus 100 de credite; după trei runde au rămas 69,25. Șevaletul „Junior” are tot poza mică din 2025 (format S), ramele au poze de atelier: se pot reface, dar nu le-a cerut.
- **Fotografiile de la pag. 3, 4 și 18 – runda a treia din 23.11** (`foto_noi.py`). Cerințele lui Rafael, în ordine: „fă-le mai profesionale, poți pune și eticheta Rafaelo; la cuprins și culorile Amsterdam și Boesner; păstrează pozele de referință când le editezi”, apoi „și mai profi… să fie profesionale, dar să nu pară generate cu AI”.
  - Ce a mers: decorul din fotografia lui reală (perete alb, masă acoperită cu pânză bej, lumină naturală din stânga-sus), obiecte rezemate de perete, lemn mat și palid, cute în pânză; fotografiile stau în carduri, cu decorul lor (nu se mai topesc în pagina crem). Variantele pe hârtie crem fără orizont arătau „generate” (prea netede, prea saturate).
  - pag. 18 `img/deschidere-sasiuri-lat.jpg`: **fotografia reală** cu cele cinci colțuri (`general_5-colturi_site-1600.jpg`). Singurele intervenții: marginea plăcii albe din colțul stânga-sus acoperită cu peretele de alături (`foto-noi/ref/sasiuri-real-curat.jpg`), cadrul lărgit pe margini prin „outpaint” (`foto-noi/sasiuri-real-largit.png`), niveluri. Obiectele sunt pixelii fotografiei.
  - pag. 4 `img/deschidere-panze-eticheta.jpg` (din `foto-noi/panze-real-2.png`, `gpt_image_2_6` 4K „high”): pânză PROFESIONAL și pânză STUDIO cu eticheta reală + o pânză din dos, rezemate de perete.
  - pag. 3 `img/cuprins-familie.jpg` (din `foto-noi/cuprins-real-2.png`): pânză STUDIO cu etichetă, pânză din dos, pânză rotundă, trei colțuri de șasiu, două role, borcan Amsterdam 399 + tuburi 315 / 268 / 570, tuburi boesner 620 / 506 / 406.
  - retușuri locale, fără regenerare: `retus_boesner.py` (sigla „boesner” ieșise deformată; înlocuită cu banda verde reală din fotografia oficială a tubului), `retus_in.py` („Fabricat în România”: căciula lui î pe cele trei etichete).
  - rundele înlocuite au rămas ca JPEG în `foto-noi/` (`cuprins*.jpg`, `panze-grup.jpg`, `panze-eticheta.jpg`, `sasiuri-a/b/c.jpg`).
  - de verificat la orice reluare: două pene plate pe colț (în L), capse doar pe dos, îmbinări la 45°; textul etichetei Rafaelo; siglele Amsterdam și boesner; codurile de nuanță să existe în `v3/date/culori.json`.
- PDF-urile finale (ecran și tipar CMYK) au fost refăcute pe 23.11 la 14:50, cu fotografiile din runda a treia; stau în `v5/out/` și, copiate, în iCloud `documente/2026-11-23 …`. Tipar: fără erori, un avertisment (28 de imagini sub 250 dpi).
- **Decupaje (23.11, Rafael: „se vede nașpa cum a fost decupat și a rămas puțin de alb”):**
  - pag. 19, „Cinci colțuri”: fotografia reală întreagă, tăiată pătrat (`img/colturi-real-patrat.jpg`), în locul decupajului cu resturi din perete;
  - pag. 26, șevaletul Junior: decupat din nou cu `decupat_alb(..., total=True)` (iese și albul dintre picioare, conturul e curățat de alb) → `img/c/sev-junior.png`;
  - pag. 31, 37, 38, 39: produsele producătorilor (Amsterdam, Maimeri, Van Gogh, Sakura) NU se mai decupează: `pe_alb()` le lasă pe alb, tăiate la produs, fără resturile de text din sursă, pe card alb (`.fS.alb`) → `img/p/*.jpg`. Borcanul Amsterdam de 500 ml vine acum din `img/studio/ams-500-curat.jpg` (fără banda roșie din spate);
  - `audit.py` are o regulă nouă: niciun decupaj cu peste 12 % contur alb și niciun produs de producător decupat.
- **Contact (25.11, de la Rafael):** „Relații clienți: 0766 420 578 | 0742 021 074”, site-uri www.rafaeloartist.ro + www.rafaeloart.com (cel din catalogul 2025, cerut să rămână). În subsolul fiecărei pagini (`CONTACT` din `gen.py`) și pe coperta 4. Verificat pe 25.11: rafaeloartist.ro se deschide („Rafaelo Art”), rafaeloart.com arată doar „Coming Soon” — semnalat lui Rafael, decizia e a lui. Telefonul vechi (+40 735 695 235) a ieșit.
- **Pachetul de tipar (25.11):** iCloud `documente/2026-11-25 Catalog Rafaelo Art 2026 - pentru tipografie/`: PDF-ul de tipar (CMYK FOGRA39, bleed 3 mm, TrimBox/BleedBox), același cu semne de tăiere (`v3/tipar/semne.py`, pagina 230 × 317 mm), PDF-ul de ecran, fișa pentru tipografie (`v5/fisa_tipografie.py`, cifrele vin din preflight) și raportul de verificare. Tipar: fără erori; 22 de imagini sub 250 dpi (cea mai slabă 130 dpi, pag. 38); cerneală cel mult 314 % (limită 320 %); transparență vie (sigla și decupajele) → flux PDF/X-4, nu X-1a; albul copertei măsurat: 0 % cerneală. Diferența de culoare ecran → tipar pe zone plate, pag. 1–4: ΔE mediu 0,24 (`v5/out/compara/`). Neverificat cu RIP-ul unei tipografii.
- Blender: randarea cu cele cinci profile (`v5/blender/profile.py`) a fost respinsă de Rafael pe 23.11 („nu e ok”) și scoasă din pag. 18. Barele de șasiu nu se mai randează 3D.
- „Glossy” ține de finisajul tiparului: copertă laminată lucios (eventual UV selectiv pe siglă) — de cerut tipografiei.
- Sigla are 809 px (pe copertă e la 78 mm ≈ 263 dpi): pentru mai mare trebuie fișierul vectorial.
- Fotografia de pe copertă are 2368 × 1776 px: pe coperta 1 iese la 259 dpi, pe coperta 4 la 266 dpi. Mai mare de atât nu se poate fără o fotografie nouă.
- Prima încercare de copertă nouă (tușe desenate prin program, `coperta_pete.py`) arăta artificial la mărire și a fost abandonată.
