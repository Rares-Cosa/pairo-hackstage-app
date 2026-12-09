# Design „sticlă lichidă” — specificație pentru un agent care construiește altă aplicație

**Ce e:** interfața FABRICA (Rafaelo Art). Sticlă caldă și clară peste o fotografie reală, încețoșată, a locului. Meniu cu o pastilă care „curge” între file. Mișcare fină, cu arc, nu efecte. Totul rulează local: fără framework, fără CDN, doar HTML generat pe server + un CSS + un JS mic.

**De unde vine:** înregistrarea de ecran a lui Rafael, `~/Downloads/ScreenRecording_11-16-2026 08-04-03_1.MP4`. Din ea s-au luat patru idei:
1. **Glassy Dashboard:** panouri de sticlă peste o cameră caldă, încețoșată, în maro și portocaliu.
2. **Navigation tabs:** o pastilă care alunecă elastic între file și între perioade.
3. **Payroll Portal:** cifre care cresc, bare care se ridică pe rând, inel care se umple.
4. **Checkout:** starea se schimbă vizibil (rândul devine verde, suma crește).

**Unde se vede gata făcut:**
- capturi: `~/Desktop/FABRICA capturi 16.11/` (panou, producție, deșeu, verificare, tehnic, telefon);
- prototipul complet, interactiv, într-un singur fișier: `~/fabrica/design/fabrica-panou-glass.html`;
- codul real: `~/fabrica/app/ui/input.css` (secțiunea „DESIGN STICLĂ”), `~/fabrica/app/static/admin.js`, funcția `admin_doc` din `~/fabrica/app/fabrica.py`.

---

## 1. Principiile (detaliile fine fac diferența dintre „arată a AI” și „arată lucrat”)

1. **Fundalul e o poză reală a locului**, încețoșată. Nu gradient abstract. Peste ea vine un voal cald, mai închis jos, plus o vignetă, ca textul să se citească oriunde.
2. **Sticla e clară, nu lăptoasă.** Blur 12 px + saturație 150%. Fondul cardului e aproape transparent (8–13% alb cald). **Marginea de sus e mai luminoasă** decât restul (30% față de 14%): asta dă senzația de lumină venită de sus.
3. **O singură rază mare peste tot:** carduri 24 px; pastile, butoane și file complet rotunde (999 px); câmpuri 12 px. Nu amesteca raze la întâmplare.
4. **Culoarea de accent e una singură:** portocaliu cald (`#ff7a1a` → `#ffb066`). Verde, galben și roșu apar doar pentru stări (ok / atenție / problemă), mereu cu text, nu doar culoare.
5. **Textul e alb cald, nu alb rece:** `#fbf7f2`, cu trei niveluri de opacitate (100% / 72% / 50%). Cifrele mari au litere strânse (−0,035em) și cifre tabulare.
6. **Mișcarea are două curbe, nu zece:**
   - `--st-arc: cubic-bezier(.32,1.42,.58,1)` — cu depășire ușoară, pentru lucruri care „aterizează” (pastila, butoanele);
   - `--st-lin: cubic-bezier(.22,.8,.24,1)` — lină, pentru apariții (conținut, cifre, bare).
7. **Pastila nu sare, curge.** Întâi se întinde mată și transparentă peste ambele file (200 ms), apoi se strânge cu arc pe fila nouă (500 ms). Între timp pagina nouă e deja cerută, după 60 ms, deci nu se așteaptă animația.
8. **Conținutul intră în cascadă:** fiecare bloc urcă 10 px și apare, decalat cu 50 ms. Titlul paginii iese din blur (12 px → 0), cu literele care se strâng.
9. **Între pagini, imaginea veche se stinge cu blur** (220 ms, View Transitions API). Pagina nouă nu se animă ca întreg, doar conținutul ei intră în cascadă.
10. **Lumina urmează cursorul pe carduri:** un cerc cald de 420 px, la 9% opacitate, apare doar la hover.
11. **Numerele sunt reale.** Animația doar le arată crescând de la 0 până la valoarea deja scrisă în HTML. Dacă JS nu rulează, valoarea e acolo.
12. **Respectă calculatorul:**
    - „Mod ușor” (buton cu frunză) oprește sticla și mișcarea; preferința se ține minte în `localStorage`;
    - `prefers-reduced-motion` e respectat;
    - animațiile de pe canvas se opresc când nu sunt pe ecran (`IntersectionObserver`) sau când fereastra e ascunsă.

## 2. Valori (tokens), fonturi, culori

- **Font:** Geist (400/500/600/700) și Geist Mono, servite local (`woff2`). Activezi `font-feature-settings: "ss01","cv11"` și `font-variant-numeric: tabular-nums` la cifre.
- **Fond pagină:** `#1a130e` (maro foarte închis, cald).
- **Accent (brand):** 300 `#fdba74`, 400 `#fb923c`, 500 `#f97316`, 600 `#ea580c`. Butonul principal: gradient `#ffb066 → #ff7a1a`.
- **Stări:** verde `#5ee08f` (punctul „live”), emerald / amber / rose / sky la 10% fundal + 25% contur pentru badge-uri.
- **Tailwind 3.4.17**, construit local din clasele folosite (config: `fontFamily.sans = Geist`, `colors.brand` ca mai sus). Merge și fără Tailwind: tot ce ține de design e în CSS-ul de mai jos.

## 3. Structura paginii

```html
<body class="sticla-ui">
  <div class="hala" aria-hidden="true"></div>              <!-- poza reală, fixă, încețoșată + voal -->
  <div class="cadru">                                       <!-- max 1440 px, coloană cu gap 18 px -->
    <header class="antet-ui">
      <a class="sigla-ui">…iconiță…</a>                     <!-- pătrat 40 px, gradient portocaliu -->
      <span class="pill-ui"><span class="marca">FABRI<span>CA</span></span> Rafaelo Art · Salvador</span>
      <span class="pill-ui"><span class="punct-ui"></span>live, la 5 min</span>   <!-- punct verde care „respiră” -->
      <div class="dreapta">
        <span class="pill-ui ora-ui"><b id="ceas">--:--</b><small id="data-azi"></small></span>
        <button class="rotund-ui" id="mod-usor" aria-pressed="false">…frunză…</button>
        <a class="rotund-ui" href="/logout">…ieșire…</a>
      </div>
    </header>
    <div class="rand-tab-ui">
      <nav class="tab-uri-ui" data-pastila aria-label="Meniu">
        <span class="pastila-ui" aria-hidden="true"></span>
        <a class="tab-ui" href="/" aria-current="page">…iconiță… Panou</a>
        <a class="tab-ui" href="/productie">…iconiță… Producție</a>
      </nav>
    </div>
    <div class="rand-tab-ui">                                <!-- a doua bară: filele secțiunii, mai mică -->
      <nav class="tab-uri-ui mic" data-pastila>…</nav>
    </div>
    <div class="cap-ui"><h1>Titlul paginii</h1><p>Secțiunea</p></div>
    <div class="continut-ui space-y-6">                      <!-- copiii intră în cascadă -->
      <div class="card">…</div>
    </div>
  </div>
</body>
```

În `<head>`:
- `<link rel="preload" href="/static/hala.jpg" as="image">`;
- CSS-ul și JS-ul cu `?v=<ora fișierului>`, ca după o actualizare browserul să ia varianta nouă;
- `<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"conservative"}]}</script>`, care preîncarcă pagina pe care pui degetul.

Perioadele (Ultima zi / 7 zile / 30 de zile) folosesc aceeași componentă, în varianta portocalie: `<nav class="tab-uri-ui mic portocaliu" data-pastila>`.

## 4. CSS-ul complet (copiat din aplicație)

```css
:root{
  --st-fond:#1a130e;
  --st-sticla:rgba(255,248,240,.085);
  --st-sticla-2:rgba(255,248,240,.13);
  --st-muchie:rgba(255,255,255,.14);
  --st-muchie-sus:rgba(255,255,255,.30);
  --st-text:#fbf7f2;
  --st-text-2:rgba(251,247,242,.72);
  --st-text-3:rgba(251,247,242,.50);
  --st-arc:cubic-bezier(.32,1.42,.58,1);
  --st-lin:cubic-bezier(.22,.8,.24,1);
}
@layer base {
  body.sticla-ui{ background:var(--st-fond); color:var(--st-text); }
}
/* hala */
.hala{position:fixed;inset:0;z-index:0;pointer-events:none;background:#1a130e url(/static/hala.jpg) center 40%/cover no-repeat}
.hala::after{content:"";position:absolute;inset:0;background:
  linear-gradient(180deg,rgba(24,16,10,.66) 0%,rgba(24,16,10,.46) 35%,rgba(20,13,8,.64) 70%,rgba(14,9,6,.88) 100%),
  radial-gradient(120% 80% at 50% 40%,transparent 40%,rgba(10,7,5,.55) 100%)}
.cadru{position:relative;z-index:1;max-width:1440px;margin:0 auto;padding:18px 32px 56px;display:flex;flex-direction:column;gap:18px}
@media (max-width:760px){.cadru{padding:14px 16px 40px}}

/* sticla — se aplică peste .card din toate paginile */
.sticla-ui .card,.sticla-ui .sticla{position:relative;border-radius:24px;border:1px solid var(--st-muchie);border-top-color:var(--st-muchie-sus);
  background:linear-gradient(180deg,rgba(255,248,240,.10),rgba(255,248,240,.05)),rgba(30,21,15,.30);
  -webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%);
  box-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 30px 60px -30px rgba(0,0,0,.7),0 2px 6px -2px rgba(0,0,0,.35)}
.sticla-ui .card::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .4s;
  background:radial-gradient(420px circle at var(--mx,50%) var(--my,0%),rgba(255,236,214,.09),transparent 60%)}
.sticla-ui .card:hover::after{opacity:1}
.sticla-ui .card-hover:hover{transform:translateY(-3px);background:linear-gradient(180deg,rgba(255,248,240,.14),rgba(255,248,240,.07)),rgba(30,21,15,.30)}
.sticla-ui .card-hover{transition:transform .45s var(--st-arc),background .3s}
html.usor .sticla-ui .card,html.usor .sticla-ui .sticla{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(48,36,27,.92)}
.sticla-ui .eticheta{letter-spacing:.04em;text-transform:none;font-size:12.5px;color:var(--st-text-3)}
.sticla-ui .titlu-card{color:var(--st-text);font-size:15px;font-weight:600}
.sticla-ui .kpi-val{font-size:36px;letter-spacing:-.035em}
.sticla-ui .kpi-sub,.sticla-ui .text-zinc-500{color:var(--st-text-3)}
.sticla-ui .text-zinc-400{color:var(--st-text-2)}
.sticla-ui .tbl th{background:rgba(24,17,12,.82);color:var(--st-text-3);border-bottom-color:rgba(255,255,255,.08);-webkit-backdrop-filter:none;backdrop-filter:none}
.sticla-ui .tbl td{border-bottom-color:rgba(255,255,255,.06);color:var(--st-text-2)}
.sticla-ui .tbl tbody tr:hover{background:rgba(255,255,255,.05)}
.sticla-ui .camp{background:rgba(0,0,0,.28);border-color:rgba(255,255,255,.14);border-radius:12px}
.sticla-ui .btn{border-radius:999px}
.sticla-ui .btn-sec{background:rgba(255,248,240,.08);border-color:rgba(255,255,255,.16)}
.sticla-ui .btn-prim{background:linear-gradient(180deg,#ffb066,#ff7a1a);box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 10px 24px -10px rgba(255,122,26,.95)}
.sticla-ui .bara-p{background:rgba(0,0,0,.28)}

/* antet */
.antet-ui{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sigla-ui{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;color:#2a1505;
  background:linear-gradient(155deg,#ffb066 0%,#ff7a1a 55%,#e85d04 100%);box-shadow:0 1px 0 rgba(255,255,255,.45) inset,0 10px 24px -8px rgba(255,122,26,.75)}
.pill-ui{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:999px;font-size:13px;color:var(--st-text-2);
  border:1px solid var(--st-muchie);border-top-color:var(--st-muchie-sus);background:var(--st-sticla);
  -webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%)}
.pill-ui b{color:var(--st-text);font-weight:600}
.pill-ui .marca{font-weight:700;letter-spacing:.16em;color:var(--st-text);font-size:12.5px}
.punct-ui{position:relative;width:8px;height:8px;border-radius:50%;background:#5ee08f}
.punct-ui::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #5ee08f;opacity:0;animation:val-ui 2.4s var(--st-lin) infinite}
@keyframes val-ui{0%{transform:scale(.5);opacity:.7}100%{transform:scale(1.6);opacity:0}}
.antet-ui .dreapta{margin-left:auto;display:flex;align-items:center;gap:8px}
.ora-ui{flex-direction:column;justify-content:center;gap:0;line-height:1.1}
.ora-ui b{font-variant-numeric:tabular-nums}
.ora-ui small{font-size:10.5px;color:var(--st-text-3)}
.rotund-ui{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;color:var(--st-text);cursor:pointer;
  border:1px solid var(--st-muchie);border-top-color:var(--st-muchie-sus);background:var(--st-sticla);transition:transform .25s var(--st-arc),background .2s}
.rotund-ui:hover{background:var(--st-sticla-2)}
.rotund-ui:active{transform:scale(.92)}
.rotund-ui[aria-pressed="true"]{background:rgba(255,122,26,.22);border-color:rgba(255,160,90,.55)}

/* tab-uri cu pastila care alunecă (meniul, filele grupului, perioadele) */
.tab-uri-ui{position:relative;display:inline-flex;align-items:center;gap:0;padding:5px;max-width:100%;overflow-x:auto;scrollbar-width:none;border-radius:999px;
  border:1px solid var(--st-muchie);border-top-color:var(--st-muchie-sus);background:var(--st-sticla);
  -webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%)}
.tab-uri-ui::-webkit-scrollbar{display:none}
.tab-ui{position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 18px;border-radius:999px;white-space:nowrap;
  font-size:14px;font-weight:500;color:var(--st-text-2);transition:color .35s var(--st-lin)}
.tab-ui:hover{color:var(--st-text)}
.tab-ui[aria-current="page"]{color:#24160c}
.tab-uri-ui.misca .tab-ui[aria-current="page"]{color:var(--st-text-2)}
.tab-uri-ui.mic .tab-ui{height:34px;padding:0 14px;font-size:13px}
.pastila-ui{position:absolute;z-index:0;top:5px;bottom:5px;left:0;width:0;border-radius:999px;background-color:rgba(251,246,240,1);
  box-shadow:0 1px 0 #fff inset,0 -6px 10px -6px rgba(120,80,40,.18) inset,0 10px 22px -10px rgba(255,122,26,.9),0 2px 6px rgba(0,0,0,.25);
  transition:left .62s var(--st-arc),width .62s var(--st-arc),background-color .3s,transform .5s var(--st-arc)}
.tab-uri-ui.portocaliu .pastila-ui{background-color:#ff8a2e;background-image:linear-gradient(180deg,rgba(255,200,140,.55),rgba(255,122,26,0))}
.tab-uri-ui.portocaliu .tab-ui[aria-current="page"]{color:#2a1505}
.pastila-ui.curge,.pastila-ui.strange{background-color:rgba(255,255,255,.3);background-image:none;
  box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 0 0 1px rgba(255,255,255,.35) inset,0 8px 20px -10px rgba(0,0,0,.5);transform:scaleY(.86);
  -webkit-backdrop-filter:blur(3px) saturate(180%);backdrop-filter:blur(3px) saturate(180%)}
.pastila-ui.curge{transition:left .2s cubic-bezier(.3,0,.2,1),width .2s cubic-bezier(.3,0,.2,1),background-color .05s,box-shadow .05s,transform .2s}
.pastila-ui.strange{transition:left .5s var(--st-arc),width .5s var(--st-arc),background-color .05s,box-shadow .05s,transform .5s var(--st-arc)}
.tab-uri-ui.fix .pastila-ui{transition:none!important}
.rand-tab-ui{display:flex;gap:12px;align-items:center;flex-wrap:wrap}

/* titlul paginii */
.cap-ui{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;padding:4px 4px 0}
.cap-ui h1{margin:0;font-size:28px;line-height:1.1;font-weight:600;letter-spacing:-.02em}
.cap-ui p{margin:0;color:var(--st-text-3);font-size:13px}
.ies-ui{font-size:12.5px;color:var(--st-text-3)}
.ies-ui:hover{color:var(--st-text)}

/* mișcare: intrarea conținutului, tranziția între pagini */
.continut-ui>*{animation:urca-ui .5s var(--st-lin) both}
.continut-ui>*:nth-child(2){animation-delay:.05s}.continut-ui>*:nth-child(3){animation-delay:.1s}.continut-ui>*:nth-child(4){animation-delay:.15s}
.continut-ui>*:nth-child(5){animation-delay:.2s}.continut-ui>*:nth-child(n+6){animation-delay:.24s}
.cap-ui h1{animation:clar-ui .8s var(--st-lin) both}
@keyframes urca-ui{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes clar-ui{from{opacity:0;filter:blur(12px);letter-spacing:.02em}to{opacity:1;filter:none;letter-spacing:-.02em}}
@view-transition{navigation:auto}
::view-transition-old(root){animation:iese-ui .22s cubic-bezier(.4,0,1,1) both}
::view-transition-new(root){animation:none}
@keyframes iese-ui{to{opacity:0;filter:blur(10px);transform:scale(.985)}}
@media (prefers-reduced-motion:reduce){.sticla-ui *,.sticla-ui *::before,.sticla-ui *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}}
/* panoul viu: barele de sticlă cresc, inelul se umple */
.bara-ritm{transform-box:fill-box;transform-origin:50% 100%;animation:creste-ui .9s var(--st-lin) both}
@keyframes creste-ui{from{transform:scaleY(0);opacity:.3}}
.inel-arc{animation:inel-ui 1.6s var(--st-lin) both}
@keyframes inel-ui{from{stroke-dashoffset:515.2}}
/* telefon / tabletă: grilele fixe ale paginilor se strâng (adminul era făcut doar pentru ecran mare) */
@media (max-width:900px){
  .sticla-ui .grid-cols-4,.sticla-ui .grid-cols-5,.sticla-ui .grid-cols-6{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sticla-ui .grid-cols-3,.sticla-ui .grid-cols-2{grid-template-columns:minmax(0,1fr)}
  .sticla-ui .col-span-2,.sticla-ui .col-span-3{grid-column:auto}
  .cap-ui h1{font-size:24px}
  .antet-ui .pill-ui:not(.ora-ui){height:36px;font-size:12px}
}
@media (max-width:520px){
  .sticla-ui .grid-cols-4,.sticla-ui .grid-cols-5,.sticla-ui .grid-cols-6{grid-template-columns:minmax(0,1fr)}
  .antet-ui>.pill-ui:nth-of-type(2){display:none}
}
```

**Fundalul (`hala.jpg`):** o fotografie reală a locului, ~55 KB, încețoșată dinainte în imagine, ca să nu coste blur la fiecare cadru. Pentru altă aplicație folosești o poză a locului ei (magazin, atelier, birou), încețoșată la fel. Voalul din `.hala::after` rămâne.

## 5. Interacțiunile (JS complet, copiat din aplicație)

Pastila lichidă, lumina pe sticlă, modul ușor, ceasul. Fără biblioteci.

```js
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sigur(f) { try { return f(); } catch (e) { return null; } }

  // mod ușor: fără sticlă și fără mișcare (laptop cu procesor limitat); ținut minte în browser
  if (sigur(function () { return localStorage.getItem("fabrica-usor"); }) === "1") document.documentElement.classList.add("usor");

  function aseaza(g, cu) {
    var a = g.querySelector('[aria-current="page"]'), p = g.querySelector(".pastila-ui");
    if (!p) return;
    if (!a) { p.style.width = "0px"; return; }
    if (!cu) { g.classList.add("fix"); }
    p.style.left = a.offsetLeft + "px"; p.style.width = a.offsetWidth + "px";
    if (!cu) { void p.offsetWidth; requestAnimationFrame(function () { g.classList.remove("fix"); }); }
  }

  // pastila lichidă: se întinde mată între fila veche și cea nouă, se strânge cu arc pe cea nouă, apoi se deschide pagina
  function curge(g, tinta, dupa) {
    var p = g.querySelector(".pastila-ui"), din = g.querySelector('[aria-current="page"]');
    if (!p || !din || reduce || document.documentElement.classList.contains("usor")) { dupa(); return; }
    var L = tinta.offsetLeft, W = tinta.offsetWidth;
    var x0 = Math.min(din.offsetLeft, L), x1 = Math.max(din.offsetLeft + din.offsetWidth, L + W);
    g.classList.add("misca"); p.classList.add("curge");
    p.style.left = x0 + "px"; p.style.width = (x1 - x0) + "px";
    din.removeAttribute("aria-current"); tinta.setAttribute("aria-current", "page");
    setTimeout(function () {
      p.classList.remove("curge"); p.classList.add("strange"); p.style.left = L + "px"; p.style.width = W + "px";
      setTimeout(dupa, 230);
    }, 200);
  }

  function porneste() {
    document.querySelectorAll("[data-pastila]").forEach(function (g) {
      aseaza(g, false);
      g.addEventListener("click", function (e) {
        var a = e.target.closest("a.tab-ui");
        if (!a || a.getAttribute("aria-current") === "page" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        var href = a.getAttribute("href");
        // pagina se cere IMEDIAT; pastila curge cât vine răspunsul (tranziția între pagini păstrează imaginea până atunci)
        curge(g, a, function () {});
        setTimeout(function () { location.href = href; }, 60);
      });
      var activ = g.querySelector('[aria-current="page"]');
      if (activ && activ.scrollIntoView && g.scrollWidth > g.clientWidth) activ.scrollIntoView({ block: "nearest", inline: "center" });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      document.querySelectorAll("[data-pastila]").forEach(function (g) { aseaza(g, false); });
    });

    var u = document.getElementById("mod-usor");
    if (u) {
      u.setAttribute("aria-pressed", document.documentElement.classList.contains("usor") ? "true" : "false");
      u.addEventListener("click", function () {
        var on = !document.documentElement.classList.contains("usor");
        document.documentElement.classList.toggle("usor", on);
        u.setAttribute("aria-pressed", on ? "true" : "false");
        sigur(function () { localStorage.setItem("fabrica-usor", on ? "1" : "0"); });
      });
    }

    var d = document.getElementById("data-azi");
    if (d) d.textContent = new Date().toLocaleDateString("ro-RO", { weekday: "short", day: "numeric", month: "short" });
    var c = document.getElementById("ceas");
    if (c) { var t = function () { c.textContent = new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }); }; t(); setInterval(t, 15000); }
  }

  // lumina de pe sticlă urmează cursorul
  document.addEventListener("pointermove", function (e) {
    var k = e.target.closest && e.target.closest(".card");
    if (!k) return;
    var r = k.getBoundingClientRect();
    k.style.setProperty("--mx", (e.clientX - r.left) + "px"); k.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  window.addEventListener("resize", function () { document.querySelectorAll("[data-pastila]").forEach(function (g) { aseaza(g, false); }); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) document.querySelectorAll("[data-pastila]").forEach(function (g) {
    // înapoi din istoric: pastila revine pe fila reală a paginii
    g.querySelectorAll(".tab-ui").forEach(function (a) { a.removeAttribute("aria-current"); });
    var cur = g.querySelector('a.tab-ui[href="' + location.pathname + location.search + '"]') || g.querySelector('a.tab-ui[href="' + location.pathname + '"]');
    if (cur) cur.setAttribute("aria-current", "page");
    var p = g.querySelector(".pastila-ui"); if (p) p.classList.remove("curge", "strange"); g.classList.remove("misca"); aseaza(g, false);
  }); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", porneste); else porneste();
})();
```

**Cifrele care cresc** (din „Payroll Portal”): elementul are `data-numar="5571"`, iar HTML-ul conține deja valoarea finală. JS-ul o animă de la 0 în 700 ms, cu ease-out cubic (`1 - (1-k)^3`), apoi pune la loc HTML-ul original (cu unități, zecimale).

```js
document.querySelectorAll("[data-numar]").forEach(function (el) {
  var tinta = parseFloat(el.getAttribute("data-numar")), t0 = performance.now(), dur = 700, html = el.innerHTML;
  function pas(t) { var k = Math.min(1, (t - t0) / dur), v = tinta * (1 - Math.pow(1 - k, 3));
    if (k < 1) { el.textContent = Math.round(v).toLocaleString("ro-RO"); requestAnimationFrame(pas); } else el.innerHTML = html; }
  requestAnimationFrame(pas);
});
```

## 6. Componente vizuale (SVG, fără biblioteci)

**Inelul de randament:** două straturi de arc peste o pistă întunecată. Unul e estompat (aură) cu `feGaussianBlur`, celălalt are gradient alb → piersică → portocaliu. Se umple animat din `stroke-dashoffset` (clasa `.inel-arc`, 1,6 s). Raza e 82, deci circumferința 515,2.

**Barele de sticlă (ritmul pe ore):** tuburi cu gradient alb transparent. Cele peste medie au gradient portocaliu. Cresc pe rând de jos (`.bara-ritm`, `transform-origin: 50% 100%`, 0,9 s).

Fragmentele exacte din aplicație:

```python
    inel = ("<div class='card'><div class='titlu-card'>Randament</div>"
            "<div class='relative mx-auto aspect-square w-full max-w-[210px]'>"
            "<svg viewBox='0 0 200 200' class='h-full w-full -rotate-90' aria-hidden='true' style='overflow:visible'><defs>"
            "<linearGradient id='gr-inel' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ffffff'/><stop offset='.55' stop-color='#ffd3a6'/><stop offset='1' stop-color='#ff7a1a'/></linearGradient>"
            "<filter id='aura-inel' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='5'/></filter></defs>"
            "<circle cx='100' cy='100' r='82' fill='none' stroke='rgba(0,0,0,.28)' stroke-width='15'/>"
            "<circle cx='100' cy='100' r='82' fill='none' stroke='rgba(255,255,255,.07)' stroke-width='15'/>"
            f"<circle cx='100' cy='100' r='82' fill='none' stroke='#ff9a4a' stroke-opacity='.5' stroke-width='15' stroke-linecap='round' stroke-dasharray='{C}' stroke-dashoffset='{C * (1 - rand / 100):.1f}' filter='url(#aura-inel)' class='inel-arc'/>"
            f"<circle cx='100' cy='100' r='82' fill='none' stroke='url(#gr-inel)' stroke-width='15' stroke-linecap='round' stroke-dasharray='{C}' stroke-dashoffset='{C * (1 - rand / 100):.1f}' class='inel-arc'/>"
            f"<line x1='{x1:.1f}' y1='{y1:.1f}' x2='{x2:.1f}' y2='{y2:.1f}' stroke='#5ee08f' stroke-width='3' stroke-linecap='round'/></svg>"
            "<div class='absolute inset-0 grid place-content-center text-center'>"
            f"<b class='text-[38px] font-semibold leading-none tracking-tight tabular-nums'>{val(rand, 1)}%</b>"
            f"<small class='mt-1 text-[11.5px] leading-tight text-zinc-500'>{(('exact, până la ' + format(pz['pana_la'], '%H:%M')) if (pz and not reg.get('are_totaluri')) else 'din lemnul optimizat') if exact else 'media 2026<br>azi fără totaluri'}</small></div></div>"
        s = ("<defs><linearGradient id='tub' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='rgba(255,255,255,.42)'/><stop offset='.6' stop-color='rgba(255,255,255,.14)'/><stop offset='1' stop-color='rgba(255,255,255,.04)'/></linearGradient>"
             "<linearGradient id='tub-sus' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffd9b0'/><stop offset='.5' stop-color='#ff9a4a'/><stop offset='1' stop-color='rgba(255,122,26,.35)'/></linearGradient>"
             "<linearGradient id='luciu' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='rgba(255,255,255,0)'/><stop offset='.3' stop-color='rgba(255,255,255,.35)'/><stop offset='.55' stop-color='rgba(255,255,255,0)'/></linearGradient></defs>")
        s += f"<line x1='0' x2='{W}' y1='{H - jos}' y2='{H - jos}' stroke='rgba(255,255,255,.12)'/>"
        s += f"<line x1='0' x2='{W}' y1='{Y(628):.1f}' y2='{Y(628):.1f}' stroke='rgba(255,255,255,.3)' stroke-dasharray='2 5'/>"
        for i, o in enumerate(ore):
            x = i * pas + (pas - lat) / 2
            peste = o["m_pe_ora"] >= 628
            y = Y(o["m_pe_ora"])
            s += (f"<g class='bara-ritm' style='animation-delay:{i * 55}ms'><title>{o['eticheta']}: {val(o['buni_m'])} m în {o['activ_min']} min de tăiere · {val(o['m_pe_ora'])} m/oră</title>"
                  f"<rect x='{x:.1f}' y='{y:.1f}' width='{lat:.1f}' height='{H - jos - y:.1f}' rx='{lat / 2:.1f}' fill='url(#{'tub-sus' if peste else 'tub'})' stroke='rgba(255,255,255,{.5 if peste else .2})'/>"
                  f"<rect x='{x + lat * .14:.1f}' y='{y + 6:.1f}' width='{lat * .36:.1f}' height='{max(0, H - jos - y - 12):.1f}' rx='{lat * .18:.1f}' fill='url(#luciu)'/>"
```

**Starea care se schimbă vizibil** (din „Checkout”): o sarcină bifată nu doar își schimbă iconița. Rândul trece pe fond verde transparent (`bg-emerald-500/10`, contur `ring-emerald-500/25`), iar suma totală crește cu animația de cifre de mai sus.

**Badge-uri de stare:** pastile mici cu fond la 10% și contur la 25% din aceeași culoare: `.b-ok` verde, `.b-warn` galben, `.b-bad` roșu, `.b-gri` neutru. Mereu cu text („exact”, „până la 11:04”, „fără totaluri”), niciodată doar culoare.

## 7. Telefon și ecrane mici

- **Sub 900 px:** grilele de 4–6 coloane devin 2, iar cele de 2–3 devin una singură. Titlul are 24 px, iar pilulele din antet se micșorează.
- **Sub 520 px:** totul pe o coloană; a doua pilulă din antet dispare.
- **Barele de file** derulează orizontal fără bară de derulare. Fila activă e adusă singură în centru (`scrollIntoView`).
- **Tabelele** stau în containere cu derulare proprie și cap fix (`position: sticky`).

## 8. Ce NU se face (asta dă aspectul „generic, de AI”)

- Gradiente violet-albastru, neoane, umbre colorate peste tot. Aici accentul e unul singur, cald.
- Sticlă lăptoasă (fond alb 30–40%) sau blur mare (30 px+), care îneacă fundalul.
- Raze diferite pe fiecare componentă; borduri groase; umbre negre dure.
- Animații lungi, care fac utilizatorul să aștepte: pastila pornește cererea paginii după 60 ms, nu la finalul animației.
- Sărituri bruște ale pastilei, fără faza mată de întindere.
- Cifre inventate pentru „demo” într-o aplicație reală. Animația arată doar valoarea reală.
- Efecte care rulează și când nu se văd (canvas pe pagină ascunsă, fereastră minimizată).
- Text alb pur pe sticlă (`#fff`). Se folosește alb cald `#fbf7f2`, la trei niveluri.

## 9. Verificare înainte de „gata”

1. Capturi pe trei ecrane: lat (1440), laptop (1280) și telefon (390). Fiecare pagină se verifică pe captură, nu din cod.
2. Pastila: clic între două file îndepărtate. Se vede întinderea mată, apoi strângerea cu arc, iar pagina nouă apare fără pauză.
3. Cu „Mod ușor” activ nu mai există blur și nici mișcare. Cu `prefers-reduced-motion` la fel.
4. Pe un calculator slab: 60 de cadre pe secundă la clic în meniu, pagina nouă în ~0,3 s.
5. Contrast: textul de nivel 3 (50%) e folosit doar pentru etichete mici, niciodată pentru cifre importante.
