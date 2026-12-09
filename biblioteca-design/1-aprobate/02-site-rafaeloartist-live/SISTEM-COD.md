# Sistemul site-ului în cod: documentație de lucru

> Pentru oricine lucrează pe site (om sau model). Se citește **după** `CLAUDE.md` și înaintea oricărei modificări.
> Stare: 8 octombrie 2026, proiectul COPIE `xUjoSmJZMotpOjHrrXqq`. Nimic nu e publicat.

## 0. Regulile care nu se negociază
- **Doar copia, nimic publicat:** orice modificare e un script `schimbari/NNN-*.js` rulat cu `python3 schimbari/aplica.py`. Regula vine din `CLAUDE.md`.
- **Doar fapte confirmate:** faptele despre firmă vin numai din `seo/fapte-firma.md` (✅). Specificațiile de produs sunt cele de pe site, ⏳ până confirmă Rafael. Diferențele găsite sunt în `design/date/DE-CONFIRMAT.md`.
- **Stilul (v4.0, S08 · Fișă tehnică, 28 oct):** Space Grotesk + JetBrains Mono, fond #ECECEA, panouri albe, cerneală #111111, accent #EB6A1C doar pentru acțiuni. Mărimi 12/13/17/22/40 + XL. Fără umbre sau sticlă; singurul gradient e grila milimetrică. Detaliile sunt în `design/REGULI-AFISARE.md` (v4.0) și §6e.
- **SEO:** un singur H1 pe pagină, egal cu cel din `seo/arhitectura.json`. Fără tab-uri sau acordeoane pentru conținutul important (regula B8). Regulile sunt în `seo/REGULI-SEO.md`.
- **Fotografii:** reale, fără stoc, fără oameni fără acord scris. **Excepție (Rafael, 28 oct):** imagini de PRODUS făcute cu Higgsfield, doar cu poza reală ca referință, verificate față de produs (profil, colțuri, culoare, țesătură); marcarea lor pe pagină e propunerea mea, de confirmat.
- **Totul se verifică înainte de raport:** vezi §8. O pagină e „gata” abia după captura de pe desktop și de pe telefon a paginii **pe care o deschide Rafael**.

## 1. Harta site-ului
Fiecare pagină are aceeași structură: **Header** (componenta Framer `KYGdD813v`, sticky) + **pagina în cod** + **Footer** (`xcqWYbrdI`). Excepție: Contact păstrează formularul Framer real între cele două părți în cod.

| Adresă | ID pagină Framer | Componenta în cod | H1 |
|---|---|---|---|
| `/` | `augiA20Il` | `RaHome` | Stretched canvas and stretcher bars, made in Romania |
| `/blog/stretched-canvas/our-products` (CMS „m”) | `qfqCrAMRU` | `RaLinePage line="all"` (hub) | Our products |
| `/stretched-canvas` | `CI2nI6_Ar` | `RaLinePage line="stretched-canvas"` | Wholesale stretched canvas |
| `/stretched-canvasss` (duplicat, noindex) | `nXsljnxDE` | `RaLinePage line="stretched-canvas"` | același |
| `/stretched-canvas/{slug}` (CMS „Canvases”, 10) | `XAJIijydB` | `RaProductPage line="stretched-canvas"` + slug din CMS | numele produsului + descriere |
| `/stretcher-bars` (CMS „blog”) | `Y02ll4EvC` | `RaLinePage line="stretcher-bars"` | Stretcher bars for canvas: profiles and sizes |
| `/canvas-fabric` | `x2PTl6Q7_` | `RaLinePage line="canvas-fabric"` | Canvas fabric rolls: cotton and linen |
| `/canvas-fabric/{slug}` (CMS „Rolls”, 10) | `KgxPv6zRR` | `RaProductPage line="canvas-fabric"` | numele rolei + descriere |
| `/canvas-pads` | `a4ncwhQdq` | `RaLinePage line="canvas-pads"` | Canvas pads in cotton and linen, A3 to A5 |
| `/ovals` | `mJzuLAe83` | `RaLinePage line="ovals"` | Round and oval stretched canvas |
| `/frames-easels` | `ZSKP52lfl` | `RaLinePage line="frames-easels"` | Wooden frames and artist easels |
| `/about` | `NcK9hlssR` | `RaAbout` | About Rafaelo Art |
| `/contact` | `s8na8X1Eu` | `RaContact part="intro"` + formularul Framer + `RaContact part="legal"` | Request a quote |
| `/404` (noindex) | `B5XatqOod` | `RaNotFound` | Page not found |

## 2. Componentele (`design/componente/`)
| Fișier | Ce face |
|---|---|
| `RaSystem.tsx` | **Baza**, folosită de toate:<br>• CSS-ul comun (`RA_CSS`, clase `ra-*`, variabile pe `.ra`, `@container`);<br>• `Button`;<br>• `RaLink` (navigarea);<br>• `Pic` (imagini încadrate corect);<br>• `ProfileDrawing` (profil SVG la scară);<br>• `im` / `srcSet` / `fit` |
| `RaData.tsx` | **Generat, nu se editează.** Conține toate datele (`RA_DATA`) din `design/date/produse.json` |
| `RaHome.tsx` | Acasă:<br>• hero;<br>• banda de linii (X6), care devine listă fixă pe telefon și în editor;<br>• cardurile de linii;<br>• cifrele (A7);<br>• fabrica cu parallax (A4);<br>• lupa (X5);<br>• cererea de mostre |
| `RaLinePage.tsx` | Pagina de linie (C3) și hub-ul (`line="all"`):<br>• antet cu fapte;<br>• filtre;<br>• carduri (spre paginile de produs la pânze și role);<br>• tabel de comparație;<br>• bloc de mostre sau ofertă (PP2);<br>• celelalte linii |
| `RaProductPage.tsx` | Pagina de produs v2 (PP1 + PP4 + PP2 + PP6, analiza în `design/metoda/cercetare/M5-*`):<br>• macro cu lupă, mostrele variantelor, selector de profil sau lățime;<br>• „Material”;<br>• profilul la scară;<br>• date tehnice;<br>• mostre;<br>• comparație;<br>• bara de jos pe telefon |
| `RaAbout.tsx` | About (AB1): rezumat ✅ → istoria „Our story” (doar repere ✅: 2010, marca OSIM, azi ~30 de oameni / 6 linii) → turul fabricii în 5 pași, cu fotografii mari, alternând stânga/dreapta (pe telefon, pe toată lățimea) → datele firmei (fără data repetată) → CTA |
| `RaContact.tsx` | Contact (CT1), cu `part="intro"` (H1, motive) și `part="legal"` (date UE ✅) |
| `RaNotFound.tsx` | 404 cu acțiuni și legăturile spre linii |
| `SiteHeader.tsx` | Meniul M2:<br>• logo întreg, decupat exact pe desen;<br>• panoul Products cu 6 plăci;<br>• sertar pe telefon;<br>• „Request samples” |
| `SiteFooter.tsx` | Subsolul F2: 4 coloane și linia legală; pe telefon, acordeoane native |
| `ArrowButton`, `DrawLink`, `CountUp`, `TextureLoupe`, `ProductRibbon` | Componentele din etapa precedentă. **Nu se mai folosesc** pe pagini; au rămas în proiect |

**Urcarea în Framer:** `python3 schimbari/aplica.py schimbari/103-sistem-ra.js` urcă toate fișierele, în ordinea dependențelor. Verificarea de tip din Framer e izolată (nu vede `./X.tsx`), așa că scriptul verifică fiecare fișier lipit cu dependențele lui. Orice eroare oprește urcarea.

## 3. Datele (o singură sursă)
`design/date/construieste_date.py` → `design/date/produse.json` → `design/componente/RaData.tsx` (+ `design/date/DE-CONFIRMAT.md`, `design/date/trim-cache.json`).
- Conținutul vine **doar** de pe paginile copiei (extras în `audit/produse-continut-copie.json`) și din `fapte-firma.md`.
- La contradicții, ordinea surselor e: fișa tehnică cu cod > acordeonul > textul de prezentare > titlul. Fiecare diferență intră în `DE-CONFIRMAT.md`.
- Cifra oz/yd² se calculează din gsm (÷ 33,906).
- Imaginile au:
  - `fit`: `cover` pentru fotografii și texturi, `contain` pentru decupaje, desene și poze cu cote (după clasa din `audit/imagini-inventar.json`, nu după extensie);
  - la `contain`, și `trim`: zona reală a produsului.
- Textele paginilor About, Contact și 404 stau în `PAGES`.

**Cum schimbi un produs sau o specificație:**
1. Editezi `construieste_date.py`.
2. `python3 design/date/construieste_date.py`.
3. Rulezi 103.
4. Faci capturi.

**Produs nou de pânză sau rolă:**
1. Îl adaugi în date.
2. Rulezi din nou `schimbari/108b-cms-produse-articole.js`, care adaugă doar articolele lipsă.
3. Rulezi 103.

**Linie nouă sau pagină nouă:**
1. O treci întâi în `seo/arhitectura.json` (regula B1).
2. Adaugi ID-ul paginii în `RA_PAGES` din `RaSystem.tsx`, altfel link-ul spre ea nu merge.

## 4. Navigarea (de ce nu se folosesc ancore simple)
În Preview-ul Framer, o ancoră `<a href>` reîncarcă pagina și dă 404. **Orice link intern trece prin `RaLink`.** El folosește `Link` din `framer`, cu formatul văzut în codul compilat al site-ului live:
- pagină statică: `{ webPageId }`;
- pagină CMS: `{ webPageId, pathVariables: { <ID câmp Slug>: slug } }`.

| Colecție | Pagină | ID câmp Slug |
|---|---|---|
| Canvases | `XAJIijydB` | `o4EuNFaxh` |
| Rolls | `KgxPv6zRR` | `GHy6ZVML3` |
| m (hub) | `qfqCrAMRU` | `kdS4CudLQ` |
| blog (stretcher bars) | `Y02ll4EvC` | `PGlL7Mi5x` |

**Fluxul produs → cerere = LISTA DE MOSTRE** (ca un coș, fără prețuri; tiparul cel mai puternic din cercetarea M7):
- **Adăugare:**
  - pe pagina de produs, „+ Add to sample list” ține minte produsul cu profilul sau lățimea aleasă;
  - aceeași acțiune există pe cardurile de la blocuri și ovale;
  - orice link spre `/contact?…&product=…` (ex. „Request samples”) adaugă și el produsul.
- **Păstrare:** lista stă 30 de zile în browser (`localStorage`, maximum 12 produse). Motivul (samples/quote) stă 6 ore în tab (`sessionStorage`).
- **Meniu:** butonul arată numărul („Request samples · 3”, pe telefon „Samples · 3”).
- **Pe Contact** (`RaContact`, `SampleList`):
  - lista apare cu „Change” (înapoi la produs) și „Remove”;
  - Reason și mesajul („I would like samples of: - … Quantities: ”) se pun în formularul Framer, dar se rescriu doar dacă vizitatorul n-a scris altceva;
  - după trimiterea formularului, lista se golește.
- **Câmpurile Framer:** `Reason` (select), `Name`, `Email`, `Message`.
- **Testat** în bancul local (`lista.mjs`, `flux.mjs`). Trimiterea reală se verifică în Preview.
- **Funcții în `RaSystem`:** `useSamples`, `addSample`, `removeSample`, `AddSample`, `readReason`. `RaLink` folosește `onClickCapture`.

## 5. Imaginile și încadrarea („totul fit, nimic tăiat”)
- **`Pic`** pune o imagine într-un cadru `.ra-media` cu raport fix:
  - fotografiile umplu cadrul;
  - decupajele se scalează după `trim`, ca produsul să umple cadrul cu o margine de 7%, fără tăiere, în orice raport (1:1, 4:3, 4:5).
- **Pozele macro corectate (9 oct, scriptul 124):** cele 10 macro-uri de pânză erau subexpuse și reci. Le-am corectat cinstit, doar balans de alb și expunere, cu referința în zona grunduită: grundul alb ajunge la ~(232,231,226); la pânza neagră se scoate doar dominanta de culoare. Originalele rămân neatinse în CMS.
  - Fișierele: `design/poze/corectate/*-wb.jpg` + `raport-corectie.json` (câștigul pe fiecare canal, înainte / după).
  - Maparea original → corectat: `design/date/poze-corectate.json`; `construieste_date.py` o aplică la generare (`img()`).
  - **Scriptul 125:** aceleași poze, recodate ca JPEG la calitatea 82, ca originalele (~80); fișierele sunt în `design/poze/corectate-q82/`. La q92, CDN-ul făcea AVIF cu 28% mai grele. Acum totalul celor 10 la 1024 px e 2,27 MB, față de 2,07 MB la originale (+10%, cât costă poza mai luminoasă). Maparea q92 veche: `poze-corectate-q92.json`.
  - **Atenție la CDN:** imediat după urcare, Framer livrează WebP și generează AVIF-ul în fundal, treaptă cu treaptă, în câteva minute. Greutatea se măsoară abia după ce toate treptele (256/512/1024/2048) răspund `image/avif`.
- **Logo-ul:** PNG-ul are 1080 px, iar desenul ocupă banda 809×472 de la (135, 304). Se afișează exact acea bandă, la 56 px pe desktop și 44 px pe telefon (`--lh` în `SiteHeader`).
- **Mărimi (regula din 8 oct seara):**
  - **CDN-ul Framer micșorează după latura LUNGĂ.** `scale-down-to=1024` pe o poză 1536×2048 dă 768×1024. Un `srcset` cu „1024w” mințea browserul și pozele verticale ieșeau neclare.
  - **AVIF doar pe treptele standard:** CDN-ul dă AVIF numai pe 256, 512, 1024, 2048 și pe original. Orice altă valoare (ex. 1280, 1535) vine WebP, cu 30–40% mai grea (testat pe 8 oct).
  - Acum `RA_DIMS` (generat în RaData, din `design/date/dim-cache.json`) are dimensiunile reale ale celor 48 de poze. `srcSet` cere doar treptele standard, dar scrie lățimea REALĂ primită (ex. o poză verticală: `?scale-down-to=1024 768w`), iar `im(src, lățime)` alege cea mai mică treaptă suficientă.
  - **`sizes` = lățimea CADRULUI** pe fiecare ecran, măsurată în bancul local (ex. miniatura din listă e 112 px pe telefon, nu 100vw).
  - La `cover`, dacă poza e mai lată decât cadrul, se înmulțește automat cu cât se mărește (`Pic`, `coverSizes`): macro 4:3 în cadru pătrat ×1,33; bannerul de acasă pe telefon ×2,52. La decupaje se înmulțește cu mărirea din `trim`.
  - Imaginile leneșe au `sizes="auto, …"`: browserele noi iau lățimea reală. **Doar** la imaginile cu lățime și înălțime fixate din CSS: „auto” pune din oficiu `contain: size` (300×150), iar la decupaje (`height:auto`) poza ieșea din cadru. Bugul a fost prins la blocuri pe 8 oct; `Pic` nu mai pune „auto” la decupaje și le dă `aspect-ratio`.
  - **Plafon 2×:** `capDpr()` adaugă în `sizes` o intrare `(min-resolution: 2.5dppx) calc(… * 0.67)`. Telefoanele 3× primesc poze pentru 2×: la fel de clare, aproape jumătate din greutate.
  - Lupa de pe acasă încarcă poza mare abia la prima atingere.
  - Unele produse au originalul de doar 1080 px. Peste atât nu se poate cere, e nevoie de o poză mai mare.
- **Diagramele de profil** sunt SVG la aceeași scară (V-E5), cu cotele în text.
- **Nu se fac recolorări** de produs și **nu se folosesc** imagini generate.

## 6. Stilul (clase și reguli de layout)
- **Rădăcina** fiecărei pagini în cod e `.ra` (`container-type:inline-size`). Pragurile de 1100 și 810 px sunt `@container`, deci corecte și în editor.
- **Clase de bază:**
  - structură: `ra-wrap` (1296 px cu margini 48/32/16), `ra-sec`, `ra-sec--alt` (Surface 2);
  - text: `ra-d` (40 px), `ra-lead`, `ra-muted`;
  - acțiuni: `ra-btn--primary` (accent cu text Ink), `ra-btn--ghost`, `ra-link` (#B4470C);
  - conținut: `ra-card`, `ra-cards`, `ra-spec` (`--one` pentru o coloană), `ra-tablewrap` / `ra-table`, `ra-chip`, `ra-tag`, `ra-media` (+ `ra-ar-1` / `ra-ar-43` / `ra-ar-45`).
- **Animații:** în editor și la randarea pe server sunt oprite (`useIsStaticRenderer`), la fel la „reduced motion”.
- **Desen:** fără shadow (doar `outline`) și fără gradient (excepție: masca benzii în mișcare).

## 6b. Telefon și tabletă (verificate pe 8 oct, pe toate paginile)
Pragurile: **tabletă ≤ 1100 px**, **telefon ≤ 809.98 px** (`@container`, deci identic în editor și pe site).
- **Butoane:** pe telefon, `.ra-actions` devine coloană, iar butoanele au toată lățimea (text stânga, săgeată dreapta).
- **Filtre (chips):** pe telefon se așază pe mai multe rânduri. Nimic nu derulează lateral.
- **Tabele de comparație:** pe telefon fiecare rând devine o fișă (`tr` = grilă cu 2 coloane), iar eticheta coloanei vine din `data-label` (`td::before`). Antetul rămâne doar pentru cititoarele de ecran.
- **Lista de produse:** pe telefon cardul devine compact (miniatură 112 px + `ra-pcard__line`: „250 gsm · Medium · 2 × 4 cm”). Fișa tehnică și cifra mare dispar.
- **Pagina de produs (PDP):**
  - tableta e pe o coloană, iar galeria are toată lățimea;
  - pe telefon, mostrele sunt în grilă de 5, iar opțiunile (profil sau lățime) sunt pe **2 coloane**, ca „1.7 × 3.5 cm” să aibă aer;
  - bara de comandă lipită jos apare doar după ce butoanele principale ies din ecran.
- **Acasă:** pe telefon și în editor, banda în mișcare devine listă statică (`ra-rib--static`).
- **Meniul:** logo 44 px pe telefon. Miniaturile din meniu folosesc `Pic`.
- **Texte care nu se rup urât:**
  - măsurile au spațiu fix (NBSP) direct în date: `nb()` din `construieste_date.py`, fără câmpurile `src`, `alt`, `url`, `slug` și `seo_*`;
  - **`<Nw t={…} />`** (RaSystem) ține întregi bucățile scurte dintre „ · ” și cuvintele cu cratimă („finger-jointed”), fără caractere invizibile în text;
  - săgeata din link-uri e lipită de ultimul cuvânt („See all products →”).
- **Diagramele SVG** au loc pentru cote în dreapta (`padR`), ca etichetele să nu fie tăiate.
- **Contact:** stiva-rădăcină are gap 0 (ca restul paginilor). Pe desktop, cardul formularului are 736 px și e aliniat la coloana `.ra-wrap` (scripturile 121–123).

## 7. Formularul de contact (Framer, real)
Formularul `VxX3iI73A` are `htmlTag="form"` și buton legat (`OsyPfUw9q`, componenta „Form Button” `gLFqfIsyO`).
- **Câmpuri, în aceeași ordine pe toate breakpoint-urile:** Reason (select: Samples, Quote, Private label, Documents, Other), Name, Email (tip `email`), Message. Toate sunt pe Inter 17 px, alb, cu contur Line strong și rază 12.
- **Butonul:** varianta principală e `MHRve3MAX` (accent, „Send request”), cu hover `BCXUiTqq3`, Loading, Disabled, Success („Thank you. We will get back to you.”) și Error.
- **Atenție la breakpoint-uri:** formularul vechi avea câmpuri diferite ascunse pe fiecare breakpoint. Orice câmp nou se verifică pe Desktop, Tablet (`gH6MeWMIz…`) și Phone (`XQN643b4h…`).
- **Destinația mesajelor** se setează în Framer (setările formularului). Nu am putut s-o verific de aici.

## 6c. Fluiditate (8 oct seara)
- **Fără JavaScript la derulare:** parallax-ul de pe acasă e CSS (`animation-timeline: view()`). Unde browserul nu îl are, poza stă pe loc.
- **Pe telefon, pozele cu lupă nu mai blochează derularea** (`touch-action: pan-y`, nu `none`):
  - glisarea în sus/jos derulează pagina;
  - atingerea sau glisarea în lateral mută lupa;
  - dacă browserul preia derularea, lupa dispare (`pointercancel`).
- **Răspuns la atingere:** butoanele, filtrele și opțiunile se apasă vizibil (`scale(.97)`), fără flash albastru (`tap-highlight` transparent) și fără întârziere la dublu-tap (`touch-action: manipulation`).
- **Ancore:** derularea e lină (`scroll-behavior: smooth`), cu excepția modului „reduced motion”.
- **Fără cadre goale la încărcare:** fiecare poză are culoarea ei dominantă (`RA_COLS` în RaData, `tone(src)`) ca fundal cât timp se încarcă.
- **Vizualizator pe tot ecranul** (pagina de produs): butonul ⤢ din colțul pozei deschide un `<dialog>` nativ.
  - Glisare cu scroll-snap, săgeți pe tastatură, butoane pe desktop.
  - Esc închide; focusul și fundalul inert le face browserul.
  - Pozele sunt întregi (contain), plafonate la 2× pe telefon.
- **Categorii:**
  - pe filtre apare numărul de produse („Cotton 6”);
  - pe telefon, bara „Request samples” e lipită jos după ce butoanele din antet ies din ecran;
  - tot pe telefon, filtrele nu mai stau lipite sus, ca să rămână ecran pentru produse.
- **Filtre animate:** la schimbarea filtrului, cardurile se rearanjează lin. E nativ (View Transitions + `flushSync`), cu un `view-transition-name` unic pe card; fără suport sau la „reduced motion” schimbarea e instantă.
- **Unități:** în Technical data există comutatorul cm / inch (m → yd), doar pentru afișare. Alegerea se ține minte între pagini (`localStorage`).
- **Biblioteci:** nu e nevoie de niciuna nouă; vezi `design/metoda/cercetare/M6-biblioteci-design-efecte.md`.
  - Motion e deja în Framer.
  - Vizualizatorul, caruselul și ferestrele sunt native.
  - Rezervă, dacă e nevoie de zoom cu două degete în vizualizator: yet-another-react-lightbox (MIT, ~17 KB, încărcat la cerere), de testat întâi pe copie.
- **Apariție discretă la derulare:** cardurile, pașii din About și liniile urcă 24 px când intră în ecran.
  - E CSS, fără JavaScript, și folosește doar `translate`, nu opacitatea: nimic nu dispare.
  - Se oprește la „reduced motion”.

## 6d. Direcția futuristă v3 (9 oct; alegerea lui Rafael: C1 · FX4 · FX6 · FX8 · T1–T6, T8–T11, T13)
Regulile sunt în `REGULI-AFISARE.md` v3.0; demo-urile și referințele, în `design/metoda/catalog-futurist/`.
- **Litere:**
  - Archivo variabil (Google Fonts, `@import` în `RA_CSS`) pentru `ra-d` (40 px, lățime 112);
  - `ra-xl` (56–232 px) doar pentru cuvintele-semnătură;
  - `ra-tex` = litere umplute cu textura reală (T4);
  - `ra-kin` = se lățesc la derulare (FX4, CSS `animation-timeline: view()`).
- **`RaModel3D.tsx` → `CanvasModel` (9 oct, înlocuiește `Canvas3D` pe acasă și în configurator):** model three.js 0.169.0 (încărcat leneș de pe jsDelivr, ~171 KB gzip, după `load` și în timp mort), construit din dimensiunile reale.
  - **Piesele:** fața și laturile, cu muchii rotunjite; banda îndoită pe spate, cu pliuri și capse paralele la 6,5 cm; rama de brad cu îmbinări la 45°; penele în trepte; pânza crudă; bara de mijloc de la 90 cm (de confirmat).
  - **Texturile se calculează în browser din poza macro reală:** culoare cu balansul de alb corectat + hartă de relief, la ~1,5 cm pe bucată. Nu sunt imagini generate.
    - din macro se păstrează doar țesătura (filtru trece-sus), iar bucata e făcută fără cusături și se repetă normal, nu în oglindă; altfel apar dungi regulate pe față;
    - **culoarea spatelui** (pânza crudă) = `back_tint` din date: raportul crud / grunduit măsurat de `construieste_date.py` pe poza principală a produsului (cache în `design/date/spate-cache.json`). Fără spate vizibil în poză → media pozelor din aceeași fibră. Macro-ul arată spatele mult mai deschis decât e.
  - **Realism v3 (9 oct):**
    - lumina de studio: softbox față-stânga la distanță finită (gradient fin pe față), umplere, contur, hartă de mediu cu 4 panouri;
    - redarea culorii: „Khronos PBR Neutral” (`NeutralToneMapping`), făcută pentru produse; fața albă iese ~(223,222,217), poza reală ~(212);
    - materiale fizice cu „sheen” (luciul țesăturii la lumină razantă);
    - camera: obiectiv de 22°, puțin de sus (~9°, laterala ~15°); tragerea pe verticală mută camera, nu înclină pânza;
    - **umbra pe podea e calculată în shader**, fără hărți de umbră: ocluzie de contact la talpă + umbră aruncată, închisă la bază, moale și stinsă spre vârf. Eșantioanele au decalaj pe pixel (fără trepte). Merge la fel pe telefon;
    - spatele are ocluzie lângă bare; pliurile din colț stau pe laturile de sus și de jos.
  - **Capcane găsite (nu le repeta):**
    - bevel-ul din three.js pe barele cu capete la 45° scoate vârfuri care străpung fața; barele rămân fără bevel;
    - rama trebuie să stea la ≥ 1 cm în spatele feței; la 5–6 mm, îmbinarea din colț se vedea prin pânză pe telefon;
    - `macro_split` se caută după poza ORIGINALĂ (`poze-corectate.json` inversat); după înlocuirea cu pozele corectate, căutarea după URL-ul nou dădea „lr” la toate.
  - **Interacțiune:** butoanele Front / Side / Back și rotire cu degetul (orizontal; pagina derulează vertical). Rotirea e după timp, nu după cadre (la fel de repede pe un aparat lent).
  - **Varianta ușoară pe telefon:** fără hartă de reflexii, umbra cu mai puține eșantioane, expunerea calibrată la aceeași culoare ca pe desktop, fără mișcare continuă. Antialiasing pornit și aici (muchii curate).
  - **În editor și fără WebGL** se vede poza reală a produsului.
  - **Critica Gemini și ce s-a respins:** `design/metoda/cercetare/M10-critica-3d-gemini.md`.
  - **Test:** `design/banc-masura/model.mjs` (randări față / lateral / spate).
- **`Canvas3D` (RaSystem):** varianta veche în CSS 3D, păstrată în cod, dar nefolosită.
  - Fața și laturile = jumătatea grunduită a pozei macro (`macro_split` tb/lr). Spatele = pânza crudă, cu șasiul de lemn lat cât profilul.
  - Se rotește trăgând pe orizontală (pagina derulează pe verticală). Are mișcare de repaus și, pe acasă, rotire legată de derulare.
  - E folosită pe acasă (T1) și în configurator (FX8).
- **Acasă:**
  - „CANVAS” cu textură + lățire (T4/FX4);
  - pânza 3D (T1);
  - intro la prima afișare: cuvântul se dezvăluie, bannerul cu pene se derulează ca o rolă (T10/T13; doar CSS, nu se repetă la revenirea pe acasă în aceeași vizită);
  - banda cu liniile accelerează după derulare (T9; JS doar cât e în ecran, are pauză);
  - poza fabricii se deschide la derulare (T3).
- **Pagina de produs:**
  - **Configurator (FX8):** profil + mărime (glisoare 20 cm … maximul recomandat al profilului). Mărimea intră în listă și în cerere (`&size=`). Desenul profilului se trasează singur (T5).
  - **Banda „Feel the weave.” (T2):** WebGL scris de noi, cu poza statică dedesubt. Pornește doar în ecran; densitate maximă 1,5 / 1; textura cerută la mărimea cadrului.
  - **Crud ↔ grunduit (T11):** glisor accesibil (`input range`).
- **About:** turul fabricii alunecă pe orizontală la derulare (FX6, CSS legat de derulare, fără fixare). Fără suport, rămâne lista verticală. Pozele pornesc când secțiunea se apropie.
- **Peste tot:** titlul urcă și poza principală se așază la intrarea în pagină (T8, doar transform).
- **În editorul Framer:** `RaStyle` oprește toate animațiile.
- **Nefăcut, cu motiv:**
  - Tranzițiile reale între pagini (View Transitions la navigare) ar trebui să intercepteze navigarea Framer. Riscul să rupă link-urile e prea mare fără test în Preview, așa că T8 e intrarea lină a fiecărei pagini.
  - `sizes="auto"` a fost scos: ocolea plafonul de 2× pe telefoane.
- **Măsurat** (bancul local, telefon): la deschidere, acasă 901 → 540 KB, pagina de produs 334 KB (neschimbat), categoria 313 KB; totalul după derulare a scăzut cam la jumătate. 0 poze în afara cadrului.

## 6e. S08 · Fișă tehnică (28 oct; alegerea lui Rafael din atlasul de stiluri)
- **Unde:** ramura Framer **„S08 Fișă tehnică”** (`bc9ykeofa`, scriptul 140). Main rămâne cu v3 + 137, gata de publicat; 137 publică doar de pe main.
  Fișierele de cod țin de ramură (verificat cu o sondă în 140). Tokenurile de culoare și stilurile de text Framer au valorile S08 doar pe ramură (145).
- **RaSystem:** tokenuri S08; clase noi `ra-m` (etichetă mono), `ra-h1x` (H1 mare), `ra-hd` (antet de secțiune cu linie de cerneală),
  `ra-panel`, `ra-bp` + `Blueprint` (hârtie milimetrică cu semne de tăiere și etichete), `ra-read` (citiri), `ra-rv` + `useReveal`
  (apariție la derulare din JavaScript). `ra-head` primește linia de cerneală; eticheta `p.ra-muted` de deasupra unui titlu devine mono
  (`:has`). `ra-draw` (fișele de profil) e pe hârtie milimetrică. `ProfileDrawing` are cotele în JetBrains Mono.
  Literele de rezervă cu aceleași proporții (`Space Grotesk Fallback`, `JetBrains Mono Fallback`) țin CLS la 0–0,008.
- **Acasă (RaHome, rescrisă):** fișa (H1, citiri, selectorul celor 6 profile) + hârtia milimetrică cu profilul la scară; modulele M01–M06;
  cifrele; procesul în 5 pași (poze reale, alb-negru, culoare la hover); termenii T01–T03 (F-21…F-27 ✅); lupa; cererea de mostre.
  Pânza 3D nu mai e pe acasă (rămâne în configurator), deci three.js nu se mai încarcă pe acasă.
- **Antet / subsol:** meniul în mono numerotat [01]–[03], buton portocaliu „Request samples ↗”, plăcile de produse M01–M06; subsolul cu
  titluri și linie legală în mono. Ambele au propriul `@import` de litere și literele de rezervă.
- **Scoase:** banda cu liniile (T9), cuvântul „CANVAS” texturat (T4/FX4), efectele `animation-timeline` (ra-rise, ra-kin, trasarea T5).
- **Verificat:** typecheck 0 pe 11 fișiere; G2 🔴0 🟠0 🟡0; 32 de link-uri, 0 probleme; bancul pe 12 pagini × 2 ecrane: 0 probleme,
  CLS ≤ 0,008, LCP 160–380 ms; acasă pe telefon 140 KB de poze la deschidere (față de 540 KB în v3). Capturi în `design/s08/`.
- **Imaginile de studio M01–M06 (146):** Higgsfield Nano Banana Pro, DOAR din pozele reale ca referință, verificate față de produs
  (la caiete, textul copertei literă cu literă). Date: `design/date/poze-studio.json` → `lines[*].studio` (construieste_date.py);
  folosite doar în modulele de pe acasă, cu nota vizibilă „AI” sub grilă. Documentația: `design/poze/higgsfield/CITESTE-MA.md`.
- **Poze și efecte (28 oct, v4.1):**
  - **RaHome:** comutator Desen / Randare 3D, cruce de măsură (`profileGeom`, actualizare direct în DOM), trasarea profilului
    (`ProfileDrawing trace`), secvența `Anatomy` (canvas, 30 de cadre din `RA_DATA.renders.anatomy`, progres din poziția în ecran),
    `Library` (cele 10 macro-uri reale), scanarea (`ra-scan` + `ra-rv--in`) și „View →” la hover.
  - **RaLinePage:** antetul din `hero_studio` (Higgsfield sau randarea Blender), cu proveniența sub imagine; imaginile de studio
    în hub și în „Other product lines”; apariție la derulare.
  - **RaProductPage:** configuratorul pe hârtie milimetrică, cu trasare la schimbarea profilului; benzile alternante scoase (fond uniform).
  - **SiteHeader:** plăcile din meniu cu imaginile de studio și nota AI.
  - **Date:** `poze-antet.json` (148) și `poze-randari.json` (149) → `construieste_date.py` → `lines[*].hero_studio`, `RA_DATA.renders`.
  - **Test:** `design/banc-masura/test-efecte.mjs`.
- **Unelte noi:** `design/banc-masura/s08-capturi.mjs` (capturi pe pagină întreagă + depășiri + litere), `cls-diag.mjs` (ce se mută),
  `metrici-font.mjs` (proporțiile literelor de rezervă), `design/s08/foaie.py` (foi de privire).

## 6f. S07 · Bibliotecă de materiale, mai elegant (28 oct seara; Rafael: „vreau să mergem pe S07, mai elegant puțin”)
- **Unde:** ramura Framer **„S07 Bibliotecă”** (`q00l3yvvh`, scriptul 151), creată din S08 (`bc9ykeofa`), deci păstrează pozele, formularul și
  corecturile. S08 rămâne neatinsă; codul ei e și în `design/arhiva/componente-s08-2026-10-28/`. Fuziunea: S07 → S08 → main.
- **RaSystem:** tokenuri S07 (#F5F5F3 / #FFFFFF / #161616 / #66665F / #E1E1DC); Instrument Sans cu litera de rezervă măsurată
  (size-adjust 99,87 %); etichete mono cu litere normale; butoane cu colțuri de 8 px și săgeată fără cerc; linii fine în loc de cerneală;
  `ra-bp` fără grilă și fără semne; `ra-scan` = apariție lină (opacitate + 1,04 → 1).
- **RaHome (rescrisă):** titlul mare, `Library` (10 macro-uri reale, filtre fibră / gramaj cu numărul, View Transitions, `AddSample` cu
  `from: /stretched-canvas`), liniile (4:3), `Anatomy` (cadrele recompuse pe alb, 152), profilele, tabelul rolelor, cifrele, fabrica, termenii, CTA.
- **Antet / subsol:** bară albă cu linie fină, meniul în Instrument Sans, butonul de mostre în contur cu bulina numărului.
- **Framer (153):** tokenurile și stilurile de text în valorile S07 doar pe ramura S07; formularul în Instrument Sans.
- **Verificat:** typecheck 0 (11 fișiere), G2 🔴0 🟠0 🟡0, 32 de link-uri, afișare curată (stiluri în Instrument Sans), banc 0 probleme,
  CLS ≤ 0,001. Pe desktop, acasă încarcă 2,9 MB de poze la deschidere (biblioteca e conținutul primului ecran); pe telefon, 473 KB.
- **Previzualizarea pentru Rafael:** https://claude.ai/artifact/HrSqWPAjExGktkzeedjrV4 (biblioteca de încercat + capturi).

## 6g. Stil Apple peste S07 (28 oct seara; Rafael: „facem Apple style… radius la fel, spacing egal, doar 3 dimensiuni de poze, alb-negru + 2 culori”)
- **Unde:** aceeași ramură, redenumită **„S07 Apple”** (`q00l3yvvh`, scriptul 155). Codul dinainte: `design/arhiva/componente-s07-2026-10-28/`
  (S07) și `design/arhiva/componente-apple-inainte-spatiere/` (Apple înainte de normalizarea spațierii).
- **RaSystem:** tokenurile Apple (#FFFFFF / #1D1D1F cu alfa / #F5F5F7 / #EB6A1C), fontul sistemului cu Inter de rezervă, `--r:18px`,
  scara `--s1 8 · --sr 16 · --s2 24 · --s3 48 · --sec 96` (pe telefon `.ra>*` redefinește `--s2 16 · --s3 32 · --sec 64`), umbrele
  `--sh0/--sh1/--sh2`, `--gloss`. Stratul „v6 · STIL APPLE” de la sfârșitul CSS-ului are întâietate: carduri lucioase, poze lipite de marginea
  cardului, butoane, cipuri, apariția la derulare. Rândul de produs pe telefon (`ra-pcard`) are poza 1:1 în interiorul cardului.
- **Normalizarea spațierii:** fiecare `padding`/`margin` în px din CSS-ul componentelor a trecut pe tokeni (scriptul
  `design/banc-masura/spatiere.py`, regula: cea mai apropiată treaptă; în blocurile de telefon, scara de telefon); valorile ≤ 4 px rămân (loc pentru contur).
  Antetul și subsolul au aceiași tokeni pe `.h…>*` / `.f…>*` și containerul paginii (1280 px), nu 1360.
- **Formatele de poze:** secvența pânzei 4:3 (cadrele 6:5 desenate întregi pe alb, fără deformare), poza de la mostre 4:3 lângă text și 16:9
  deasupra lui sub 1100 px, banda cu deviza din About 16:9 pe ecran lat și doar text sub 1100 px.
- **Desene:** culorile din SVG trec pe paletă (#1D1D1F, gri #F5F5F7, linii la 64 %), cotele în fontul sistemului.
- **Framer (155):** Surface #F5F5F7, Surface 2 #FFFFFF, cerneala #1D1D1F, Ink 2 la 64 %, Line la 10 %; stilurile de text și formularul
  în Inter (Framer nu are fontul sistemului), câmpurile și cardul formularului cu raza 18.
- **Testul `test-apple.mjs`** (banc, 12 pagini × 3 ecrane) verifică regulile v6: raze, gap/padding în scară, formatele pozelor, culorile pe
  familii (alb, negru, gri, portocaliu), umbre, font, text lipit de marginea cardului sau de poză (< 8 px). Rulare: `node test-apple.mjs [out.json]`.

## 6h. S07 Premium (30 oct; Rafael: „mergem pe S07, dar puțin mai premium feeling și motions subtile cu animații”)
- **Context:** Apple (6g) și cele 4 direcții futuriste din `design/futurist2/` (V1–V4) au fost respinse („nu au treabă cu eleganța și rafinamentul”).
- **Unde:** ramura Framer **„S07 Premium”** (`yivjlvexk`, scriptul 157, din S08 `bc9ykeofa`); cod urcat cu 103, tokenurile S07 cu 158 (copie a lui 153). „S07 Apple” rămâne neatinsă; codul ei e în `design/arhiva/componente-apple-2026-10-30/`.
- **Cod:** arhiva S07 (`design/arhiva/componente-s07-2026-10-28/`) + stratul „v5.1 · S07 Premium” la sfârșitul `RA_CSS` din RaSystem: curba `--ease` (expo-out), apariții mai lente cu decalaj între frați (`--rv-i`, setat de `useReveal`), titlurile de secțiune descoperite din fantă (clip-path), pozele cu cortină + ieșire din zoom, linia de deasupra antetelor `.ra-hd` trasată de la stânga, intrarea paginii pe rând (`.ra-enter` pe capul fiecărei pagini; H1 doar urcă), hover mai calm (zoom 1,035, card ridicat 2 px cu umbră fină). Totul o singură dată, doar opacity/transform/clip-path; oprit la reduced motion și în editor.
- **Verificat:** typecheck 0 (11 fișiere), G2 🔴0 🟠0 🟡0, 32 link-uri, 0 probleme; banc (`design/banc-masura/premium-test.mjs`): 0 erori, 0 elemente rămase ascunse, 0 depășiri pe telefon/desktop, reduced motion = totul vizibil. Capturi în `design/s07/premium/`.

## 8. Verificarea (obligatorie înainte de orice „gata”)
1. **Verificarea de tip:** scriptul 103 verifică fiecare fișier lipit cu dependențele lui, iar orice eroare oprește urcarea.
2. **Link-urile:** `node seo/test-linkuri.js` (fiecare adresă internă trebuie să aibă pagină și slug existent). Ultimul rezultat (9 oct): 32 de adrese, 0 probleme.
3. **Capturi:** toate paginile, pe **Desktop, Tablet și Phone**, inclusiv pagina pe care o deschide Rafael (și duplicatele vechi). Se caută:
   - text tăiat;
   - cuvinte, măsuri sau săgeți rupte pe rânduri;
   - imagini tăiate sau prea mici;
   - butoane invizibile sau înghesuite;
   - conținut care iese din ecran pe telefon;
   - goluri inegale între secțiuni;
   - câmpuri diferite pe breakpoint-uri.

   **Metoda:**
   - `framer.agent.readProject([{type:"screenshot", id: <breakpoint>}])` pentru fiecare pagină;
   - foi de comparație: segmente de 1300 px puse câte 3 pe o foaie (telefon) sau câte 2 (tabletă), citite la rezoluție întreagă;
   - stările interactive (meniul deschis, sertarul de pe telefon) se fotografiază pe o pagină QA temporară:
     - `C-119-qa-temporar.js` o creează;
     - `C-120-qa-sterge.js` o șterge cu `node.remove()`;
     - pagina nu rămâne în proiect.
4. **SEO:** `python3 schimbari/aplica.py seo/verifica-framer.js`. Citește și H1-urile și textele paginilor în cod, din `produse.json`. Ultimul rezultat (8 oct): 🔴 0 · 🟠 0 · 🟡 0, poarta G2 trecută.
5. **Afișare:** `python3 schimbari/aplica.py design/audit-framer.js`.
5b. **Greutate, claritate și flux:** bancul local `design/banc-masura/` (vezi README-ul lui). Aceleași componente, măsurate în Chrome pe telefon, tabletă și desktop:
   - octeții de imagini, la deschidere și în total;
   - pozele neclare și cele prea grele;
   - LCP și CLS;
   - fluxul produs → Contact.
6. **Ce nu se poate verifica de aici** (Preview-ul interactiv, lupa, filtrele, meniul deschis, trimiterea formularului) se spune explicit în raport și se cere lui Rafael.

## 9. Ce mai trebuie (de la Rafael)
- **Confirmări:**
  - cele **28 de diferențe** din `design/date/DE-CONFIRMAT.md`;
  - F-05 (adresa), F-07 (e-mailul), F-08 (telefonul): abia apoi apar pe Contact și în subsol;
  - ce conține pachetul de mostre și termenul de expediere.
- **Fotografii:** un oval, ramele fără siglă peste imagine, macro-uri în lumină razantă și pânza întoarsă (BRIEF §7).
- **Decizii:**
  - D8: duplicatul `/stretched-canvasss` (acum noindex, cu același conținut ca `/stretched-canvas`);
  - publicarea (deocamdată nimic).

## 10. Istoricul acestui sistem
| Scripturi | Ce s-a schimbat |
|---|---|
| 096–102 | Paleta P1, meniul M2, subsolul F2, prima pagină de acasă |
| 103 | Urcă toate componentele de cod |
| 104–107 | Liniile, hub-ul și acasă trec în cod |
| 108a–c | CMS-ul și paginile de produs |
| 109 | Vechea pagină de pânze |
| 111–118 | About, 404, Contact (formular, buton, fonturile câmpurilor), meta descrieri |
| C-119 / C-120 | Pagina QA temporară pentru meniul deschis și sertar (creată, fotografiată, ștearsă) |
| 103 (8 oct, după-amiază) | Trecerea pe mobil: tabele-fișă, carduri compacte, butoane pe toată lățimea, `Nw`, săgeți lipite, PDP pe 2 coloane de opțiuni, galerie pe toată lățimea pe tabletă |
| 121–123 | Contact: gap 0 la rădăcină, card de formular de 736 px aliniat la coloană |
| 103 (8 oct seara) | Poze la lățimea reală (`RA_DIMS`, `sizes` după cadru), parallax CSS, lupe care nu blochează derularea, fluxul produs → Contact, About cu istoria și turul fabricii; 103 verifică acum și dependențele tranzitive |
| 124 (9 oct) | Cele 10 macro-uri corectate (balans de alb + expunere), urcate ca poze noi; maparea în `design/date/poze-corectate.json` |
| 125 (9 oct) | Macro-urile corectate, recodate la q82 (AVIF-uri cu 28% mai ușoare decât la q92) |
| 103 (9 oct seara) | Model 3D realism v3 (lumină de studio, culoare Neutral, umbră calculată, spate în culoarea din poza produsului, fără cusături în țesătură); datele cu macro-urile corectate, `back_tint` și orientarea macro reparată |

Detaliile, cu motivul și verificarea fiecărui pas, sunt în `MODIFICARI-COPIE.md` și `seo/jurnal.md`.
