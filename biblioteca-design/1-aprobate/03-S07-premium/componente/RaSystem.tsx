import * as React from "react"
import { Link, useIsStaticRenderer } from "framer"
import { RA_DIMS, RA_COLS } from "./RaData.tsx"

// Sistemul de afișare Rafaelo în cod (REGULI-AFISARE v5.1, „S07 Premium”: S07 + detalii fine și mișcări subtile; Rafael, 30 oct 2026). Toate componentele îl importă.
// Clase proprii cu prefixul `ra-`, variabile CSS pe rădăcina `.ra`, responsive prin @container (lățimea componentei,
// deci corect și pe breakpoint-urile din editorul Framer). Litere: Instrument Sans (text 17 px, titluri 40 px la greutatea 500, H1 mare)
// + JetBrains Mono discret (etichete de 12 px, litere normale). Fond #F5F5F3, carduri albe, linii fine, portocaliul doar pe acțiunea principală.
// Valorile vin din design/tokens.json; o valoare nouă intră întâi acolo.

export const RA_TOKENS = {
    ink: "#161616", ink2: "#66665F", bg: "#F5F5F3", bg2: "#FFFFFF", bg3: "#EEEEEA",
    paper: "#FFFFFF", paperLine: "#E1E1DC", grid: "#E1E1DC", gridFine: "#F0F0EC",
    accent: "#EB6A1C", accentText: "#B4470C", accentHover: "#F7832F", line: "#E1E1DC", lineStrong: "#161616", error: "#B3261E",
}

export const RA_CSS = `@import url("https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&family=JetBrains+Mono:wght@400;500&display=swap");
/* Literele de rezervă au aceleași proporții ca Instrument Sans / JetBrains Mono (măsurate în Chrome pe 28 oct 2026):
   cât se încarcă literele web, textul nu se rupe pe alte rânduri și pagina nu se mută (CLS). */
@font-face{font-family:"Instrument Sans Fallback";src:local("Arial"),local("ArialMT"),local("Helvetica");size-adjust:99.87%;ascent-override:97.12%;descent-override:25.03%;line-gap-override:0%}@font-face{font-family:"JetBrains Mono Fallback";src:local("Menlo"),local("Courier New"),local("Consolas");size-adjust:99.7%;ascent-override:102.3%;descent-override:30.1%;line-gap-override:0%}
.ra{--display:"Instrument Sans","Instrument Sans Fallback",system-ui,sans-serif;--mono:"JetBrains Mono","JetBrains Mono Fallback",ui-monospace,Menlo,Consolas,monospace;--grid:${RA_TOKENS.grid};--grid-f:${RA_TOKENS.gridFine};--r:10px;--r-s:8px;--ink:${RA_TOKENS.ink};--ink2:${RA_TOKENS.ink2};--bg:${RA_TOKENS.bg};--bg2:${RA_TOKENS.bg2};--bg3:${RA_TOKENS.bg3};--acc:${RA_TOKENS.accent};--acc-t:${RA_TOKENS.accentText};--acc-h:${RA_TOKENS.accentHover};--line:${RA_TOKENS.line};--paper:${RA_TOKENS.paper};--paper-line:${RA_TOKENS.paperLine};--line-s:${RA_TOKENS.lineStrong};--err:${RA_TOKENS.error};
 --sticky:72px;container-type:inline-size;position:relative;width:100%;background:var(--bg);color:var(--ink);
 font-family:var(--display);font-size:17px;line-height:1.5;font-weight:400;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.ra *,.ra *::before,.ra *::after{box-sizing:border-box}
.ra :where(h1,h2,h3,p,ul,ol,dl,dd,dt,figure,table,blockquote){margin:0;padding:0}
.ra :where(ul,ol){list-style:none}
.ra :where(a){color:inherit}
.ra :where(button){font:inherit;color:inherit}
.ra :focus-visible{outline:2px solid var(--ink);outline-offset:3px;border-radius:8px}
.ra [hidden]{display:none!important}
.ra-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

.ra-wrap{max-width:1360px;margin:0 auto;padding:0 32px}
.ra-sec{padding:80px 0}
.ra-sec--alt{background:transparent}
.ra-sec--first{padding-top:32px}
.ra-stack{display:grid;gap:24px;align-content:start}
.ra-stack--s{gap:8px}.ra-stack--m{gap:16px}.ra-stack--l{gap:48px}

.ra-d{font-family:var(--display);font-size:40px;line-height:1.08;letter-spacing:-0.025em;font-weight:500;text-wrap:balance}
/* FX4 — a treia mărime, doar pentru cuvintele-semnătură (decorative, aria-hidden): 72–232 px, lățime variabilă */
.ra-xl{font-family:var(--display);font-weight:500;font-size:clamp(56px,16cqi,232px);line-height:.82;letter-spacing:-0.045em;font-variation-settings:"wdth" var(--wd,100);white-space:nowrap}
/* T4 — litere umplute cu textura reală a pânzei */
.ra-tex{background-size:cover;background-position:center;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.ra-t-strong{font-weight:600}
.ra-muted{color:var(--ink2)}
.ra-lead{max-width:560px;text-wrap:pretty}
.ra-num{font-variant-numeric:tabular-nums}
/* S08 — etichete mono, H1 mare, antet de secțiune cu linie de cerneală, panou alb, hârtie milimetrică cu semne de tăiere, citiri */
.ra-m{font-family:var(--mono);font-size:12px;line-height:1.45;letter-spacing:.01em;font-weight:400;color:var(--ink2)}
.ra-m--acc{color:var(--acc-t)}.ra-m--mute{color:var(--ink2)}
.ra-h1x{font-family:var(--display);font-size:clamp(40px,4.2cqi,60px);line-height:1.02;letter-spacing:-0.03em;font-weight:500;text-wrap:balance}
.ra-hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px 24px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:20px}
.ra-panel{position:relative;min-width:0;background:var(--bg2);border-radius:var(--r);padding:28px}
.ra-bp{position:relative;min-width:0;overflow:hidden;border-radius:var(--r);background-color:var(--bg2)}
.ra-bp__c{display:none}
.ra-bp__c--a{left:16px;top:16px;border-width:1px 0 0 1px}.ra-bp__c--b{right:16px;top:16px;border-width:1px 1px 0 0}
.ra-bp__c--c{left:16px;bottom:16px;border-width:0 0 1px 1px}.ra-bp__c--d{right:16px;bottom:16px;border-width:0 1px 1px 0}
.ra-bp__l{position:absolute;z-index:1;background:var(--bg2);padding:0 4px}
.ra-bp__tl{left:44px;top:19px}.ra-bp__tr{right:44px;top:19px;color:var(--acc-t)}.ra-bp__bl{left:44px;bottom:19px;color:var(--ink2)}.ra-bp__br{right:44px;bottom:19px;color:var(--ink2)}
.ra-read{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid var(--line)}
.ra-read div{display:grid;gap:2px;align-content:start;padding:12px 12px 12px 0;border-bottom:1px solid var(--line)}
.ra-read dt{font-family:var(--mono);font-size:12px;letter-spacing:.01em;color:var(--ink2)}
.ra-read dd{font-size:22px;line-height:1.25;letter-spacing:-0.01em;font-weight:500}
/* S08 — apariția la derulare vine din JavaScript (useReveal): animation-timeline nu merge în site-ul publicat de Framer.
   Așteaptă doar ce e sub ecran la montare; fără JavaScript, în editor sau la „reduced motion”, totul e vizibil. */
.ra-rv{transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.ra-rv--wait{opacity:0;transform:translateY(10px)}
/* S08 — scanarea: la apariție, o linie portocalie trece peste imagine, iar imaginea se descoperă odată cu ea (o singură dată) */
.ra-scan{position:relative;isolation:isolate}
.ra-scan img{transition:opacity 1.1s cubic-bezier(.2,.7,.2,1),transform 1.4s cubic-bezier(.2,.7,.2,1)}
.ra-rv--wait.ra-scan img,.ra-rv--wait .ra-scan img{opacity:0;transform:scale(1.04)}
@keyframes ra-scanline{0%{top:0;opacity:1}88%{opacity:1}100%{top:100%;opacity:0}}
/* S08 — desenul profilului se trasează singur (pathLength = 1) */
.ra-trace .ra-dp{stroke-dasharray:1;animation:ra-trace .9s cubic-bezier(.2,.7,.2,1) both}
.ra-trace path:not(.ra-dp),.ra-trace text{animation:ra-fade .5s .45s ease both}
@keyframes ra-trace{from{stroke-dashoffset:1;fill-opacity:0}to{stroke-dashoffset:0;fill-opacity:1}}
@keyframes ra-fade{from{opacity:0}to{opacity:1}}
/* hârtia fără grilă (secvența 3D: cadrele sunt pe fondul paginii) */
.ra-bp--plain{background-image:none;background-color:var(--bg2)}
/* zoom discret la hover pe imaginile din carduri (doar unde există mouse) */
@media (hover:hover){.ra-card .ra-media img,.ra-hub__card .ra-media img{transition:transform 1s cubic-bezier(.16,.84,.26,1)}
 .ra-card:hover .ra-media img,.ra-hub__card:hover .ra-media img{transform:scale(1.06)}}

.ra-btn{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 20px;border-radius:var(--r-s);font-family:var(--display);font-size:16px;letter-spacing:0;font-weight:600;text-decoration:none;border:1px solid transparent;cursor:pointer;white-space:nowrap;transition:background-color .2s ease,border-color .2s ease,transform .15s ease}
.ra-btn__ic{display:grid;place-items:center;width:18px;height:18px;border-radius:0;background:none;color:inherit;transition:transform .3s cubic-bezier(.2,.7,.2,1)}
.ra-btn:hover .ra-btn__ic,.ra-btn:focus-visible .ra-btn__ic{transform:translateX(3px)}
.ra-btn--primary{background:var(--acc);color:var(--ink)}
.ra-btn--primary:hover{background:var(--acc-h)}
.ra-btn--ghost{border-color:var(--line-s);background:transparent;color:var(--ink)}
.ra-btn--ghost:hover{border-color:var(--ink)}
.ra-actions{display:flex;flex-wrap:wrap;gap:12px}

.ra-link{color:var(--acc-t);font-weight:500;text-decoration:none;background:linear-gradient(currentColor,currentColor) 0 100%/0 2px no-repeat;padding-bottom:2px;transition:background-size .35s cubic-bezier(.2,.7,.2,1)}
.ra-link:hover,.ra-link:focus-visible{background-size:100% 2px}
.ra-nw{white-space:nowrap}

.ra-crumbs ol{display:flex;flex-wrap:wrap;gap:8px;color:var(--ink2);font-size:14px}
.ra-crumbs li{display:flex;gap:8px}
.ra-crumbs li+li::before{content:"/";color:var(--line-s)}
.ra-crumbs a{text-decoration:none;color:var(--ink2)}
.ra-crumbs a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:3px}

.ra-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:64px;align-items:center;padding-top:32px}
.ra-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--line)}
.ra-facts div{padding:16px 16px 0 0;display:grid;gap:4px;align-content:start}
.ra-facts dt{color:var(--ink2);font-family:var(--mono);font-size:12px;letter-spacing:.01em}
.ra-facts dd{font-weight:500}

.ra-media{position:relative;overflow:hidden;border-radius:var(--r-s);background:var(--bg)}
.ra-media img{display:block;width:100%;height:100%}
.ra-media--cut img{object-fit:contain;padding:4%;mix-blend-mode:multiply}
.ra-media img.ra-pic-trim{position:absolute;height:auto;max-width:none;padding:0;object-fit:fill;mix-blend-mode:multiply}
.ra-draw{display:grid;place-items:center;background-color:var(--bg2)}
.ra-draw svg{width:100%;height:auto;overflow:visible}
.ra-draw svg text{font-size:25px}
.ra-media--photo img{object-fit:cover}
.ra-ar-1{aspect-ratio:1/1}.ra-ar-45{aspect-ratio:4/5}.ra-ar-43{aspect-ratio:4/3}.ra-ar-wide{aspect-ratio:21/9}

.ra-bar{position:sticky;top:var(--sticky);z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
.ra-bar__in{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:72px}
.ra-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px}
.ra-chips::-webkit-scrollbar{display:none}
.ra-chip{flex:none;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--bg2);font-weight:500;cursor:pointer;transition:background-color .2s ease,border-color .2s ease,color .2s ease,transform .15s ease}
.ra-chip:hover{border-color:var(--ink)}
.ra-chip[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.ra-chip__n{margin-left:8px;font-weight:400;color:var(--ink2)}
.ra-chip[aria-pressed="true"] .ra-chip__n{color:var(--bg);opacity:.7}
.ra-mbar{display:none}
.ra-add{background:none;border:0;padding:0;min-height:44px;cursor:pointer;font:inherit;font-weight:600;color:var(--acc-t);text-align:left}
.ra-add[aria-pressed="true"]{color:var(--ink)}
.ra-card__acts{display:flex;flex-wrap:wrap;align-items:center;gap:4px 24px}

.ra-head{display:flex;align-items:end;justify-content:space-between;gap:24px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:20px}
/* S08 — eticheta de deasupra unui titlu devine etichetă mono (pe toate paginile, fără să schimbăm fiecare componentă) */
.ra p.ra-muted:has(+ :is(h1,h2,h3).ra-d){font-family:var(--mono);font-size:12px;line-height:1.45;letter-spacing:.01em}

.ra-items{display:grid;gap:24px}
.ra-item{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px;padding:24px;border-radius:var(--r);background:var(--bg2)}
.ra-item__info{display:grid;gap:24px;align-content:start;padding:16px 8px 8px 0}
.ra-item__top{display:flex;justify-content:space-between;align-items:start;gap:16px}
.ra-gal{display:grid;gap:12px;align-content:start}
.ra-gal__main{background:var(--bg)}
.ra-thumbs{display:flex;gap:8px}
.ra-thumb{width:72px;height:72px;padding:0;border-radius:var(--r-s);border:1px solid var(--line);background:var(--bg);overflow:hidden;cursor:pointer;flex:none}
.ra-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.ra-thumb[aria-pressed="true"]{border:2px solid var(--ink)}

.ra-spec{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:24px}
.ra-spec div{display:grid;gap:2px;align-content:start;padding:12px 0 16px;border-top:1px solid var(--line)}
.ra-spec dt{color:var(--ink2);font-family:var(--mono);font-size:12px;letter-spacing:.01em}
.ra-spec dd{font-weight:500}
.ra-spec.ra-spec--one{grid-template-columns:1fr}
.ra-spec.ra-spec--one div{display:flex;justify-content:space-between;gap:16px;padding:12px 0}
.ra-spec.ra-spec--one dd{text-align:right}

.ra-tags{display:flex;flex-wrap:wrap;gap:8px}
.ra-tag{display:inline-flex;align-items:center;min-height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--bg2);font-size:14px}
.ra-tag--strong{border-color:var(--ink);font-weight:600}
.ra a.ra-tag{text-decoration:none;font-weight:600;transition:border-color .2s ease}
.ra a.ra-tag:hover{border-color:var(--ink)}

.ra-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.ra-card{display:grid;gap:16px;align-content:start;padding:12px 12px 24px;border-radius:var(--r);background:var(--bg2);text-decoration:none;color:inherit;transition:background-color .25s ease,transform .2s ease}
.ra-card:hover{background:var(--bg2)}
.ra-card__body{display:grid;gap:12px;padding:0 12px}
.ra-pcard .ra-d{white-space:nowrap}
.ra-pcard__line{display:none}
.ra-pcard .ra-item__top{align-items:end}

.ra-tablewrap{overflow-x:auto;border:0;border-radius:var(--r);background:var(--bg2)}
.ra-table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.ra-table caption{text-align:left;padding:0 0 16px}
.ra-table th,.ra-table td{padding:14px 20px;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap;vertical-align:top}
.ra-table thead th{background:var(--bg2);font-size:14px;font-weight:500;color:var(--ink2);border-bottom:1px solid var(--line)}
.ra-table tbody tr:last-child td,.ra-table tbody tr:last-child th{border-bottom:0}
.ra-table tbody tr:hover td,.ra-table tbody tr:hover th{background:var(--bg)}
.ra-table tbody th{font-weight:500;background:var(--bg2)}
.ra-table th:first-child,.ra-table td:first-child{position:sticky;left:0}
.ra-table thead th:first-child{z-index:1}

.ra-sample{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:64px;padding:64px;border-radius:var(--r);background:var(--bg2)}
.ra-steps{display:grid;gap:0;counter-reset:s;border-top:1px solid var(--line)}
.ra-steps li{counter-increment:s;display:grid;grid-template-columns:48px 1fr;gap:16px;padding:20px 0;border-bottom:1px solid var(--line)}
.ra-steps li::before{content:counter(s,decimal-leading-zero);font-family:var(--mono);font-size:13px;color:var(--acc-t);padding-top:3px}

.ra-hub{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.ra-hub__card{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:24px;align-items:stretch;padding:12px;border-radius:var(--r);background:var(--bg2);text-decoration:none;color:inherit;height:100%;transition:background-color .25s ease}
.ra-hub__card:hover{background:var(--bg2)}
.ra-hub__card:hover .ra-link{background-size:100% 2px}
.ra-hub__body{padding:12px 12px 12px 0;align-content:center}
.ra-hub__card .ra-media{aspect-ratio:4/3;height:auto;align-self:center}
.ra-facts--2{grid-template-columns:repeat(2,minmax(0,1fr))}
.ra-lines{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
.ra-lines a{display:grid;gap:12px;text-decoration:none;color:inherit}
.ra-lines a:hover .ra-media{background:var(--bg3)}
.ra-lines span{font-weight:600}

@container (max-width:1100px){
 .ra-wrap{padding:0 24px}
 .ra-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ra-hero{gap:40px}
 .ra-item{gap:32px}
 .ra-spec{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ra-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ra-lines{grid-template-columns:repeat(3,minmax(0,1fr))}
 .ra-hub{grid-template-columns:1fr}
 .ra-sample{padding:48px;gap:40px}
}
@container (max-width:809.98px){
 .ra{--sticky:64px}
 .ra-wrap{padding:0 16px}
 .ra-panel{padding:20px}
 .ra-read dd{font-size:20px}
 .ra-bp__tl,.ra-bp__bl{left:40px}.ra-bp__tr,.ra-bp__br{right:40px}
 .ra-actions{flex-direction:column;align-items:stretch}
 .ra-actions .ra-btn,.ra-head>.ra-btn{width:100%;justify-content:space-between}
 .ra-chips{flex-wrap:wrap;overflow:visible}
 .ra-bar__in{padding-top:12px;padding-bottom:12px}
 .ra-tablewrap{overflow:visible;border-radius:16px}
 .ra-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
 .ra-table,.ra-table tbody{display:block}
 .ra-table tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px;padding:16px;border-bottom:1px solid var(--line)}
 .ra-table tbody tr:last-child{border-bottom:0}
 .ra-table tbody th,.ra-table td{position:static;padding:0;border:0;white-space:normal;background:none}
 .ra-table tbody th{grid-column:1/-1}
 .ra-table td::before{content:attr(data-label);display:block;color:var(--ink2);font-weight:400}
 .ra-pcard{grid-template-columns:112px minmax(0,1fr);align-items:center;gap:16px;padding:12px}
 .ra-pcard .ra-card__body{padding:0;gap:4px}
 .ra-pcard .ra-spec,.ra-pcard .ra-pcard__gsm{display:none}
 .ra-pcard .ra-pcard__line{display:block}
 .ra-sec{padding:48px 0}
 .ra-sec--first{padding-top:24px}
 .ra-hero{grid-template-columns:1fr;gap:32px;padding-top:24px}
 .ra-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ra-facts div{padding:12px 12px 12px 0}
 .ra-bar__in{min-height:64px}
 .ra-bar__count{display:none}
 .ra-bar{position:static}
 .ra-mbar[data-show="true"]{display:flex;position:sticky;bottom:0;z-index:6;padding:12px 16px;background:var(--bg);border-top:1px solid var(--line)}
 .ra-mbar .ra-btn{flex:1;justify-content:space-between}
 .ra-item{grid-template-columns:1fr;gap:24px;padding:12px 12px 24px}
 .ra-item__info{padding:0 8px}
 .ra-thumb{width:64px;height:64px}
 .ra-cards{grid-template-columns:1fr;gap:16px}
 .ra-lines{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ra-hub__card{grid-template-columns:1fr}
 .ra-hub__body{padding:0 12px 12px}
 .ra-sample{grid-template-columns:1fr;padding:32px 24px;gap:32px}
}
::view-transition-group(*){animation-duration:.32s;animation-timing-function:cubic-bezier(.2,.7,.2,1)}
@media (prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}
/* T8 — intrarea lină a paginii: titlul urcă, poza principală se așază (doar transform, nimic nu dispare) */
@media (prefers-reduced-motion:no-preference){
 .ra h1{animation:ra-up .7s cubic-bezier(.2,.7,.2,1) both}
 .ra-enter-img img{animation:ra-settle 1.1s cubic-bezier(.2,.7,.2,1) both}
}
@keyframes ra-up{from{translate:0 22px}to{translate:0 0}}
@keyframes ra-settle{from{scale:1.05}to{scale:1}}
/* T1 / FX8 — pânza pe șasiu în 3D, din dimensiunile reale (CSS 3D, fără WebGL) */
.ra-c3{position:relative;display:grid;place-items:center;perspective:1700px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
.ra-c3:active{cursor:grabbing}
.ra-c3__s,.ra-c3__i,.ra-c3__b{transform-style:preserve-3d}
.ra-c3__b{position:relative;width:0;height:0;transform:rotateX(var(--rx,-14deg)) rotateY(var(--ry,-36deg))}
.ra-c3 .f{position:absolute;left:0;top:0;overflow:hidden;backface-visibility:hidden;transition:width .55s cubic-bezier(.2,.7,.2,1),height .55s cubic-bezier(.2,.7,.2,1),margin .55s cubic-bezier(.2,.7,.2,1),transform .55s cubic-bezier(.2,.7,.2,1),box-shadow .55s}
.ra-c3 .f img{position:absolute;max-width:none;object-fit:cover;pointer-events:none}
.ra-c3 .tb img{left:0;bottom:0;width:100%;height:200%}
.ra-c3 .lr img{top:0;right:0;width:200%;height:100%}
.ra-c3 .fr,.ra-c3 .bk{width:var(--w);height:var(--h);margin:calc(var(--h) / -2) 0 0 calc(var(--w) / -2)}
.ra-c3 .fr{transform:translateZ(calc(var(--d) / 2))}
.ra-c3 .fr::after{content:"";position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.26),rgba(255,255,255,0) 42%,rgba(0,0,0,.10));pointer-events:none}
.ra-c3 .bk{transform:rotateY(180deg) translateZ(calc(var(--d) / 2));background:var(--raw);box-shadow:inset 0 0 0 var(--bar) #D9BF8E,inset 0 0 0 calc(var(--bar) + 1px) rgba(20,20,20,.12)}
.ra-c3 .sr,.ra-c3 .sl{width:var(--d);height:var(--h);margin:calc(var(--h) / -2) 0 0 calc(var(--d) / -2);filter:brightness(.86)}
.ra-c3 .sr{transform:rotateY(90deg) translateZ(calc(var(--w) / 2))}
.ra-c3 .sl{transform:rotateY(-90deg) translateZ(calc(var(--w) / 2))}
.ra-c3 .st,.ra-c3 .sb{width:var(--w);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--w) / -2)}
.ra-c3 .st{transform:rotateX(90deg) translateZ(calc(var(--h) / 2));filter:brightness(.95)}
.ra-c3 .sb{transform:rotateX(-90deg) translateZ(calc(var(--h) / 2));filter:brightness(.7)}
@media (prefers-reduced-motion:no-preference){.ra-c3--sway .ra-c3__i{animation:ra-sway 10s ease-in-out infinite alternate}}
@keyframes ra-sway{from{transform:rotateY(-9deg) rotateX(2deg)}to{transform:rotateY(9deg) rotateX(-2deg)}}
@supports (animation-timeline: view()){@media (prefers-reduced-motion:no-preference){
 .ra-c3--scroll .ra-c3__s{animation:ra-turn linear both;animation-timeline:view();animation-range:cover}
}}
@keyframes ra-turn{from{transform:rotateY(-26deg)}to{transform:rotateY(22deg)}}
/* Modelul 3D al pânzei (RaModel3D, three.js încărcat leneș): până e gata se vede poza reală a produsului */
.ra-m3{position:relative;width:100%;border-radius:var(--r);overflow:hidden;background:var(--bg2)}
.ra-m3__poster{position:absolute;inset:0;display:grid;place-items:center;transition:opacity .6s ease;pointer-events:none}
.ra-m3__poster img{max-width:72%;max-height:78%;object-fit:contain}
.ra-m3__gl{position:absolute;inset:0}
.ra-m3__gl canvas{width:100%!important;height:100%!important;display:block;cursor:grab}
.ra-m3__gl canvas:active{cursor:grabbing}
.ra-m3__views{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:inline-flex;gap:2px;padding:4px;border-radius:999px;background:var(--bg);border:1px solid var(--line)}
.ra-m3__views button{min-height:36px;padding:0 14px;border:0;border-radius:999px;background:none;font:inherit;font-weight:600;color:var(--ink2);cursor:pointer;transition:background-color .2s ease,color .2s ease}
.ra-m3__views button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
/* Fluiditate: răspuns imediat la atingere (fără flash albastru, apăsare vizibilă), derulare lină la ancore, fără întârziere la dublu-tap. */
.ra{-webkit-tap-highlight-color:transparent}
.ra a,.ra button{touch-action:manipulation}
.ra-btn:active,.ra-chip:active,.pd-opt:active{transform:scale(.97)}
a.ra-card:active{transform:scale(.99)}
@media (prefers-reduced-motion:no-preference){html:has(.ra){scroll-behavior:smooth}}
@media (prefers-reduced-motion:reduce){.ra *{transition:none!important;scroll-behavior:auto!important}.ra .ra-trace *{animation:none!important}}
/* v5.1 — S07 Premium (30 oct 2026; Rafael: „S07, dar puțin mai premium feeling și motions subtile”). Aceleași culori, litere și forme.
   Mișcarea: o singură dată, lentă (curbă „expo-out”), doar opacity / transform / clip-path; nimic nu se repetă și nimic nu rulează în gol. */
.ra{--ease:cubic-bezier(.16,1,.3,1)}
.ra-rv{transition:opacity 1s var(--ease),transform 1.1s var(--ease);transition-delay:calc(var(--rv-i,0) * 70ms)}
.ra-rv--wait{opacity:0;transform:translateY(18px)}
/* titlurile de secțiune se descoperă de jos, ca dintr-o fantă */
.ra-rv .ra-d,.ra-rv h2{clip-path:inset(-20% -4% -30% -4%);transition:clip-path 1.1s var(--ease),transform 1.1s var(--ease)}
.ra-rv--wait .ra-d,.ra-rv--wait h2{clip-path:inset(-20% -4% 100% -4%);transform:translateY(.3em)}
/* pozele: o cortină care se deschide din margini + ieșire lentă din zoom */
.ra-scan img,.ra-rv .ra-media img{transition:opacity 1s var(--ease),transform 1.6s var(--ease),clip-path 1.3s var(--ease)}
.ra-rv--wait.ra-scan img,.ra-rv--wait .ra-scan img,.ra-rv--wait .ra-media img{opacity:0;transform:scale(1.08);clip-path:inset(7% 7% 7% 7%)}
.ra-rv--in .ra-media img{clip-path:inset(0 0 0 0)}
/* linia fină de deasupra antetelor de secțiune se trasează de la stânga */
.ra-hd{border-top-color:transparent;position:relative}
.ra-hd::before{content:"";position:absolute;left:0;right:0;top:-1px;height:1px;background:var(--line);transform-origin:0 50%;transition:transform 1.2s var(--ease)}
.ra-rv--wait.ra-hd::before,.ra-rv--wait .ra-hd::before{transform:scaleX(0)}
/* intrarea paginii: eticheta, textul și butoanele urcă pe rând sub titlu (titlul doar urcă, nu dispare) */
@media (prefers-reduced-motion:no-preference){
 .ra-enter>*:not(h1){animation:ra-in 1s var(--ease) both}
 .ra-enter>*:nth-child(1){animation-delay:.05s}.ra-enter>*:nth-child(3){animation-delay:.18s}.ra-enter>*:nth-child(4){animation-delay:.28s}.ra-enter>*:nth-child(5){animation-delay:.38s}
 .ra h1{animation:ra-up 1.1s var(--ease) both}
}
@keyframes ra-in{from{opacity:0;translate:0 16px}to{opacity:1;translate:0 0}}
/* hover mai calm: zoom mic și lent, cardurile se ridică 2 px cu o umbră fină */
@media (hover:hover){
 .ra-card .ra-media img,.ra-hub__card .ra-media img{transition:transform 1.4s var(--ease)}
 .ra-card:hover .ra-media img,.ra-hub__card:hover .ra-media img{transform:scale(1.035)}
 .ra-card,.ra-hub__card{transition:transform .6s var(--ease),box-shadow .6s var(--ease)}
 .ra-card:hover,.ra-hub__card:hover{transform:translateY(-2px);box-shadow:0 1px 2px rgba(22,22,22,.04),0 14px 34px rgba(22,22,22,.07)}
}
.ra-btn{transition:background-color .35s var(--ease),border-color .35s var(--ease),color .35s var(--ease),transform .35s var(--ease)}
.ra-btn__ic{transition:transform .5s var(--ease)}
.ra-link{transition:background-size .6s var(--ease)}
@media (prefers-reduced-motion:reduce){.ra .ra-hd::before{transform:none!important}.ra .ra-rv .ra-d,.ra .ra-rv h2,.ra .ra-media img{clip-path:none!important}}
`

// Link-uri interne relative la pagina curentă, exact ca Framer („./contact”, „../../contact”): așa merg și în Preview
// (care rulează sub altă adresă de bază) și pe site. La randarea pe server rămân absolute; după montare devin relative.
const RA_ROUTES = ["/blog/stretched-canvas/our-products", "/stretched-canvas/*", "/canvas-fabric/*", "/stretched-canvasss", "/stretched-canvas",
    "/stretcher-bars", "/canvas-fabric", "/canvas-pads", "/frames-easels", "/ovals", "/about", "/contact", "/404"]
export function pageDepth(pathname: string): number {
    const segs = pathname.replace(/\/+$/, "").split("/").filter(Boolean)
    for (const r of RA_ROUTES) {
        const rs = r.split("/").filter(Boolean)
        if (rs.length > segs.length) continue
        const tail = segs.slice(segs.length - rs.length)
        if (rs.every((x, i) => x === "*" || x === tail[i])) return rs.length
    }
    return 0
}
export function relTo(href: string, depth: number) {
    if (!href || href[0] !== "/" || href.startsWith("//")) return href
    const prefix = depth <= 1 ? "./" : "../".repeat(depth - 1)
    return prefix + href.slice(1)
}
export function useRel() {
    const [depth, setDepth] = React.useState<number | null>(null)
    React.useEffect(() => {
        if (typeof window !== "undefined") setDepth(pageDepth(window.location.pathname))
    }, [])
    return (href: string) => (depth === null ? href : relTo(href, depth))
}

// Navigarea internă trece prin Link-ul Framer (ca în codul compilat al site-ului live): pagina se dă prin webPageId, iar paginile CMS
// prin pathVariables cu ID-ul câmpului Slug al colecției. Așa merge în Preview și pe site; o ancoră simplă dă 404 în Preview.
// ID-urile vin din proiectul COPIE (framer.getNode). Parametrii de interogare (?reason=…) nu se pot trece prin Link.
const RA_PAGES: Record<string, string> = {
    "/": "augiA20Il", "/about": "NcK9hlssR", "/contact": "s8na8X1Eu", "/stretched-canvas": "CI2nI6_Ar", "/stretched-canvasss": "nXsljnxDE",
    "/canvas-fabric": "x2PTl6Q7_", "/canvas-pads": "a4ncwhQdq", "/ovals": "mJzuLAe83", "/frames-easels": "ZSKP52lfl",
}
const RA_CMS: [RegExp, string, string][] = [
    [/^\/stretched-canvas\/([^/]+)$/, "XAJIijydB", "o4EuNFaxh"],
    [/^\/canvas-fabric\/([^/]+)$/, "KgxPv6zRR", "GHy6ZVML3"],
    [/^\/blog\/([^/]+)\/our-products$/, "qfqCrAMRU", "kdS4CudLQ"],
    [/^\/(stretcher-bars)$/, "Y02ll4EvC", "PGlL7Mi5x"],
]
export function linkTarget(href: string): { webPageId: string; pathVariables?: Record<string, string> } | null {
    if (!href || href[0] !== "/") return null
    const path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/"
    if (RA_PAGES[path]) return { webPageId: RA_PAGES[path] }
    for (const [re, id, slugVar] of RA_CMS) {
        const m = path.match(re)
        if (m) return { webPageId: id, pathVariables: { [slugVar]: m[1] } }
    }
    return null
}
// Fluxul produs → cerere și LISTA DE MOSTRE (ca un coș, fără prețuri).
// - Lista: produsele adăugate de vizitator (buton pe pagina de produs și pe carduri), păstrate 30 de zile în acest browser
//   (localStorage). Meniul arată câte sunt, iar pagina Contact le pune pe toate în formular.
// - Link-ul Framer nu poate duce ?reason=…&product=… până la Contact, deci la clic pe un link spre /contact cu produs,
//   produsul intră în listă, iar motivul (samples/quote) se ține 6 ore în tab (sessionStorage).
const LIST_KEY = "ra-samples"
const REASON_KEY = "ra-request"
export type RaSample = { product: string; option?: string; from?: string }
const sameSample = (a: RaSample, b: RaSample) => a.product === b.product && (a.option || "") === (b.option || "")
export function readSamples(): RaSample[] {
    try {
        const v = JSON.parse(window.localStorage.getItem(LIST_KEY) || "null")
        return v && Date.now() - (v.t || 0) < 30 * 864e5 && Array.isArray(v.items) ? v.items : []
    } catch { return [] }
}
export function writeSamples(items: RaSample[]) {
    try { window.localStorage.setItem(LIST_KEY, JSON.stringify({ t: Date.now(), items: items.slice(0, 12) })) } catch {}
    try { window.dispatchEvent(new Event("ra-samples")) } catch {}
}
export function addSample(x: RaSample) { const l = readSamples(); if (!l.some((y) => sameSample(x, y))) writeSamples([...l, x]) }
export function removeSample(x: RaSample) { writeSamples(readSamples().filter((y) => !sameSample(x, y))) }
export const inSamples = (l: RaSample[], x: RaSample) => l.some((y) => sameSample(x, y))
/** Lista curentă; se actualizează în toate componentele de pe pagină (eveniment) și între taburi (storage). */
export function useSamples(): RaSample[] {
    const [l, setL] = React.useState<RaSample[]>([])
    React.useEffect(() => {
        const f = () => setL(readSamples())
        f()
        window.addEventListener("ra-samples", f)
        window.addEventListener("storage", f)
        return () => { window.removeEventListener("ra-samples", f); window.removeEventListener("storage", f) }
    }, [])
    return l
}
export function readReason(): string {
    try {
        const v = JSON.parse(window.sessionStorage.getItem(REASON_KEY) || "null")
        return v && Date.now() - (v.t || 0) < 6 * 3600e3 ? v.reason || "" : ""
    } catch { return "" }
}
function rememberRequest(href: string) {
    if (!/^\/contact(\?|$)/.test(href)) return
    const q = new URLSearchParams(href.split("?")[1] || "")
    try { window.sessionStorage.setItem(REASON_KEY, JSON.stringify({ reason: q.get("reason") || "", t: Date.now() })) } catch {}
    const product = q.get("product")
    if (!product) return
    const option = q.get("profile") ? `${q.get("profile")} cm profile${q.get("size") ? ` · ${q.get("size")} cm` : ""}` : q.get("width") ? `${q.get("width")} cm wide` : undefined
    addSample({ product, option, from: typeof location !== "undefined" ? location.pathname : undefined })
}
/** Buton „+ Add to sample list” / „✓ In your sample list” (fără navigare). */
export function AddSample({ item, className = "ra-add" }: { item: RaSample; className?: string }) {
    const list = useSamples()
    const on = inSamples(list, item)
    return (
        <button type="button" className={className} aria-pressed={on} onClick={() => (on ? removeSample(item) : addSample(item))}>
            {on ? "✓ In your sample list" : "+ Add to sample list"}
        </button>
    )
}

/** Framer NU livrează valoarea unui `ControlType.Link` dinăuntrul unei liste: în site-ul publicat `href` ajunge GOL.
 *  Verificat pe 27 oct 2026 în HTML-ul de pe www.rafaeloartist.com: `<a class="nl">Factory</a>` și `<a class="tile">` erau fără adresă,
 *  deși `title`/`spec`/`image` din ACELEAȘI elemente de listă (controale String) veneau întregi — deci meniul, panoul de produse,
 *  sertarul de telefon și coloana Contact din subsol nu navigau nicăieri. De aceea linkurile din liste sunt `ControlType.String`,
 *  iar aici completăm orice href lipsă din valorile din cod: întâi după etichetă, apoi după poziție. */
export function fillHref<T extends { href?: string }>(items: T[] | undefined, defs: T[], label: (x: T) => string): T[] {
    const list = items && items.length ? items : defs
    // doar un șir nevid trece: dacă Framer trimite altceva (obiect, gol), href-ul ar ajunge „[object Object]” în HTML
    const ok = (h: unknown): h is string => typeof h === "string" && h.length > 0
    return list.map((x, i) => (ok(x.href) ? x : { ...x, href: defs.find((d) => label(d) === label(x) && ok(d.href))?.href ?? (ok(defs[i]?.href) ? defs[i].href : "/") }))
}

export function RaLink(props: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
    const { href, children, ...rest } = props
    const t = linkTarget(href)
    // onClickCapture: rulează înaintea navigării, iar Framer `Link` nu îl înlocuiește (își pune doar onClick-ul lui)
    const remember = () => rememberRequest(href)
    if (!t) return <a href={href} onClickCapture={remember} {...rest}>{children}</a>
    return (
        <Link href={t} openInNewTab={false} smoothScroll={false}>
            {/* href pus explicit: dacă Link îl rezolvă, îl suprascrie cu calea lui („./contact”); dacă nu, ancora rămâne oricum navigabilă. */}
            <a href={href} onClickCapture={remember} {...rest}>{children}</a>
        </Link>
    )
}

/** Stilul comun; fiecare componentă de pagină îl pune o dată în rădăcina ei. */
export function RaStyle() {
    const still = useIsStaticRenderer()
    return <>
        <style data-ra="" dangerouslySetInnerHTML={{ __html: RA_CSS }} />
        {still && <style dangerouslySetInnerHTML={{ __html: ".ra *,.ra *::before,.ra *::after{animation:none!important;transition:none!important}" }} />}
    </>
}

// Imaginile: CDN-ul Framer micșorează după latura LUNGĂ (`scale-down-to=1024` pe o poză 1536×2048 dă 768×1024)
// și dă AVIF doar pe treptele lui standard (256, 512, 1024, 2048 și originalul); orice altă valoare vine WebP, cu 30–40% mai grea.
// De aceea cerem DOAR treptele standard, dar în srcSet scriem lățimea REALĂ primită (din RA_DIMS, generat din date):
// browserul alege corect, poza nu e neclară și rămâne AVIF.
const STEPS = [256, 512, 1024, 2048]
const dimsOf = (src: string): [number, number] | undefined => (RA_DIMS as any)[(src.split("/").pop() || "").split("?")[0]]
function variants(src: string): { p: number; w: number }[] {
    const d = dimsOf(src)
    const out: { p: number; w: number }[] = []
    for (const p of STEPS) {
        const w = !d ? p : d[0] >= d[1] ? Math.min(p, d[0]) : Math.min(Math.round((p * d[0]) / d[1]), d[0])
        if (!out.some((v) => v.w === w)) out.push({ p, w })
    }
    return out
}
/** Culoarea dominantă a pozei (din date): fundalul cadrului cât timp poza se încarcă, ca să nu apară cadre goale. */
export const tone = (src: string): string | undefined => (RA_COLS as any)[(src.split("/").pop() || "").split("?")[0]]
/** URL de CDN cu cea mai mică treaptă care are cel puțin lățimea `w` (px). */
export function im(src: string, w: number) {
    const vs = variants(src)
    const v = vs.find((x) => x.w >= w) || vs[vs.length - 1]
    return `${src}?scale-down-to=${v.p}`
}
/** Treptele cu lățimea lor reală, până la `max` px (plus treapta imediat peste, ca `max` să fie atins). */
export function srcSet(src: string, max = 1280) {
    const vs = variants(src)
    const i = vs.findIndex((x) => x.w >= max)
    return (i < 0 ? vs : vs.slice(0, i + 1)).map((v) => `${src}?scale-down-to=${v.p} ${v.w}w`).join(", ")
}
/** Telefoanele cu ecran 3× primesc poze pentru 2×: se văd la fel de clar, cu aproape jumătate din greutate.
 *  Se face doar din `sizes` (o intrare în plus cu `min-resolution: 2.5dppx`, lățimea × 0,67); idempotent. */
export function capDpr(sizes: string) {
    if (sizes.includes("min-resolution")) return sizes
    return sizes.split(",").flatMap((p) => {
        const t = p.trim()
        if (t === "auto") return [t]
        const m = t.match(/^(\([^)]*\)\s+)?(.+)$/)
        if (!m) return [t]
        const cond = m[1] ? `${m[1].trim()} and ` : ""
        return [`${cond}(min-resolution: 2.5dppx) calc(${m[2]} * 0.67)`, t]
    }).join(", ")
}
/** `sizes` pentru imaginile încărcate leneș. (9 oct: fără „auto” — ocolea plafonul de 2× de pe telefoanele 3×; mărimile noastre explicite sunt exacte.)
 *  ATENȚIE: „auto” pune din oficiu `contain: size` (300×150) pe <img>. Se folosește DOAR la imaginile cu lățime ȘI înălțime fixate din CSS. */
export const lazySizes = (s: string) => capDpr(s)
/** Înmulțește fiecare lățime din `sizes` cu k (pentru decupajele mărite cu `trim`, care sunt mai late decât cadrul). */
function scaleSizes(sizes: string, k: number) {
    if (k <= 1.01) return sizes
    return sizes.split(",").map((p) => {
        const t = p.trim()
        if (t === "auto") return t
        const m = t.match(/^(\([^)]*\)\s+)?(.+)$/)
        return m ? `${m[1] || ""}calc(${m[2]} * ${k.toFixed(2)})` : t
    }).join(", ")
}
/** `sizes` pentru o fotografie „cover” într-un cadru cu raportul boxAr: dacă poza e mai lată decât cadrul, se vede mărită. */
export function coverSizes(src: string, boxAr: number, sizes: string) {
    const d = dimsOf(src)
    return capDpr(d ? scaleSizes(sizes, Math.max(1, d[0] / d[1] / boxAr)) : sizes)
}
type RaImg = { src: string; alt: string; fit?: string; trim?: number[]; ar?: number }
/** O imagine într-un cadru `.ra-media` cu raport fix (boxAr = lățime/înălțime).
 *  Fotografiile umplu cadrul (cover). Decupajele se încadrează după zona reală a produsului (`trim`, calculată din fișier),
 *  cu margine `pad`: produsul umple cadrul și nu e tăiat niciodată.
 *  `sizes` = lățimea CADRULUI pe fiecare ecran (ca în HTML); pentru decupaje se înmulțește singur cu mărirea. */
export function Pic(props: { img: RaImg; boxAr?: number; pad?: number; w?: number; sizes?: string; eager?: boolean; alt?: string }) {
    const { img, boxAr = 1, pad = 0.07, w = 640, sizes = "(max-width: 809.98px) calc(100vw - 32px), 400px", eager = false } = props
    const alt = props.alt ?? img.alt
    let sc = 1, left = 0, top = 0
    const trimmed = img.fit === "contain" && !!img.trim
    if (trimmed) {
        const [x0, y0, x1, y1] = img.trim as number[]
        const ar = img.ar || 1
        const cw = x1 - x0, ch = (y1 - y0) / ar
        const aw = 1 - 2 * pad, ah = 1 / boxAr - 2 * pad
        sc = Math.min(aw / cw, ah / ch)
        left = (1 - cw * sc) / 2 - x0 * sc
        top = ((1 / boxAr - ch * sc) / 2 - (y0 / ar) * sc) * boxAr
    }
    const d = dimsOf(img.src)
    const k = trimmed ? sc : img.fit === "contain" || !d ? 1 : Math.max(1, d[0] / d[1] / boxAr)
    const sz = capDpr(scaleSizes(sizes, k))
    const common = { src: im(img.src, Math.round(w * Math.max(1, k))), srcSet: srcSet(img.src, 2048), sizes: eager || trimmed ? sz : lazySizes(sz), alt, decoding: "async" as const, ...(eager ? { fetchpriority: "high" } : { loading: "lazy" as const }) }
    if (!trimmed) return <img {...common} style={{ objectFit: img.fit === "contain" ? "contain" : "cover", backgroundColor: img.fit === "contain" ? undefined : tone(img.src) }} />
    return <img {...common} className="ra-pic-trim" style={{ width: `${(sc * 100).toFixed(3)}%`, left: `${(left * 100).toFixed(3)}%`, top: `${(top * 100).toFixed(3)}%`, aspectRatio: String(img.ar || 1) }} />
}

/** Valori scurte care nu se rup urât: bucățile dintre „ · ” rămân întregi (dacă sunt scurte), la fel cuvintele cu cratimă.
 *  Textul rămâne curat (fără caractere invizibile), ruperea e controlată doar din CSS. */
export function Nw({ t }: { t: any }) {
    if (typeof t !== "string") return <>{t}</>
    const hy = (seg: string, k: string) => seg.split(/(\S+-\S+)/).map((p, j) => (/\S-\S/.test(p) ? <span key={k + j} className="ra-nw">{p}</span> : p))
    const segs = t.split(/\s+·\s+/)
    if (segs.length === 1) return <>{hy(t, "h")}</>
    return <>{segs.map((seg, i) => (
        <React.Fragment key={i}>{i > 0 && "\u00a0· "}{seg.length <= 20 ? <span className="ra-nw">{seg}</span> : hy(seg, i + "h")}</React.Fragment>
    ))}</>
}

/** Decupajele, desenele și pozele cu cote se arată întregi; fotografiile și texturile umplu cadrul (câmpul `fit` din date, după inventar). */
export function fit(img: { src: string; fit?: string }) {
    return img.fit === "contain" ? "ra-media--cut" : "ra-media--photo"
}

export function Arrow() {
    return (
        <span className="ra-btn__ic" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
    )
}

export function Button(props: { href: string; children: React.ReactNode; variant?: "primary" | "ghost" }) {
    return (
        <RaLink className={`ra-btn ra-btn--${props.variant || "primary"}`} href={props.href}>
            <span>{props.children}</span>
            <Arrow />
        </RaLink>
    )
}

export function parseProfile(p: string): [number, number] {
    const m = p.replace(/cm/, "").split("×").map((x) => parseFloat(x.trim()))
    return [m[0] || 2, m[1] || 4]
}

/** Geometria desenului de profil (unități SVG; S = 64 pe centimetru, aceeași scară pentru toate profilele). */
export function profileGeom(name: string) {
    const [h, w] = parseProfile(name)
    const S = 64, pad = 64, padR = 120
    const W = w * S, H = h * S, lipW = 0.7 * S, lipH = 0.3 * S, r = 0.1 * S
    const vbW = 6 * S + pad + padR, vbH = 4 * S + lipH + pad * 2
    const x0 = pad + (6 * S - W) / 2, y0 = pad + lipH + (4 * S - H) / 2
    return { h, w, S, W, H, lipW, lipH, r, vbW, vbH, x0, y0 }
}
// Profilul în secțiune, desenat la aceeași scară pentru toate (desen tehnic: fill Surface 3, contur Ink, cote în text).
// Buza de pe muchia exterioară e rotunjită sus, ca bara reală (Rafael, 28 oct 2026: „puțin rotunjită, nu dreaptă”).
// `trace`: conturul se trasează singur la montare (animație CSS simplă, merge și pe site-ul publicat; oprită la „reduced motion”).
export function ProfileDrawing({ name, trace = false }: { name: string; trace?: boolean }) {
    const { h, w, W, H, lipW, lipH, r, vbW, vbH, x0, y0 } = profileGeom(name)
    return (
        <svg viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={`Cross-section of the ${name} cm stretcher bar, drawn to scale`} className={trace ? "ra-trace" : undefined}>
            <path d={`M ${x0 + r} ${y0 + H} H ${x0 + W - r} Q ${x0 + W} ${y0 + H} ${x0 + W} ${y0 + H - r} V ${y0 + r} Q ${x0 + W} ${y0} ${x0 + W - r} ${y0}
                H ${x0 + lipW + r} Q ${x0 + lipW} ${y0} ${x0 + lipW} ${y0 - lipH * 0.45}
                C ${x0 + lipW} ${y0 - lipH * 1.15} ${x0} ${y0 - lipH * 1.15} ${x0} ${y0 - lipH * 0.45} V ${y0 + H - r} Q ${x0} ${y0 + H} ${x0 + r} ${y0 + H} Z`}
                fill="#F3F3F0" stroke="#111111" strokeWidth="1.5" strokeLinejoin="round" pathLength={1} className="ra-dp" />
            <path d={`M ${x0 - 6} ${y0 + H * 0.85} V ${y0 - lipH - 6} H ${x0 + W + 12}`} fill="none" stroke="#111111" strokeWidth="3" strokeLinecap="round" pathLength={1} className="ra-dp" />
            <g stroke="#5F5F5B" strokeWidth="1">
                <path d={`M ${x0} ${y0 + H + 28} H ${x0 + W} M ${x0} ${y0 + H + 20} V ${y0 + H + 36} M ${x0 + W} ${y0 + H + 20} V ${y0 + H + 36}`} />
                <path d={`M ${x0 + W + 28} ${y0} V ${y0 + H} M ${x0 + W + 20} ${y0} H ${x0 + W + 36} M ${x0 + W + 20} ${y0 + H} H ${x0 + W + 36}`} />
            </g>
            <text x={x0 + W / 2} y={y0 + H + 58} textAnchor="middle" fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="16" fontWeight="500" fill="#111111">{w} cm</text>
            <text x={x0 + W + 44} y={y0 + H / 2 + 6} fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="16" fontWeight="500" fill="#111111">{h} cm</text>
        </svg>
    )
}

/** S08 — hârtia milimetrică: grilă de 16 / 80 px, semne de tăiere în colțuri și etichete mono pe margini. */
export function Blueprint(props: { tl?: React.ReactNode; tr?: React.ReactNode; bl?: React.ReactNode; br?: React.ReactNode; plain?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
    const { tl, tr, bl, br, plain, className = "", children, ...rest } = props
    return (
        <div className={`ra-bp${plain ? " ra-bp--plain" : ""} ${className}`} {...rest}>
            <span className="ra-bp__c ra-bp__c--a" aria-hidden="true" /><span className="ra-bp__c ra-bp__c--b" aria-hidden="true" />
            <span className="ra-bp__c ra-bp__c--c" aria-hidden="true" /><span className="ra-bp__c ra-bp__c--d" aria-hidden="true" />
            {tl ? <span className="ra-m ra-bp__l ra-bp__tl">{tl}</span> : null}
            {tr ? <span className="ra-m ra-bp__l ra-bp__tr">{tr}</span> : null}
            {bl ? <span className="ra-m ra-bp__l ra-bp__bl">{bl}</span> : null}
            {br ? <span className="ra-m ra-bp__l ra-bp__br">{br}</span> : null}
            {children}
        </div>
    )
}
/** S08 — apariția la derulare: elementele `.ra-rv` aflate sub ecran la montare apar o singură dată, când intră în cadru.
 *  Ce e deja în ecran nu clipește. În editor, la randarea pe server, fără IntersectionObserver sau la „reduced motion”, totul rămâne vizibil. */
export function useReveal(root: React.RefObject<HTMLElement>) {
    const still = useIsStaticRenderer()
    React.useEffect(() => {
        const el = root.current
        if (!el || still || typeof IntersectionObserver === "undefined") return
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const vh = window.innerHeight || 800
        const wait = Array.from(el.querySelectorAll<HTMLElement>(".ra-rv")).filter((x) => x.getBoundingClientRect().top > vh * 0.94)
        if (!wait.length) return
        wait.forEach((x) => x.classList.add("ra-rv--wait"))
        wait.forEach((x) => { const sib = x.parentElement ? Array.from(x.parentElement.children).filter((c) => c.classList.contains("ra-rv")) : []; const i = sib.indexOf(x); if (sib.length > 1 && i > 0) x.style.setProperty("--rv-i", String(Math.min(i, 6))) })
        const io = new IntersectionObserver((es) => es.forEach((e) => {
            if (!e.isIntersecting) return
            e.target.classList.remove("ra-rv--wait")
            e.target.classList.add("ra-rv--in")
            io.unobserve(e.target)
        }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 })
        wait.forEach((x) => io.observe(x))
        return () => { io.disconnect(); wait.forEach((x) => x.classList.remove("ra-rv--wait", "ra-rv--in")) }
    }, [still])
}
/** T1 / FX8 — pânză pe șasiu în 3D, desenată din dimensiunile reale (cm), doar cu CSS 3D (fără WebGL, ~0 KB).
 *  Fața și laturile = partea grunduită a pozei macro reale (split „tb”: jumătatea de jos; „lr”: jumătatea dreaptă).
 *  Spatele = pânza crudă, cu șasiul de lemn pe margini, lat cât profilul ales.
 *  Se rotește trăgând orizontal (pe verticală pagina derulează normal); are o mișcare lentă de repaus; la „reduced motion” stă. */
export function Canvas3D(props: { img: RaImg & { split?: string }; w: number; h: number; d: number; bar: number; max?: number; sway?: boolean; scroll?: boolean; label: string; className?: string }) {
    const { img, w, h, d, bar, max = 320, sway = true, scroll = false, label, className = "" } = props
    const k = max / Math.max(w, h)
    const box = React.useRef<HTMLDivElement>(null)
    const drag = React.useRef<{ x: number; y: number; rx: number; ry: number } | null>(null)
    const rot = React.useRef({ rx: -14, ry: -36 })
    const apply = () => { const b = box.current; if (b) { b.style.setProperty("--rx", rot.current.rx + "deg"); b.style.setProperty("--ry", rot.current.ry + "deg") } }
    const down = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, ...rot.current }; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }
    const move = (e: React.PointerEvent) => {
        const g = drag.current
        if (!g) return
        rot.current = { ry: g.ry + (e.clientX - g.x) * 0.45, rx: Math.max(-55, Math.min(35, g.rx - (e.clientY - g.y) * 0.3)) }
        apply()
    }
    const up = () => { drag.current = null }
    const split = img.split === "lr" ? "lr" : "tb"
    const face = <img src={im(img.src, 640)} srcSet={srcSet(img.src, 1024)} sizes={`${Math.round(max * 1.6)}px`} alt="" loading="lazy" decoding="async" draggable={false} />
    const vars = { "--w": `${(w * k).toFixed(1)}px`, "--h": `${(h * k).toFixed(1)}px`, "--d": `${Math.max(4, d * k).toFixed(1)}px`, "--bar": `${Math.max(3, bar * k).toFixed(1)}px`, "--raw": tone(img.src) || "#D8D2C4", height: `${Math.round(max * 1.35)}px` } as React.CSSProperties
    return (
        <div className={`ra-c3${sway ? " ra-c3--sway" : ""}${scroll ? " ra-c3--scroll" : ""} ${className}`} style={vars} role="img" aria-label={label}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className="ra-c3__s"><div className="ra-c3__i"><div className="ra-c3__b" ref={box}>
                <div className={`f fr ${split}`}>{face}</div>
                <div className="f bk" />
                <div className={`f sr ${split}`}>{face}</div>
                <div className={`f sl ${split}`}>{face}</div>
                <div className={`f st ${split}`}>{face}</div>
                <div className={`f sb ${split}`}>{face}</div>
            </div></div></div>
        </div>
    )
}

