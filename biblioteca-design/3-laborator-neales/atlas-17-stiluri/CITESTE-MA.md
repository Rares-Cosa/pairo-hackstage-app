# Atlas de stiluri — rafaeloartist.com (27 oct 2026)

**Publicat (privat):** https://claude.ai/artifact/EMoryXxZ7FA8RUFSSPxfmC
Cerut de Rafael: „documentează-te și mai bine și vreau mai multe stiluri” (după „caută top 10 site-uri și design-uri
premium feeling”). Nu s-a schimbat nimic pe site; atlasul e pentru alegere (F5 — direcție vizuală, din metodologie).

## Ce conține
- **17 stiluri (S01–S17)**, fiecare ca pagină de acasă întreagă (`sNN.html`), pe fotografiile și textele reale:
  Produs (Apple) · Revistă editorială · Grilă elvețiană · Atelier de meșteșug · Lux discret · Galerie de artă ·
  Bibliotecă de materiale · Fișă tehnică · Bento · Brutalist · Tipografie cinetică · Cinematic întunecat ·
  Pop neo-brutalist · Natural (in și bumbac) · Afiș risograf · Minimalism japonez · 3D imersiv (CSS 3D).
- **82 de site-uri capturate** (`referinte/`, două ecrane fiecare, `log.json`): lista oficială Awwwards
  (Site of the Month 2025–2026, Site of the Day oct. 2026), mărci de lux, galerii, producători de materiale,
  benchmark-ul categoriei (Golden, Winsor & Newton, Hahnemühle, Sennelier, Michael Harding, Fabriano, Royal Talens).
- **3 pachete recomandate:** A Fabrica de precizie (S08+S07+S03, recomandat) · B Galeria de material (S06+S07+S05) ·
  C Atelier cu istorie (S04+S02+S14). Plus S17 (3D) și S11 (literă cinetică) ca momente „wow”.

## Concluzii (pe scurt)
1. Premium = direcție artistică + mișcare dirijată + performanță, deodată (jurat Awwwards). Site-ului îi lipsește mișcarea dirijată.
2. Premiații Awwwards = studiouri/campanii cu ecrane de intrare, încărcătoare, teme negre → se iau detaliile, nu porțile.
3. Transferabile: mărcile de lux și de materiale (imaginea întâi, UI mic, spațiu, grilă consecventă).
4. Categoria art-supply e în urmă (carusele, ferestre de țară/cookie, meniuri dese) → un site calm, cu dovezi, iese în evidență.
5. Bannerele de cookie acoperă prima impresie la multe site-uri premium → bară mică, neblocantă = semn de calitate.
6. SaaS 2026 = negru + bento → bento pe deschis deosebește o fabrică de o aplicație.
7. **Fonturi fără ă/ș/ț (verificat vizual):** Zen Kaku Gothic New, Shippori Mincho. Metodele automate (măsurare de lățime,
   unicode-range din CSS-ul Google) dau rezultate false în ambele sensuri — doar foaia vizuală e de încredere
   (`../banc-masura/foaie-diacritice.mjs`).
8. Pozele actuale au 1080–2048 px → stilurile cu foto pe tot ecranul (S01, S05, S12) cer ședința foto.

## Verificări
- Machete: 1440 / 1024 / 390 px → 0 depășiri, 0 poze lipsă, 0 erori (`../banc-masura/verifica-atlas.mjs`, `capturi-machete.mjs`).
- Contrast WCAG 2.2: 55 de perechi, toate peste prag (`contraste.py` → `contraste.json`); 4 corectate în machete.
- Fapte: doar ✅ din `seo/fapte-firma.md` și specificațiile deja pe site. Poze: doar ale firmei. Fără imagini AI.
- Prompt injection: niciuna (5 mențiuni normale de marketing: „Claude”, „ChatGPT”, „AI agent”, strada „Claude Vellefaux”).
- Higgsfield: nefolosit (sesiune expirată; metodologia interzice imagini AI cu produse/fabrică/oameni).

## Fișiere și reconstruire
- `stiluri.json` (datele celor 17 stiluri) · `date.js` (conținutul comun) · `motion.js` · `img/` (pozele reale, WebP) ·
  `capturi/` (desktop, primul ecran 2x, telefon) · `referinte/` (capturi + foi pe stiluri `foaie-SXX.jpg`).
- `python3 -I construieste_atlas.py` → `publicare/` (pagina + machetele + imaginile micșorate); se publică cu
  `index.html` din `publicare/` ca pagină și restul ca fișiere.
- Local: `python3 -m http.server 8795 --directory design/atlas-stiluri` → `http://127.0.0.1:8795/s07.html` etc.
- Capturi de referință: `node ../banc-masura/capturi-referinte.mjs` (prima trecere) și `capturi-referinte2.mjs url…`
  (închide bannerele de cookie / ferestrele de țară, doar în profilul temporar).

## Vizualizatorul de machete (28 oct 2026)
Rafael: „nu pot deschide machetele”. Butonul era un link `s07.html` cu `target="_blank"`; din fereastra artifactului
(pagină privată), fila nouă nu se deschide. Acum machetele intră în `index.html` ca JSON (`<script type="application/json"
id="machete">`, fiecare „<” scris `\u003c`) și rulează chiar în atlas, într-un iframe `srcdoc`, fără nicio navigare:
Desktop / Telefon (390 px), ← → între stiluri, Închide sau Escape. `<base>` ține căile `img/` și `date.js` lângă atlas;
dacă pagina are nonce, îl primesc și scripturile machetei. Sub 1024 px lățime, desktopul e randat la 1280 px și micșorat.
Test: `python3 ../banc-masura/emulator-artifact.py publicare` + `node ../banc-masura/test-vizualizator.mjs <folder>`.
Emulatorul pune atlasul pe altă origine, într-un iframe sandbox, cu CSP `frame-src 'none'`, plus o variantă doar cu nonce.
Rezultat la 1440 și 390 px: 17/17 poze, scripturile rulează, 3D OK, 0 erori în consolă.
Fereastra reală a artifactului nu se poate deschide din sesiune; confirmarea vine de la Rafael. Publicat: versiunea 2.
Fișierele `sNN.html` rămân publicate, dar atlasul nu mai trimite la ele.
Capcană locală: pagina fără scheletul artifactului nu are `[hidden]{display:none!important}`, așa că l-am pus în șablon.

## Limite
Capturile arată doar primele două ecrane; scorurile B2B/Premium sunt evaluare, nu măsurătoare; machetele nu sunt
testate cu oameni (metodologia cere 5 pe rundă). Surse blocate: Hermès, Rimowa, Locomotive, Muji EU (403), Cereal (DNS).
