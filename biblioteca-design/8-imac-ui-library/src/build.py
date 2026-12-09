#!/usr/bin/env python3
import re, json, pathlib, sys

D = pathlib.Path("/private/tmp/claude-501/-Users-rafaelrosu/2bcf52b7-0d40-448c-b705-ed14bb7df308/scratchpad")
base = (D / "clean-industrial-catalog.html").read_text()
addcss = (D / "add.css").read_text()
addjs = (D / "add.js").read_text()
imgs = json.loads((D / "imgdata.json").read_text())

secs = (D / "sec-efg.html").read_text() + "\n" + (D / "sec-hij.html").read_text() + "\n" + (D / "sec-kl.html").read_text()
for k, v in imgs.items():
    secs = secs.replace("__IMG%s__" % k, v)
assert "__IMG" not in secs, "placeholder rămas"

# ---- 1. title ----
base = base.replace(
    "<title>Catalog Clean · Profesional · Industrial — 40 clase UI/UX</title>",
    "<title>Bibliotecă UI — Clean · Profesional · Industrial · 120 clase</title>")

# ---- 2. CSS ----
base = base.replace("</style>", "\n" + addcss + "\n</style>", 1)

# ---- 3. eyebrow ----
base = base.replace(
    '<p class="eyebrow">Fișă de referință · Sistem vizual · Rev 1.0</p>',
    '<p class="eyebrow">Bibliotecă de sistem vizual · Rev 2.0 · 120 unități</p>')

# ---- 4. lede ----
NEW_LEDE = '''<p class="lede">
      O sută douăzeci de clase de lucru pentru interfețe care trebuie să pară <strong>instrument, nu poster</strong>,
      grupate în douăsprezece secțiuni: design, pictograme, animație, elemente dinamice, tipografie, culoare,
      layout, vizualizare de date, stări, suprafețe, fotografie și interacțiune.
      Fiecare unitate are cod, definiție, specificație și un specimen — <strong>animațiile rulează aici, componentele
      se pot folosi, graficele sunt randate live, fotografiile sunt generate</strong>.
      Registrul comun: grilă strictă, tipografie neo-grotescă, mono pentru date, un singur accent, zero decor gratuit.
    </p>'''
base = re.sub(r'<p class="lede">[\s\S]*?</p>', lambda m: NEW_LEDE, base, count=1)

# ---- 5. title block ----
NEW_TB = '''<div class="titleblock">
      <div class="tb-cell"><span class="tb-k">Unități</span><span class="tb-v">120 / 12 secțiuni</span></div>
      <div class="tb-cell"><span class="tb-k">Registru</span><span class="tb-v">Clean-Pro-Industrial</span></div>
      <div class="tb-cell"><span class="tb-k">Emis</span><span class="tb-v">2026-08-18</span></div>
      <div class="tb-cell"><span class="tb-k">Specimene live</span><span class="tb-v">120 / 120</span></div>
      <div class="tb-cell"><span class="tb-k">Foto generate</span><span class="tb-v">10 · z-image</span></div>
      <div class="tb-cell"><span class="tb-k">Surse citate</span><span class="tb-v">24</span></div>
    </div>
  </div>
</header>'''
base = re.sub(r'<div class="titleblock">[\s\S]*?</header>', lambda m: NEW_TB, base, count=1)

# ---- 6. index nav ----
NAV = '''<nav class="indexbar" aria-label="Index secțiuni">
  <div class="wrap">
    <a class="ix" href="#a"><b>A</b> · Design <span aria-hidden="true">10</span></a>
    <a class="ix" href="#b"><b>B</b> · Pictograme <span aria-hidden="true">10</span></a>
    <a class="ix" href="#c"><b>C</b> · Animații <span aria-hidden="true">10</span></a>
    <a class="ix" href="#d"><b>D</b> · Dinamice <span aria-hidden="true">10</span></a>
    <a class="ix" href="#e"><b>E</b> · Tipografie <span aria-hidden="true">10</span></a>
    <a class="ix" href="#f"><b>F</b> · Culoare <span aria-hidden="true">10</span></a>
    <a class="ix" href="#g"><b>G</b> · Layout <span aria-hidden="true">10</span></a>
    <a class="ix" href="#h"><b>H</b> · Dataviz <span aria-hidden="true">10</span></a>
    <a class="ix" href="#i"><b>I</b> · Stări <span aria-hidden="true">10</span></a>
    <a class="ix" href="#j"><b>J</b> · Suprafețe <span aria-hidden="true">10</span></a>
    <a class="ix" href="#k"><b>K</b> · Foto <span aria-hidden="true">10</span></a>
    <a class="ix" href="#l"><b>L</b> · Interacțiune <span aria-hidden="true">10</span></a>
  </div>
</nav>'''
base = re.sub(r'<nav class="indexbar"[\s\S]*?</nav>', lambda m: NAV, base, count=1)

# ---- 7. legend after opening main ----
LEGEND = '''<div class="legend">
  <div><span class="lk">Cum se citește o unitate</span><span class="lv">Cod stabil (ex. <b>VIZ-04</b>) · nume · definiție operațională · specimen · trei linii de specificație.</span></div>
  <div><span class="lk">Cum se alege</span><span class="lv">O clasă de bază per secțiune. Amestecul a două limbaje de design sau a două familii de icoane e primul semn de sistem nedisciplinat.</span></div>
  <div><span class="lk">Cum se folosește</span><span class="lv">Codul e citabil în brief-uri și în ticket-e: „PDP nou = DSG-03 + PIC-01 + FOT-04 + ANM-07”.</span></div>
</div>
'''
base = base.replace('<main class="wrap">\n', '<main class="wrap">\n' + LEGEND, 1)

# ---- 8. sections ----
base = base.replace("<footer>", secs + "\n\n<footer>", 1)

# ---- 9. footer: how-to + surse ----
HOWTO = '''<div class="howto">
  <h3>Cum reciclăm biblioteca</h3>
  <ol>
    <li>Fiecare unitate e autonomă: HTML + CSS din pagină, fără dependențe externe, fără build. Copiază blocul, ia și regula de CSS care îl privește.</li>
    <li>Culorile vin din token-uri (<code class="mono">--accent</code>, <code class="mono">--surface</code>, <code class="mono">--rule</code>). Schimbi token-ul, se schimbă tot — nicio componentă nu conține un hex.</li>
    <li>Codurile sunt stabile între revizii. Un brief scris ca „DSG-03 + PIC-01 + ANM-07” rămâne valid și peste un an.</li>
    <li>Ce lipsește se adaugă cu următorul număr liber din secțiune, cu aceeași structură: definiție operațională, specimen, trei linii de specificație.</li>
    <li>Fotografiile din secțiunea K sunt specimene de direcție, nu material de vânzare — rețeta contează (unghi, lumină, umbră), nu cadrul.</li>
  </ol>
</div>'''
base = base.replace('<ul class="srcs">', HOWTO + '\n  <ul class="srcs">', 1)

NEW_SRC = '''<ul class="srcs">
    <li><a href="https://www.getclaudeskills.com/skills/industrial-brutalist-ui-nexu-io">Industrial Brutalist UI — specificație</a></li>
    <li><a href="https://www.setproduct.com/blog/retro-brutalist-ui-design-2026">Setproduct · Retro &amp; brutalist UI 2026</a></li>
    <li><a href="https://www.orbix.studio/blogs/bento-grid-dashboard-design-aesthetics">Orbix · Bento grid dashboard</a></li>
    <li><a href="https://www.studiored.com/blog/design/industrial-design-trends/">StudioRed · Industrial design trends 2026</a></li>
    <li><a href="https://hugeicons.com/blog/development/best-open-source-icon-libraries">Hugeicons · Open-source icon libraries</a></li>
    <li><a href="https://lineicons.com/blog/best-open-source-icon-libraries">Lineicons · 25+ icon libraries</a></li>
    <li><a href="https://allsvgicons.com/compare/">All SVG Icons · comparație biblioteci</a></li>
    <li><a href="https://en.wikipedia.org/wiki/DOT_pictograms">DOT / AIGA pictograms</a></li>
    <li><a href="https://en.wikipedia.org/wiki/Pictogram">ISOTYPE &amp; pictograma ca sistem</a></li>
    <li><a href="https://motion.dev/examples">Motion · exemple de animație</a></li>
    <li><a href="https://www.frontendhorizon.com/blog/view-transitions-api-and-css-scroll-driven-animations-the-browser-wins-of-2026">View Transitions &amp; scroll-driven CSS</a></li>
    <li><a href="https://locallylost.com/guides/css-innovations-2026-features-that-replace-javascript/">CSS 2026 · anchor positioning, popover, calc-size</a></li>
    <li><a href="https://madegooddesigns.com/font-trends-2026/">Font trends 2026 · 12 mișcări tipografice</a></li>
    <li><a href="https://fontcompressor.com/blog/best-variable-fonts">Cele mai bune fonturi variabile 2026</a></li>
    <li><a href="https://www.carmenansio.com/articles/oklch-and-the-modern-color-stack/">OKLCH · scale perceptuale &amp; color-mix()</a></li>
    <li><a href="https://www.maviklabs.com/blog/design-tokens-tailwind-v4-2026/">Design tokens care scalează (2026)</a></li>
    <li><a href="https://www.sitepoint.com/css-container-queries-subgrid-component-layouts-2026/">Container queries + subgrid</a></li>
    <li><a href="https://www.digitalapplied.com/blog/css-grid-flexbox-complete-layout-reference">CSS Grid &amp; Flexbox · referință de layout</a></li>
    <li><a href="https://www.luzmo.com/blog/chart-types">Luzmo · 34 tipuri de grafic</a></li>
    <li><a href="https://www.atlassian.com/data/charts/essential-chart-types-for-data-visualization">Atlassian · tipuri esențiale de grafic</a></li>
    <li><a href="https://blog.vibecoder.me/empty-states-loading-states-error-states">Stări goale, de încărcare și de eroare</a></li>
    <li><a href="https://accessibility.build/blog/accessible-loading-empty-error-states">Stări accesibile · loading, empty, error</a></li>
    <li><a href="https://primer.style/accessibility/patterns/drag-and-drop/">Primer · drag &amp; drop accesibil</a></li>
    <li><a href="https://www.squareshot.com/post/product-photography-trends">Squareshot · trenduri foto de produs 2026</a></li>
  </ul>'''
base = re.sub(r'<ul class="srcs">[\s\S]*?</ul>', lambda m: NEW_SRC, base, count=1)

# ---- 10. foot note ----
base = base.replace(
    "Registrul „clean-profesional-industrial” nu e un stil unic, ci intersecția a trei tradiții:",
    "Registrul „clean-profesional-industrial” nu e un stil unic, ci intersecția a trei tradiții:")

# ---- 11. JS ----
base = base.rstrip() + "\n\n<script>\n" + addjs + "\n</script>\n"

out = D / "ui-library.html"
out.write_text(base)
print("scris:", out, round(len(base)/1024), "kb")
print("secțiuni:", len(re.findall(r'<section id="', base)))
print("unități:", len(re.findall(r'class="code"', base)))
