import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import { RaStyle, Button, im, srcSet, fit, RaLink, Pic, Nw, lazySizes, coverSizes, tone, capDpr, AddSample, useSamples, parseProfile } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"
import CanvasModel from "./RaModel3D.tsx"
import { ProfileCinema } from "./RaProfile.tsx"
import RaPacking from "./RaPacking.tsx"
import { MacroImage, MacroCompare, MacroStyle, MacroLens, macroBake, macroAlt, macroAspect } from "./RaMacro.tsx"

// Pagina de produs v2, refăcută după analiza din design/metoda/cercetare/M5 (feedback Rafael 8 oct: „e groaznic”).
// Principii: materialul e eroul (macro cu lupă pe primul ecran) · ceva de ales (mostrele celor 10 pânze, ca la Kvadrat;
// profilul sau lățimea, ca selectorul de dimensiuni) · fiecare dată apare o singură dată · profilul desenat vectorial la scară (V-E5)
// · nicio imagine repetată · fără tab-uri sau acordeoane (B8). Produsul vine din CMS (slug), conținutul din RaData (sursa unică).

const SITE = "https://www.rafaeloartist.com"
type Img = { src: string; alt: string; fit?: string }
type Item = Record<string, any>

const CSS = `
html{scroll-padding-top:96px}
.pd-top{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);grid-template-areas:"gal side";gap:56px;align-items:start;padding:20px 0 96px}
.pd-gal{grid-area:gal;display:grid;gap:12px}
.pd-side{grid-area:side;position:sticky;top:96px;display:grid;gap:28px}
.pd-head{display:grid;gap:16px}
.pd-buy{display:grid;gap:28px}
.pd-eyebrow{color:var(--ink2)}
.pd-h1{display:grid;gap:8px}
.pd-h1 .pd-name{font-size:40px;line-height:1.1;letter-spacing:-0.02em;font-weight:600}
.pd-h1 .pd-desc{font-size:17px;line-height:1.5;font-weight:400;color:var(--ink2)}
.pd-chips{display:flex;flex-wrap:wrap;gap:8px}
.pd-chips li{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 14px;border-radius:999px;background:var(--bg2)}
.pd-chips li::before{content:"";width:8px;height:8px;border-radius:999px;background:var(--ink)}
.pd-block{display:grid;gap:12px}
.pd-label{display:flex;justify-content:space-between;gap:16px}
.pd-label b{font-weight:600}
.pd-sw{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.pd-sw a{display:block;aspect-ratio:1/1;border-radius:12px;overflow:hidden;outline:1px solid var(--line);outline-offset:-1px;transition:outline-color .2s ease}
.pd-sw a:hover{outline-color:var(--ink)}
.pd-sw a[aria-current="page"]{outline:2px solid var(--ink);outline-offset:2px}
.pd-sw img{width:100%;height:100%;object-fit:cover;display:block}
.pd-opts{display:flex;flex-wrap:wrap;gap:8px}
.pd-opt{min-height:48px;padding:0 16px;border-radius:12px;border:1px solid var(--line-s);background:var(--bg);cursor:pointer;font-weight:600;font-variant-numeric:tabular-nums;display:inline-flex;align-items:center;gap:8px;transition:background-color .2s ease,border-color .2s ease,color .2s ease,transform .15s ease}
.pd-opt:hover{border-color:var(--ink)}
.pd-opt[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.pd-cta{display:grid;gap:12px}
.pd-cta .ra-btn{width:100%;justify-content:space-between}
.pd-badges{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;border-top:1px solid var(--line);padding-top:20px}
.pd-badges li{display:grid;gap:8px;align-content:start;color:var(--ink2)}
.pd-badges svg{color:var(--ink)}
.pd-minor{display:flex;flex-wrap:wrap;gap:8px 24px;color:var(--ink2)}
.pd-link{background:none;border:0;padding:0;cursor:pointer;color:var(--acc-t);font-weight:600;text-decoration:none}
.pd-list{align-items:center}
.pd-unitrow{display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px}
.pd-unit{display:inline-flex;padding:4px;border-radius:999px;border:1px solid var(--line-s);background:var(--bg)}
.pd-unit button{min-height:36px;min-width:56px;padding:0 14px;border:0;border-radius:999px;background:none;font:inherit;font-weight:600;color:var(--ink2);cursor:pointer;transition:background-color .2s ease,color .2s ease}
.pd-unit button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.pd-stage{position:relative;aspect-ratio:1/1;border-radius:24px;overflow:hidden;background:var(--bg2)}
.pd-stage img{width:100%;height:100%;display:block}
.pd-stage .is-cut{object-fit:contain;padding:8%}
.pd-stage .is-photo{object-fit:cover}
.pd-lens{position:absolute;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:999px;border:3px solid var(--bg);background-repeat:no-repeat;pointer-events:none}
.pd-hint{position:absolute;left:16px;bottom:16px;display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;background:var(--bg);color:var(--ink)}
.pd-thumbs{display:flex;gap:12px}
.pd-full{position:absolute;right:12px;top:12px;z-index:2;width:44px;height:44px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);display:grid;place-items:center;cursor:pointer;transition:transform .15s ease}
.pd-full:active{transform:scale(.94)}
.pd-view{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:var(--bg);color:var(--ink);overflow:hidden}
.pd-view::backdrop{background:var(--bg)}
.pd-view__top{position:absolute;top:0;left:0;right:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 16px;background:var(--bg)}
.pd-view__track{display:flex;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior:contain}
.pd-view__track::-webkit-scrollbar{display:none}
.pd-view__slide{flex:0 0 100%;height:100%;margin:0;padding:72px 24px 24px;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:16px;scroll-snap-align:center}
.pd-view__slide img{width:100%;height:100%;min-height:0;object-fit:contain}
.pd-view__slide figcaption{text-align:center;color:var(--ink2)}
.pd-view__rm{min-height:0;height:100%;display:grid;place-items:center;container-type:size}
.pd-view__rm>.rm{width:min(100cqw,calc(100cqh * var(--box)));border-radius:0}
.pd-view__nav{position:absolute;top:50%;width:52px;height:52px;margin-top:-26px;border-radius:999px;border:1px solid var(--line-s);background:var(--bg);display:grid;place-items:center;cursor:pointer;z-index:2}
.pd-view__nav[disabled]{opacity:.35;cursor:default}
.pd-view__prev{left:16px}.pd-view__next{right:16px}
@media (hover:none){.pd-view__nav{display:none}}
.pd-thumb{width:96px;height:96px;padding:0;border-radius:16px;overflow:hidden;border:1px solid var(--line);background:var(--bg2);cursor:pointer;flex:none}
.pd-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.pd-thumb[aria-pressed="true"]{border:2px solid var(--ink)}
.pd-cap{color:var(--ink2)}
.pd-sec{padding:112px 0}
.pd-sec--alt{background:var(--bg2)}
.pd-split{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:64px;align-items:center}
.pd-split--rev{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}
.pd-mat{position:relative;border-radius:24px;overflow:hidden;aspect-ratio:4/3}
.pd-mat--rm{overflow:visible;aspect-ratio:auto}
/* T11 — crud ↔ grunduit */
.pd-rp .pd-rp__l{position:absolute;inset:0;overflow:hidden}
.pd-rp .pd-rp__l img{position:absolute;max-width:none;object-fit:cover}
.pd-rp .tb img{left:0;width:100%;height:200%}.pd-rp .tb.raw img{top:0}.pd-rp .tb.pri img{bottom:0}
.pd-rp .lr img{top:0;height:100%;width:200%}.pd-rp .lr.raw img{left:0}.pd-rp .lr.pri img{right:0}
.pd-rp__line{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--bg);pointer-events:none}
.pd-rp__line span{position:absolute;top:50%;left:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:999px;background:var(--bg);display:grid;place-items:center;color:var(--ink)}
.pd-rp__in{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}
.pd-rp__in:focus-visible+.pd-rp__line span{outline:2px solid var(--ink);outline-offset:2px}
/* T2 — textura vie */
.pd-feel{padding:0 0 96px}
.pd-feel__box{position:relative;border-radius:24px;overflow:hidden;aspect-ratio:21/9;background:var(--bg3);isolation:isolate}
.pd-feel__box>img,.pd-feel__box canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.pd-feel__box>.rm{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;border-radius:0}
.pd-feel__box canvas{touch-action:pan-y;opacity:0;transition:opacity .6s ease}
.pd-feel__box canvas.on{opacity:1}
.pd-feel__txt{position:absolute;left:32px;bottom:28px;right:32px;display:grid;gap:8px;pointer-events:none;color:#fff;mix-blend-mode:difference}
.pd-feel__txt .ra-xl{font-size:clamp(40px,9cqi,128px);white-space:normal;text-wrap:balance;line-height:.9}
.pd-feel__hint{position:absolute;right:16px;top:16px;display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;background:var(--bg);color:var(--ink);pointer-events:none}
/* FX8 — configurator */
.pd-conf{display:grid;gap:16px;align-content:start}
.pd-conf__stage{border-radius:24px;background:var(--bg2);display:grid;place-items:center;padding:24px 8px;min-height:420px}
.pd-conf__draw{border-radius:24px;background:var(--bg2);padding:24px 24px 16px;display:grid;justify-items:center;gap:8px}
.pd-conf__draw svg{width:100%;max-width:360px;height:auto;overflow:visible}
.pd-conf__draw p{color:var(--ink2);text-align:center}
.pd-size{display:grid;gap:14px}
.pd-size label{display:grid;grid-template-columns:76px 1fr 64px;align-items:center;gap:12px}
.pd-size output{font-weight:600;text-align:right;font-variant-numeric:tabular-nums}
.pd-size input[type=range]{width:100%;accent-color:var(--ink);min-height:44px}
.pd-mat img{display:block;width:100%;height:100%;object-fit:cover}
.pd-tag{position:absolute;display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:999px;background:var(--bg);color:var(--ink);font-weight:600}
.pd-legend{display:grid;border-top:1px solid var(--line)}
.pd-legend div{display:grid;grid-template-columns:120px 1fr;gap:16px;padding:16px 0;border-bottom:1px solid var(--line)}
.pd-legend dt{color:var(--ink2)}
.pd-legend dd{font-weight:600}
.pd-draw{display:grid;gap:16px;justify-items:center;padding:48px 32px;border-radius:24px;background:var(--bg2)}
.pd-draw svg{width:100%;max-width:520px;height:auto;overflow:visible}
.pd-draw p{color:var(--ink2);text-align:center}
.pd-spec{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:48px 40px;align-items:start}
.pd-spec>div{display:grid;gap:48px}
.pd-spec section{display:grid;gap:4px;align-content:start}
.pd-spec h3{padding-bottom:12px;border-bottom:1px solid var(--ink)}
.pd-spec dl div{display:grid;gap:2px;padding:12px 0;border-bottom:1px solid var(--line)}
.pd-spec dt{color:var(--ink2)}
.pd-spec dd{font-weight:600}
.pd-head2{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:48px}
.pd-sample{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-radius:24px;overflow:hidden;background:var(--bg2)}
.pd-sample figure{min-height:420px}
.pd-sample img{width:100%;height:100%;object-fit:cover;display:block}
.pd-sample>div{display:grid;gap:24px;align-content:center;padding:56px}
.pd-more{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.pd-more a{display:grid;gap:12px;text-decoration:none;color:inherit}
.pd-more figure{aspect-ratio:1/1;border-radius:16px;overflow:hidden}
.pd-more figure .rm{height:100%}
.pd-bar{display:none}
@container (max-width:1100px){
 .pd-top{grid-template-columns:minmax(0,1fr);grid-template-areas:none;gap:24px}
 .pd-gal,.pd-side{grid-area:auto}
 .pd-side{display:contents}
 .pd-head{order:1}.pd-gal{order:2;width:100%}.pd-buy{order:3}
 .pd-head,.pd-buy,.pd-gal,.pd-block{min-width:0}
 .pd-split,.pd-split--rev{grid-template-columns:1fr;gap:40px}
 .pd-spec{grid-template-columns:repeat(2,minmax(0,1fr))}
 .pd-more{grid-template-columns:repeat(2,minmax(0,1fr))}
 .pd-sample>div{padding:40px}
}
@container (max-width:809.98px){
 .pd-top{grid-template-columns:minmax(0,1fr);grid-template-areas:none;gap:24px;padding:12px 0 64px}
 .pd-head,.pd-buy,.pd-gal,.pd-block{min-width:0}
 .pd-gal,.pd-side{grid-area:auto}
 .pd-side{display:contents}
 .pd-head{order:1}.pd-gal{order:2}.pd-buy{order:3}
 .pd-sw{gap:8px}
 .pd-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 .pd-opt{justify-content:center;padding:0 12px}
 .pd-thumb{width:72px;height:72px}
 .pd-lens{width:140px;height:140px;margin:-70px 0 0 -70px}
 .pd-sec{padding:72px 0}
 .pd-spec{grid-template-columns:1fr;gap:32px}
 .pd-sample{grid-template-columns:1fr}
 .pd-sample figure{min-height:0;aspect-ratio:4/3}
 .pd-sample>div{padding:32px 24px}
 .pd-legend div{grid-template-columns:96px 1fr}
 .pd-draw{padding:32px 16px}
 .pd-draw svg text{font-size:28px}
 .pd-feel{padding:0 0 64px}
 .pd-feel__box{aspect-ratio:4/5}
 .pd-feel__txt{left:20px;right:20px;bottom:20px}
 .pd-conf__stage{min-height:340px}
 .pd-bar[data-show="true"]{display:flex;position:sticky;bottom:0;z-index:6;padding:12px 16px;background:var(--bg);border-top:1px solid var(--line)}
 .pd-bar .ra-btn{flex:1;justify-content:space-between}
}
@media (max-width:809.98px){html{scroll-padding-top:80px;scroll-padding-bottom:88px}}
@media (prefers-reduced-motion:reduce){.pd-more img{transition:none}}
@media print{header,footer,nav,.pd-cta,.pd-list,.pd-unit,.pd-bar,.pd-full,.pd-view,.pd-thumbs,.pd-sw,.pd-opts,.pd-more-sec,.pd-sample .ra-actions,.pd-hint{display:none!important}.pd-side{position:static}.pd-sec{padding:24px 0}.ra{container-type:normal}}
`

// iconițe cu linie de 1.5px (V-E6)
const Icon = ({ d }: { d: string }) => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const IC = {
    factory: "M3 24V12l6 4v-4l6 4v-4l6 4V5h4v19zM3 24h22",
    wedge: "M5 21L21 7v14zM9 21v-3",
    drop: "M14 4c4 5 7 8.5 7 12a7 7 0 0 1-14 0c0-3.5 3-7 7-12zM10 17a4 4 0 0 0 4 4",
    layers: "M14 4l10 5-10 5L4 9zM4 14l10 5 10-5M4 19l10 5 10-5",
    roll: "M6 8a3 5 0 1 0 0 12h16V8zM6 8h16M19 14h3",
}



// Iconițe de interfață (linie 1.5, ca restul): închide, înapoi, înainte, ecran complet
const svg = (d: string) => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
const UI = {
    close: svg("M5 5l10 10M15 5L5 15"),
    prev: svg("M12 4l-6 6 6 6"),
    next: svg("M8 4l6 6-6 6"),
    expand: svg("M12 3h5v5M8 17H3v-5M17 3l-6 6M3 17l6-6"),
    swap: svg("M7 5L3 10l4 5M13 5l4 5-4 5"),
}

// Vizualizator pe tot ecranul: <dialog> nativ (Esc, focus și fundalul inert le face browserul), glisare cu scroll-snap,
// săgeți pe tastatură și butoane pe desktop. Pozele întregi (contain), la lățimea ecranului (plafon 2× pe telefon).
function Viewer({ images, macro, start, onClose }: { images: Img[]; macro: Img; start: number; onClose: () => void }) {
    const dlg = React.useRef<HTMLDialogElement>(null)
    const track = React.useRef<HTMLDivElement>(null)
    const [i, setI] = React.useState(start)
    React.useEffect(() => {
        const d = dlg.current
        if (d && !d.open && d.showModal) d.showModal()
        const html = document.documentElement
        const prev = html.style.overflow
        html.style.overflow = "hidden"
        const t = track.current
        if (t) t.scrollLeft = start * t.clientWidth
        return () => { html.style.overflow = prev }
    }, [])
    const go = (k: number) => {
        const t = track.current
        if (!t) return
        const n = Math.max(0, Math.min(images.length - 1, k))
        t.scrollTo({ left: n * t.clientWidth, behavior: "smooth" })
    }
    const onScroll = () => { const t = track.current; if (t) setI(Math.round(t.scrollLeft / Math.max(1, t.clientWidth))) }
    const key = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1) }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1) }
    }
    return (
        <dialog ref={dlg} className="pd-view" aria-label="Product photos" onClose={onClose} onKeyDown={key}>
            <div className="pd-view__top">
                <span className="ra-muted" aria-live="polite">{i + 1} / {images.length}</span>
                <button type="button" className="pd-full" style={{ position: "static" }} onClick={() => dlg.current?.close()} aria-label="Close">{UI.close}</button>
            </div>
            <div ref={track} className="pd-view__track" onScroll={onScroll}>
                {images.map((m, k) => (
                    <figure key={k} className="pd-view__slide" aria-label={`Photo ${k + 1} of ${images.length}`}>
                        {m === macro && m.fit !== "contain"
                            ? <div className="pd-view__rm"><MacroImage img={m} ratio={macroAspect(m)} zoom={false} sheen={false} eager={Math.abs(k - start) <= 1} alt={macroAlt(m)} sizes="(max-width: 809.98px) calc(100vw - 48px), calc((100vh - 160px) * 0.75)" /></div>
                            : <img src={im(m.src, 1080)} srcSet={srcSet(m.src, 2048)} sizes={capDpr("calc(100vw - 48px)")} alt={m.alt} decoding="async"
                                loading={Math.abs(k - start) <= 1 ? undefined : "lazy"} />}
                        <figcaption>{m === macro ? macroAlt(m) : m.alt}</figcaption>
                    </figure>
                ))}
            </div>
            {images.length > 1 && <>
                <button type="button" className="pd-view__nav pd-view__prev" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous photo">{UI.prev}</button>
                <button type="button" className="pd-view__nav pd-view__next" onClick={() => go(i + 1)} disabled={i === images.length - 1} aria-label="Next photo">{UI.next}</button>
            </>}
        </dialog>
    )
}

// Unități: datele sunt în cm; pentru cumpărătorii din export, Technical data se poate afișa în inch (m → yd).
// Alegerea se ține în browser (localStorage) și rămâne aceeași pe toate paginile de produs.
const fmtU = (x: number) => (x < 10 ? String(Math.round(x * 100) / 100) : String(Math.round(x * 10) / 10))
const NUMS = "(\\d+(?:\\.\\d+)?(?:[\\s\\u00a0]*(?:×|,|or|to|–)[\\s\\u00a0]*\\d+(?:\\.\\d+)?)*)"
function toImperial(t: any) {
    if (typeof t !== "string") return t
    return t
        .replace(new RegExp(NUMS + "[\\s\\u00a0]cm\\b", "g"), (_m: string, n: string) => n.replace(/\d+(?:\.\d+)?/g, (x) => fmtU(parseFloat(x) / 2.54)) + "\u00a0in")
        .replace(/(\d+(?:\.\d+)?)[\s\u00a0]m\b/g, (_m: string, n: string) => fmtU(parseFloat(n) * 1.0936) + "\u00a0yd")
}
function useUnit(): ["cm" | "in", (u: "cm" | "in") => void] {
    const [u, setU] = React.useState<"cm" | "in">("cm")
    React.useEffect(() => { try { if (window.localStorage.getItem("ra-unit") === "in") setU("in") } catch {} }, [])
    return [u, (x) => { setU(x); try { window.localStorage.setItem("ra-unit", x) } catch {} }]
}

// T2 — textura reală a pânzei, vie sub cursor sau deget (WebGL scris de noi, ~4 KB, fără bibliotecă).
// Poza statică rămâne dedesubt (și e varianta pentru „reduced motion” sau fără WebGL). Pornește doar când e în ecran,
// se oprește în afara lui și când tab-ul e ascuns; densitatea e plafonată (1,5 pe desktop, 1 pe telefon).
function LiveTexture({ img, label }: { img: Img; label: string }) {
    const cv = React.useRef<HTMLCanvasElement>(null)
    const [on, setOn] = React.useState(false)
    React.useEffect(() => {
        const c = cv.current
        if (!c || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
        const gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) as WebGLRenderingContext | null
        if (!gl) return
        const touch = window.matchMedia?.("(hover: none)").matches
        const vs = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}"
        const fs = "precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 m;uniform float time,amp,ca,ta;" +
            "void main(){vec2 s=ca>ta?vec2(1.,ta/ca):vec2(ca/ta,1.);vec2 tuv=(v-.5)*s+.5;vec2 d=v-m;d.x*=ca;float r=length(d);" +
            "float w=sin(r*46.-time*4.2)*exp(-r*5.5)*amp;tuv+=normalize(d+1e-5)*w*.010*s;tuv.y+=sin(tuv.x*7.+time*.7)*.002;" +
            "vec3 col=texture2D(t,tuv).rgb;float sp=pow(max(0.,1.-r*2.2),3.)*.16*amp+max(0.,w)*.09;gl_FragColor=vec4(col+sp,1.);}"
        const sh = (type: number, src: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, src); gl.compileShader(x); return x }
        const pr = gl.createProgram()!
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr)
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
        gl.useProgram(pr)
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
        const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
        const U = (n: string) => gl.getUniformLocation(pr, n)
        let ta = 1.33, ready = false, run = false, raf = 0, mx = .5, my = .5, tmx = .5, tmy = .5, amp = 0, tamp = 0
        const tex = new Image()
        tex.crossOrigin = "anonymous"
        tex.onload = () => {
            try {
                // the photo with its designed primer edge (not turned here: the title sits low, on the primer, as before)
                const src: HTMLImageElement | HTMLCanvasElement = macroBake(img.src, tex, false) || tex
                gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
                ta = src.width / src.height; ready = true; setOn(true); start()
            } catch { /* fără CORS: rămâne poza statică */ }
        }
        // setarea width/height golește pânza: se face doar la o schimbare reală, iar după redimensionare se redesenează (pe telefon, bara de adrese declanșează „resize”)
        const size = () => { const dpr = Math.min(touch ? 1 : 1.5, window.devicePixelRatio || 1); const nw = Math.round(c.clientWidth * dpr), nh = Math.round(c.clientHeight * dpr); if (c.width !== nw || c.height !== nh) { c.width = nw; c.height = nh; gl.viewport(0, 0, nw, nh) } }
        let autoUntil = 0
        const loop = (t: number) => {
            if (!run) return
            if (touch && tamp === 0 && t < autoUntil) { tmx = .5 + Math.cos(t / 1700) * .25; tmy = .5 + Math.sin(t / 2100) * .2; amp += (.55 - amp) * .03 }
            mx += (tmx - mx) * .08; my += (tmy - my) * .08; amp += (tamp - amp) * .05
            gl.uniform2f(U("m"), mx, my); gl.uniform1f(U("time"), t / 1000); gl.uniform1f(U("amp"), amp); gl.uniform1f(U("ca"), c.width / Math.max(1, c.height)); gl.uniform1f(U("ta"), ta)
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
            // când unda s-a stins și nu atinge nimeni, se oprește (nu mai ocupă procesorul); pornește la loc la mișcare
            if (tamp === 0 && amp < 0.01 && t >= autoUntil) { run = false; return }
            raf = requestAnimationFrame(loop)
        }
        let visible = false
        const start = () => { if (ready && visible && !document.hidden && !run) { run = true; size(); if (touch && !autoUntil) autoUntil = performance.now() + 6000; raf = requestAnimationFrame(loop) } }
        const stop = () => { run = false; cancelAnimationFrame(raf) }
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { if (!tex.src) tex.src = im(img.src, Math.min(2048, Math.round(c.clientWidth * Math.min(touch ? 1.5 : 2, window.devicePixelRatio || 1) * 1.2))); start() } else stop() }, { rootMargin: "200px" })
        io.observe(c)
        const onResize = () => { size(); start() }
        const vis = () => (document.hidden ? stop() : start())
        const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = (e.clientY - r.top) / r.height; tamp = 1; start() }
        const lv = () => { tamp = 0 }
        c.addEventListener("pointermove", mv); c.addEventListener("pointerdown", mv); c.addEventListener("pointerleave", lv)
        document.addEventListener("visibilitychange", vis); window.addEventListener("resize", onResize)
        return () => { stop(); io.disconnect(); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerdown", mv); c.removeEventListener("pointerleave", lv); document.removeEventListener("visibilitychange", vis); window.removeEventListener("resize", onResize) }
    }, [img.src])
    return (
        <>
            <MacroImage img={img} ratio={21 / 9} sheen={false} zoom={false} turn={false} alt={img.alt} sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1296px) calc(100vw - 96px), 1200px" />
            <canvas ref={cv} className={on ? "on" : ""} aria-hidden="true" />
        </>
    )
}

// T11 — crud ↔ grunduit: aceeași pânză, cele două fețe din poza macro reală; linia se trage cu mouse-ul, degetul sau tastatura.
function RawPrimed({ img, split, rawLabel, primedLabel }: { img: Img; split: string; rawLabel: string; primedLabel: string }) {
    const [v, setV] = React.useState(50)
    const sp = split === "lr" ? "lr" : "tb"
    const pic = <img src={im(img.src, 1080)} srcSet={srcSet(img.src, 2048)} sizes={lazySizes("(max-width: 809.98px) calc((100vw - 32px) * 1.4), (max-width: 1100px) calc((100vw - 64px) * 1.4), 940px")} alt="" loading="lazy" decoding="async" />
    return (
        <figure className="pd-mat pd-rp" style={{ backgroundColor: tone(img.src) }}>
            <div className={`pd-rp__l pri ${sp}`}>{pic}</div>
            <div className={`pd-rp__l raw ${sp}`} style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>{pic}</div>
            <input className="pd-rp__in" type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} aria-label={`Compare: ${rawLabel} on the left, ${primedLabel} on the right`} />
            <div className="pd-rp__line" style={{ left: `${v}%` }} aria-hidden="true"><span>{UI.swap}</span></div>
            <figcaption className="pd-tag" style={{ left: 16, bottom: 16 }}>{rawLabel}</figcaption>
            <figcaption className="pd-tag" style={{ right: 16, bottom: 16 }}>{primedLabel}</figcaption>
        </figure>
    )
}

function Stage({ images, macro }: { images: Img[]; macro: Img }) {
    const [i, setI] = React.useState(0)
    const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null)
    const [full, setFull] = React.useState(false)
    const box = React.useRef<HTMLDivElement>(null)
    const cur = images[i] || images[0]
    const cut = cur.fit === "contain"
    const isMacro = cur === macro
    const loupe = isMacro && !cut
    const move = (cx: number, cy: number) => {
        const r = box.current?.getBoundingClientRect()
        if (!r || !r.width) return
        setPos({ x: Math.max(0, Math.min(1, (cx - r.left) / r.width)), y: Math.max(0, Math.min(1, (cy - r.top) / r.height)) })
    }
    const key = (e: React.KeyboardEvent) => {
        if (!loupe) return
        const d = e.shiftKey ? 0.1 : 0.04
        const v: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }
        if (!v[e.key]) return
        e.preventDefault()
        setPos((p) => ({ x: Math.max(0, Math.min(1, (p?.x ?? 0.5) + v[e.key][0])), y: Math.max(0, Math.min(1, (p?.y ?? 0.5) + v[e.key][1])) }))
    }
    const bw0 = box.current?.offsetWidth || 680, bh0 = box.current?.offsetHeight || bw0
    const alt0 = isMacro ? macroAlt(cur) : cur.alt
    return (
        <div className="pd-gal">
            <figure className="ra-stack ra-stack--s">
                <div ref={box} className={`pd-stage ra-media ra-enter-img${cut ? " ra-media--cut" : ""}`} style={loupe ? { cursor: "crosshair", touchAction: "pan-y" } : undefined}
                    tabIndex={loupe ? 0 : undefined} role={loupe ? "img" : undefined} aria-label={loupe ? `${alt0}. Magnifier: move it with the mouse, by touch or with the arrow keys.` : undefined}
                    onPointerMove={loupe ? (e) => move(e.clientX, e.clientY) : undefined} onPointerDown={loupe ? (e) => move(e.clientX, e.clientY) : undefined}
                    onPointerLeave={loupe ? (e) => { if (e.pointerType === "mouse") setPos(null) } : undefined} onPointerCancel={loupe ? () => setPos(null) : undefined} onKeyDown={key}>
                    {cut ? <Pic img={cur} pad={0.08} w={1080} sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), 680px" eager />
                        : isMacro ? <MacroImage img={cur} ratio={1} eager sheen={false} zoom={false} alt="" sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), 680px" />
                        : <img className="is-photo" src={im(cur.src, 1280)} srcSet={srcSet(cur.src, 2048)} sizes={coverSizes(cur.src, 1, "(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), 680px")} alt={loupe ? "" : cur.alt} style={{ backgroundColor: tone(cur.src) }} decoding="async" {...(i === 0 ? { fetchpriority: "high" } : {})} />}
                    {loupe && pos && (
                        <MacroLens img={cur} x={pos.x} y={pos.y} w={bw0} h={bh0} zoom={3} d={bw0 < 560 ? 140 : 200} />
                    )}
                    {loupe && !pos && <span className="pd-hint" aria-hidden="true">Move over the canvas to look closer</span>}
                    <button type="button" className="pd-full" onClick={() => { setPos(null); setFull(true) }} aria-label="View photos full screen">{UI.expand}</button>
                </div>
                <figcaption className="pd-cap">{alt0}</figcaption>
            </figure>
            {full && <Viewer images={images} macro={macro} start={i} onClose={() => setFull(false)} />}
            {images.length > 1 && (
                <div className="pd-thumbs" role="group" aria-label="Product photos">
                    {images.map((m, k) => (
                        <button key={k} type="button" className="pd-thumb" aria-pressed={k === i} aria-label={`Show photo ${k + 1} of ${images.length}: ${m === macro ? macroAlt(m) : m.alt}`} onClick={() => { setI(k); setPos(null) }}>
                            {m === macro ? <MacroImage img={m} ratio={1} lite sheen={false} zoom={false} alt="" sizes="(max-width: 809.98px) 72px, 96px" />
                            : <img src={im(m.src, 240)} srcSet={srcSet(m.src, 320)} sizes={coverSizes(m.src, 1, "96px")} alt="" loading="lazy" decoding="async" style={m.fit === "contain" ? { objectFit: "contain", padding: 6 } : undefined} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaProductPage(props: { line: string; slug: string }) {
    const L = RA_DATA.lines[props.line] || RA_DATA.lines["stretched-canvas"]
    const items: Item[] = L.items
    const it: Item = items.find((x) => x.slug === (props.slug || "").trim().toLowerCase()) || items[0]
    const isRoll = L.kind === "rolls"
    const P = RA_DATA.profiles
    const lineHero: Img = L.hero
    const fshort = (f: string) => (/linen/i.test(f) ? "Linen" : /polyester/i.test(f) ? "Cotton blend" : "Cotton")

    // opțiuni: profil (pânză pe șasiu) sau lățime (rolă) — alegerea intră în cerere
    const opts: { key: string; label: string; note: string }[] = isRoll
        ? it.widths.map((w: number) => ({ key: String(w), label: `${w} cm`, note: `${w} cm × ${L.length}` }))
        : it.profiles.map((p: string) => ({ key: p, label: `${p} cm`, note: P[p] ? `${P[p].grade} · recommended up to ${P[p].max}` : "" }))
    const stdIdx = isRoll ? 0 : Math.max(0, it.profiles.findIndex((p: string) => it.std.startsWith(p)))
    const [sel, setSel] = React.useState(stdIdx)
    const opt = opts[sel] || opts[0]
    const [size, setSize] = React.useState({ w: 50, h: 70 })
    const mm = String(P[opt?.key]?.max || "100 × 100").match(/(\d+)\D+(\d+)/)
    const maxW = mm ? +mm[1] : 100, maxH = mm ? +mm[2] : 100
    const sw = Math.min(size.w, maxW), shh = Math.min(size.h, maxH)
    const [pd, pw] = isRoll ? [0, 0] : parseProfile(opt?.key || "2 × 4")
    const ask = (reason: string) => `/contact?reason=${reason}&product=${encodeURIComponent(it.name)}&${isRoll ? "width" : "profile"}=${encodeURIComponent(opt?.key || "")}${isRoll ? "" : `&size=${encodeURIComponent(`${sw} × ${shh}`)}`}`

    const ctaRef = React.useRef<HTMLDivElement>(null)
    const [showBar, setShowBar] = React.useState(false)
    React.useEffect(() => {
        const el = ctaRef.current
        if (!el || typeof IntersectionObserver === "undefined") return
        const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0))
        io.observe(el)
        return () => io.disconnect()
    }, [])

    // pânza pe șasiu: întâi fotografia pânzei, apoi textura (Rafael, 05.11.2026); rola nu are o astfel de poză
    const images: Img[] = isRoll ? [it.macro, lineHero] : [it.main, it.macro, lineHero]
    const chips = isRoll
        ? [`${it.gsm} gsm`, `${it.texture} texture`, fshort(it.fibre), `${Math.min(...it.widths)}–${Math.max(...it.widths)} cm wide`, `${L.length} rolls`]
        : [`${it.gsm} gsm`, `${it.texture} texture`, fshort(it.fibre), it.front || `${it.back} back`, "Acid-free primer"]
    const badges: [string, string][] = isRoll
        ? [[IC.layers, "Primed in 3 coats"], [IC.drop, "Acid-free primer"], [IC.roll, `${L.length} per roll`]]
        : [[IC.factory, "Stretched in Bacău"], [IC.wedge, "Wedges included"], [IC.drop, "Acid-free primer"]]

    const groups: [string, [string, any][]][] = [
        ["Fabric", [["Fibre", it.fibre], ["Weight", `${it.gsm} g/m² · ${it.oz} oz/yd²`], ["Texture", it.texture], ["Primer", L.primer], ["Front", it.front || "Primed"], ["Back", it.back]]],
        isRoll ? ["Roll", [["Widths", `${it.widths.join(" or ")} cm`], ["Length", L.length]]]
            : ["Stretcher", [["Standard profile", it.std], ["Also available", it.profiles.filter((p: string) => !it.std.startsWith(p)).map((p: string) => `${p} cm`).join(", ") || "—"], ["Wedges", it.wedges]]],
        ["Use", [["Recommended for", it.use]]],
        ["Identification", [["Product", it.name], ["Fabric code", it.code], ["Line", L.name], ...(it.twin ? [[isRoll ? "Also stretched as" : "Also on rolls as", it.twin.name] as [string, any]] : [])]],
    ]
    const sides = it.macro_split === "tb"
        ? [{ t: "Back", v: it.back, s: { left: 16, top: 16 } }, { t: "Front", v: it.front || "Primed", s: { left: 16, bottom: 16 } }]
        : [{ t: "Back", v: it.back, s: { left: 16, bottom: 16 } }, { t: "Front", v: it.front || "Primed", s: { right: 16, bottom: 16 } }]
    const more = items.filter((x) => x.slug !== it.slug).sort((a, b) => Math.abs(a.gsm - it.gsm) - Math.abs(b.gsm - it.gsm)).slice(0, 4)
    const crumbs: [string, string][] = [["Home", "/"], [L.name, L.path], [it.name, it.url]]
    const ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Product", name: `${it.name}, ${it.descriptor}`, description: it.summary, url: SITE + it.url, category: L.name,
                image: images.map((m) => m.src), material: it.fibre, ...(it.code ? { productID: it.code } : {}),
                brand: { "@type": "Brand", name: "Rafaelo Art" }, manufacturer: { "@type": "Organization", name: "RAFAELO ART SRL", url: SITE + "/" },
                additionalProperty: [["Weight", `${it.gsm} g/m²`], ["Texture", it.texture], ["Back", it.back], ["Primer", L.primer]].filter(([, v]) => v).map(([k, v]) => ({ "@type": "PropertyValue", name: k, value: v })),
            },
            { "@type": "BreadcrumbList", itemListElement: crumbs.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) },
        ],
    }
    const [unit, setUnit] = useUnit()
    const conv = (v: any) => (unit === "in" ? toImperial(v) : v)
    const mine = { product: it.name, option: opt ? (isRoll ? `${opt.key} cm wide` : `${opt.key} cm profile · ${sw} × ${shh} cm`) : undefined, from: it.url }
    const list = useSamples()
    const updated = new Date(RA_DATA.updated + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    const OptButtons = ({ label }: { label: string }) => (
        <div className="pd-opts" role="group" aria-label={label}>
            {opts.map((o, k) => <button key={o.key} type="button" className="pd-opt" aria-pressed={k === sel} onClick={() => setSel(k)}>{o.label}</button>)}
        </div>
    )

    return (
        <div className="ra">
            <RaStyle />
            <MacroStyle />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

            {/* 1. Primul ecran */}
            <div className="ra-wrap">
                <nav className="ra-crumbs" aria-label="Breadcrumb" style={{ paddingTop: 24 }}>
                    <ol>{crumbs.map(([n, u], i) => <li key={u}>{i < crumbs.length - 1 ? <RaLink href={u}>{n}</RaLink> : <span aria-current="page">{n}</span>}</li>)}</ol>
                </nav>
                <div className="pd-top">
                    <aside className="pd-side" aria-label="Product summary">
                        <div className="pd-head">
                            <p className="pd-eyebrow"><Nw t={[L.name, it.code ? `Code ${it.code}` : null].filter(Boolean).join(" · ")} /></p>
                            <h1 className="pd-h1"><span className="pd-name">{it.name}</span><span className="ra-sr">, </span><span className="pd-desc">{it.descriptor}</span></h1>
                            <ul className="pd-chips" aria-label="Key facts">{chips.map((c) => <li key={c}>{c}</li>)}</ul>
                        </div>
                        <div className="pd-buy">
                            <div className="pd-block">
                                <p className="pd-label"><span>{isRoll ? "Roll" : "Canvas"}: <b>{it.name}</b></span><span className="ra-muted">{items.indexOf(it) + 1} of {items.length}</span></p>
                                <nav aria-label={`Other ${L.name.toLowerCase()}`}>
                                    <ul className="pd-sw">
                                        {items.map((x) => (
                                            <li key={x.slug}>
                                                <RaLink href={x.url} title={`${x.name} · ${x.gsm} gsm`} aria-current={x.slug === it.slug ? "page" : undefined}>
                                                    <MacroImage img={x.macro} split={x.macro_split} ratio={1} alt="" lite sheen={false} zoom={false} sizes="(max-width: 809.98px) 20vw, (max-width: 1100px) 18vw, 90px" />
                                                    <span className="ra-sr">{x.name}, {x.gsm} gsm</span>
                                                </RaLink>
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                            </div>
                            <div className="pd-block">
                                <p className="pd-label"><span>{isRoll ? "Width" : "Stretcher profile"}: <b>{opt.label}</b></span>{!isRoll && sel === stdIdx && <span className="ra-muted">Standard</span>}</p>
                                <OptButtons label={isRoll ? "Choose a width" : "Choose a stretcher profile"} />
                                <p className="ra-muted" aria-live="polite">{opt.note}</p>
                            </div>
                            <div className="pd-cta" ref={ctaRef}>
                                <Button href={ask("samples")}>Request samples</Button>
                                <Button href={ask("quote")} variant="ghost">Request a quote</Button>
                            </div>
                            <p className="pd-minor pd-list"><AddSample item={mine} />{list.length > 0 && <RaLink className="ra-link" href="/contact">View list ({list.length}){"\u00a0"}→</RaLink>}</p>
                            <p className="pd-minor"><span>Prices on request.</span><button type="button" className="pd-link" onClick={() => typeof window !== "undefined" && window.print()}>Print the spec sheet</button></p>
                            <ul className="pd-badges">{badges.map(([d, t]) => <li key={t}><Icon d={d} /><span>{t}</span></li>)}</ul>
                        </div>
                    </aside>
                    <Stage images={images} macro={it.macro} />
                </div>
            </div>

            {/* 1b. T2 — textura vie a acestei pânze */}
            <section className="pd-feel" aria-labelledby="feel-h">
                <div className="ra-wrap">
                    <div className="pd-feel__box">
                        <LiveTexture img={it.macro} label={it.macro.alt} />
                        <div className="pd-feel__txt"><p>Up close · {it.name}</p><h2 id="feel-h" className="ra-xl">Feel the weave.</h2></div>
                        <span className="pd-feel__hint" aria-hidden="true">Move over or touch the canvas</span>
                    </div>
                </div>
            </section>

            {/* 2. Materialul: macro-ul cu cele două fețe */}
            <section className="pd-sec pd-sec--alt" aria-labelledby="mat-h">
                <div className="ra-wrap pd-split">
                    <div className="ra-stack">
                        <p className="ra-muted">The material</p>
                        <h2 id="mat-h" className="ra-d">Two sides, one fabric.</h2>
                        <p className="ra-lead">{it.summary}</p>
                        <dl className="pd-legend">
                            <div><dt>Fibre</dt><dd>{it.fibre}</dd></div>
                            <div><dt>Weight</dt><dd><Nw t={`${it.gsm} g/m² · ${it.oz} oz/yd²`} /></dd></div>
                            <div><dt>Primer</dt><dd>{L.primer}</dd></div>
                        </dl>
                    </div>
                    <div className="pd-mat pd-mat--rm"><MacroCompare img={it.macro} split={it.macro_split} ratio={4 / 3} labels={[it.back ? `Back · ${it.back}` : "Back", `Front · ${it.front || "Primed"}`]}
                        sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), 680px" /></div>
                </div>
            </section>

            {/* 3. Pe șasiu (profil la scară) sau pe rolă */}
            <section className="pd-sec" aria-labelledby="str-h">
                <div className="ra-wrap pd-split pd-split--rev">
                    {isRoll ? (
                        <div className="pd-draw">
                            <svg viewBox="0 0 560 220" role="img" aria-label={`Roll widths ${it.widths.join(" and ")} cm, drawn to scale`}>
                                {it.widths.map((w: number, k: number) => {
                                    const len = (w / 210) * 420
                                    const y = 40 + k * 80
                                    return (
                                        <g key={w}>
                                            <rect x="20" y={y} width={len} height="44" rx="8" fill={k === sel ? "#EEEEEB" : "#FFFFFF"} stroke="#161616" strokeWidth={k === sel ? 2 : 1} />
                                            <text x={32 + len} y={y + 28} fontFamily="Inter, sans-serif" fontSize="17" fontWeight="600" fill="#161616">{w} cm</text>
                                        </g>
                                    )
                                })}
                            </svg>
                            <p>{`Widths drawn to scale · ${L.length} per roll`}</p>
                        </div>
                    ) : (
                        <div className="pd-conf">
                            <CanvasModel w={sw} h={shh} profile={opt.key} macro={it.macro} split={it.macro_split} backTint={it.back_tint} blackFront={/black/i.test(it.front || "")} poster={it.main}
                                label={`${it.name} on a ${opt.key} cm stretcher bar, ${sw} × ${shh} cm, modelled in 3D from its real dimensions. Drag sideways to turn it; use Front, Side and Back to see how it is made.`} height={460} />
                            <ProfileCinema name={opt.key} range={it.profiles} options={it.profiles} onSelect={setSel} macro={it.macro} split={it.macro_split} darkFront={/black/i.test(it.front || "")}
                                caption="Cross-section to scale. The canvas rests on a rounded lip along the outer edge, so it never touches the flat face of the bar." />
                        </div>
                    )}
                    <div className="ra-stack">
                        <p className="ra-muted">{isRoll ? "On the roll" : "On the stretcher"}</p>
                        <h2 id="str-h" className="ra-d">{isRoll ? `${opt.label} wide, ${L.length} long.` : `${opt.label} profile.`}</h2>
                        <p className="ra-lead">{isRoll
                            ? `Roll ${it.code} comes ${it.widths.join(" or ")} cm wide. Choose the width you need; the request takes your choice with it.`
                            : `${it.name} is stretched on ${it.std} bars as standard. For larger formats choose a deeper profile; each one is recommended up to the size shown.`}</p>
                        <OptButtons label={isRoll ? "Choose a width" : "Choose a stretcher profile"} />
                        {!isRoll && (
                            <div className="pd-size" role="group" aria-label="Preview a size">
                                <p className="ra-muted">Preview the size you need, up to {P[opt.key]?.max || "100 × 100 cm"} on this profile. It goes into your request.</p>
                                <label><span>Width</span><input type="range" min={20} max={maxW} step={5} value={sw} onChange={(e) => setSize((z) => ({ ...z, w: +e.target.value }))} /><output>{sw}{"\u00a0"}cm</output></label>
                                <label><span>Height</span><input type="range" min={20} max={maxH} step={5} value={shh} onChange={(e) => setSize((z) => ({ ...z, h: +e.target.value }))} /><output>{shh}{"\u00a0"}cm</output></label>
                                <p className="pd-minor pd-list"><AddSample item={mine} /></p>
                            </div>
                        )}
                        <dl className="pd-legend">
                            {isRoll ? <div><dt>Length</dt><dd>{L.length}</dd></div> : <div><dt>Grade</dt><dd>{P[opt.key]?.grade || "—"}</dd></div>}
                            {!isRoll && <div><dt>Up to</dt><dd>{P[opt.key]?.max || "—"}</dd></div>}
                            {!isRoll && <div><dt>Wedges</dt><dd>{it.wedges}</dd></div>}
                        </dl>
                        {!isRoll && <p><RaLink className="ra-link" href={"/stretcher-bars"}>All stretcher bar profiles{"\u00a0"}→</RaLink></p>}
                    </div>
                </div>
            </section>

            {/* 4. Date tehnice: singurul loc cu toate datele */}
            <section className="pd-sec pd-sec--alt" id="specs" aria-labelledby="specs-h">
                <div className="ra-wrap">
                    <div className="pd-head2">
                        <h2 id="specs-h" className="ra-d">Technical data</h2>
                        <div className="pd-unitrow">
                            <div className="pd-unit" role="group" aria-label="Units">
                                <button type="button" aria-pressed={unit === "cm"} onClick={() => setUnit("cm")}>cm</button>
                                <button type="button" aria-pressed={unit === "in"} onClick={() => setUnit("in")}>inch</button>
                            </div>
                            <p className="ra-muted">Last updated {updated} · <button type="button" className="pd-link" onClick={() => typeof window !== "undefined" && window.print()}>Print</button></p>
                        </div>
                    </div>
                    <div className="pd-spec">
                        {[[groups[0]], [groups[1]], [groups[2], groups[3]]].map((col, ci) => (
                            <div key={ci}>
                                {col.map(([g, rows]) => (
                                    <section key={g} aria-label={g}>
                                        <h3>{g}</h3>
                                        <dl>{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Nw t={conv(v)} /></dd></div>)}</dl>
                                    </section>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4b. Ambalarea (F-27, F-28): doar la pânza pe șasiu */}
            {L.slug === "stretched-canvas" && <RaPacking />}

            {/* 5. Mostre */}
            <section className="pd-sec" aria-labelledby="sample-h">
                <div className="ra-wrap">
                    <div className="pd-sample">
                        <figure><img src={im(lineHero.src, 1080)} srcSet={srcSet(lineHero.src)} sizes={lazySizes("(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc((46vw) * 1.15), 600px")} alt={lineHero.alt} style={{ backgroundColor: tone(lineHero.src) }} loading="lazy" decoding="async" /></figure>
                        <div>
                            <p className="ra-muted">Samples</p>
                            <h2 id="sample-h" className="ra-d">Feel it before you order.</h2>
                            <p className="ra-lead">Ask for a sample of {it.name}{isRoll ? ` in ${opt.label}` : ` on the ${opt.label} profile`}. Tell us the quantities you plan and we will get back to you.</p>
                            <div className="ra-actions"><Button href={ask("samples")}>Request samples</Button></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Celelalte variante */}
            <section className="pd-sec pd-sec--alt pd-more-sec" aria-labelledby="more-h">
                <div className="ra-wrap">
                    <div className="pd-head2">
                        <h2 id="more-h" className="ra-d">Compare with</h2>
                        <RaLink className="ra-link" href={L.path}>All {items.length} {isRoll ? "rolls" : "canvases"}{"\u00a0"}→</RaLink>
                    </div>
                    <ul className="pd-more">
                        {more.map((x) => (
                            <li key={x.slug}>
                                <RaLink href={x.url}>
                                    <figure><MacroImage img={x.macro} split={x.macro_split} ratio={1} sizes="(max-width: 809.98px) calc(50vw - 24px), (max-width: 1100px) calc(50vw - 40px), 290px" /></figure>
                                    <span className="ra-t-strong">{x.name}</span>
                                    <span className="ra-muted"><Nw t={`${x.gsm} gsm · ${fshort(x.fibre)} · ${x.texture}`} /></span>
                                </RaLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <div className="pd-bar" data-show={showBar ? "true" : "false"}>
                <Button href={ask("samples")}>Request samples · {opt.label}</Button>
            </div>
        </div>
    )
}

addPropertyControls(RaProductPage, {
    line: { type: ControlType.Enum, title: "Line", options: ["stretched-canvas", "canvas-fabric"], optionTitles: ["Stretched canvas", "Canvas fabric"], defaultValue: "stretched-canvas" },
    slug: { type: ControlType.String, title: "Product slug", defaultValue: "studio-250" },
})
