import * as React from "react"
import { flushSync } from "react-dom"
import { useIsStaticRenderer } from "framer"
import { RaStyle, Button, im, srcSet, fit, RaLink, Pic, ProfileDrawing, Blueprint, useReveal, AddSample } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"

// Pagina de acasă în S07 · Bibliotecă de materiale, mai elegant (Rafael, 28 oct 2026: „vreau să mergem pe S07, mai elegant puțin”).
// Ca la Kvadrat și Dinesen: materialul e culoarea. Sus, titlul mare; dedesubt, biblioteca celor 10 pânze (macro-uri REALE, filtre după
// fibră și gramaj cu numărul de pânze, adăugare în lista de mostre). Apoi cele 6 linii, profilele (buza rotunjită), rolele în tabel,
// secvența pânzei (Blender, din dimensiunile reale), cifrele, fabrica (poze reale), termenii (F-21…F-27 ✅) și cererea de mostre.
// Fapte: doar ✅ și datele din RaData. Fără „up to six” din machetă: nu e confirmat. Efecte calme: apariție lină, zoom pe țesătură.

const PRODUCTS_HUB = "/blog/stretched-canvas/our-products"

const HOME_CSS = `
.h7-top{display:grid;gap:24px;padding-top:64px}
.h7-top .ra-h1x{max-width:980px}
.h7-top .ra-lead{max-width:620px;font-size:19px;line-height:1.55;color:var(--ink2)}
.h7-lib{display:grid;grid-template-columns:minmax(0,290px) minmax(0,1fr);gap:48px;align-items:start;padding-top:56px}
.h7-side{display:grid;gap:22px;align-content:start}
.h7-side h2{font-size:24px;line-height:1.2;font-weight:500;letter-spacing:-0.015em}
.h7-fl{display:grid;gap:10px}
.h7-chips{display:flex;flex-wrap:wrap;gap:8px}
.h7-chips button{min-height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--bg2);font:inherit;font-size:15px;font-weight:500;color:var(--ink);cursor:pointer;transition:background-color .2s ease,border-color .2s ease,color .2s ease}
.h7-chips button:hover{border-color:var(--ink)}
.h7-chips button[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:var(--bg2)}
.h7-chips .n{margin-left:6px;font-weight:400;color:var(--ink2)}
.h7-chips button[aria-pressed="true"] .n{color:var(--bg2);opacity:.7}
.h7-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px 16px}
.h7-sw{display:grid;gap:4px;align-content:start;min-width:0}
.h7-sw>a{display:grid;gap:10px;text-decoration:none;color:inherit}
.h7-sw .ra-media{aspect-ratio:1/1;border-radius:var(--r)}
.h7-sw .ra-media img{transition:transform 1.2s cubic-bezier(.16,.84,.26,1)}
@media (hover:hover){.h7-sw>a:hover .ra-media img{transform:scale(1.15)}}
.h7-sw b{font-size:17px;font-weight:500}
.h7-sw .ra-add{min-height:34px;font-size:14px}
.h7-lines{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px 16px}
.h7-line{display:grid;gap:14px;text-decoration:none;color:inherit}
.h7-line .ra-media{aspect-ratio:4/3;border-radius:var(--r)}
.h7-line .ra-media img{transition:transform 1.2s cubic-bezier(.16,.84,.26,1)}
@media (hover:hover){.h7-line:hover .ra-media img{transform:scale(1.05)}}
.h7-line b{display:block;font-size:20px;line-height:1.25;font-weight:500;letter-spacing:-0.01em}
.h7-line span{display:block;margin-top:4px;font-size:15px;color:var(--ink2)}
.h7-sec{display:grid;gap:32px}
.h7-prof{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
.h7-prof a{display:grid;gap:2px;align-content:start;padding:14px 14px 18px;border-radius:var(--r);background:var(--bg2);text-decoration:none;color:inherit;transition:box-shadow .3s ease}
.h7-prof a:hover{box-shadow:0 0 0 1px var(--line)}
.h7-prof .ra-draw{aspect-ratio:4/3;margin-bottom:10px}
.h7-prof .ra-draw svg{width:100%;height:auto}
.h7-prof b{font-weight:500}
.h7-figs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.h7-fig{display:grid;gap:12px;align-content:start;padding:28px;border-radius:var(--r);background:var(--bg2)}
.h7-fig__n{font-size:clamp(44px,5cqi,68px);line-height:1;letter-spacing:-0.035em;font-weight:500}
.h7-proc{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
.h7-proc li{display:grid;gap:12px;align-content:start;min-width:0}
.h7-proc .ra-media{aspect-ratio:4/5;border-radius:var(--r)}
.h7-proc b{font-weight:500}
.h7-proc p{font-size:15px;line-height:1.5;color:var(--ink2)}
.h7-terms{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.h7-terms section{padding:28px;border-radius:var(--r);background:var(--bg2)}
.h7-terms h3{font-size:20px;font-weight:500;letter-spacing:-0.01em}
.h7-terms dl{display:grid;margin-top:16px}
.h7-terms dl div{display:grid;gap:4px;padding:14px 0;border-top:1px solid var(--line)}
.h7-cta{display:flex;justify-content:space-between;align-items:center;gap:32px;padding:48px;border-radius:var(--r);background:var(--bg2)}
.h8-anat{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:16px;align-items:stretch}
.h8-anat__stage{aspect-ratio:6/5}
.h8-anat__stage>img,.h8-anat__stage>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.h8-anat__stage>canvas{opacity:0;transition:opacity .35s ease}
.h8-anat__stage.is-live>canvas{opacity:1}
.h8-parts{display:grid;align-content:center}
.h8-parts ol{display:grid;border-top:1px solid var(--line)}
.h8-parts li{display:grid;grid-template-columns:40px minmax(0,1fr);gap:2px 12px;padding:16px 0;border-bottom:1px solid var(--line);opacity:.3;transition:opacity .5s ease}
.h8-parts li.is-on{opacity:1}
.h8-parts li:last-child{border-bottom:0}
.h8-parts b{font-size:20px;line-height:1.25;font-weight:500;letter-spacing:-0.01em}
.h8-parts p{grid-column:2;font-size:15px;line-height:1.5;color:var(--ink2)}
@container (max-width:1100px){
 .h7-lib{grid-template-columns:1fr;gap:28px}
 .h7-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
 .h7-lines{grid-template-columns:repeat(2,minmax(0,1fr))}
 .h7-prof{grid-template-columns:repeat(3,minmax(0,1fr))}
 .h7-proc{grid-template-columns:repeat(3,minmax(0,1fr))}
 .h7-terms{grid-template-columns:1fr}
 .h8-anat{grid-template-columns:1fr}
}
@container (max-width:809.98px){
 .h7-top{padding-top:32px;gap:18px}
 .h7-top .ra-lead{font-size:17px}
 .h7-lib{padding-top:36px}
 .h7-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px}
 .h7-lines{grid-template-columns:1fr;gap:28px}
 .h7-prof{grid-template-columns:repeat(2,minmax(0,1fr))}
 .h7-figs{grid-template-columns:1fr;gap:10px}
 .h7-proc{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 12px}
 .h7-cta{flex-direction:column;align-items:stretch;padding:28px 22px}
 .h8-parts b{font-size:18px}
}
`

function useReduced() {
    const isStatic = useIsStaticRenderer()
    const [r, setR] = React.useState(isStatic)
    React.useEffect(() => {
        if (isStatic || typeof window === "undefined" || !window.matchMedia) return
        const m = window.matchMedia("(prefers-reduced-motion: reduce)")
        setR(m.matches)
        const f = (e: MediaQueryListEvent) => setR(e.matches)
        m.addEventListener?.("change", f)
        return () => m.removeEventListener?.("change", f)
    }, [isStatic])
    return r
}

function Count({ value, from, prefix = "", label }: { value: number; from: number; prefix?: string; label: string }) {
    const ref = React.useRef<HTMLDivElement>(null)
    const [n, setN] = React.useState(value)
    const reduced = useReduced()
    React.useEffect(() => {
        const el = ref.current
        if (!el || reduced || typeof IntersectionObserver === "undefined") return
        if (el.getBoundingClientRect().top < window.innerHeight) return
        // valoarea finală rămâne afișată până când cifra intră în ecran; abia atunci pornește de la `from`
        let raf = 0
        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return
            io.disconnect()
            setN(from)
            const t0 = performance.now()
            const step = (t: number) => {
                const k = Math.min(1, (t - t0) / 1400)
                setN(Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3))))
                if (k < 1) raf = requestAnimationFrame(step)
            }
            raf = requestAnimationFrame(step)
        }, { threshold: 0, rootMargin: "0px 0px -8% 0px" })
        io.observe(el)
        return () => { io.disconnect(); cancelAnimationFrame(raf) }
    }, [reduced, from, value])
    return (
        <div ref={ref} className="h7-fig">
            <p className="ra-m">{label}</p>
            <p className="h7-fig__n ra-num">{prefix}{n}</p>
        </div>
    )
}

// Piesele pânzei întinse, doar din fapte confirmate (RaData: liniile, pașii din About). `at` = progresul la care se aprind.
const PARTS = [
    { t: "Primed canvas", d: "Cotton, cotton blend or linen, 200 to 430 gsm, folded over the bars.", at: 0 },
    { t: "Stretcher bars", d: "Fir and pine, finger-jointed, in six profiles from 1.7 × 3.5 to 4 × 4 cm.", at: 0.36 },
    { t: "Corner wedges", d: "Included, in every corner, to tension the canvas.", at: 0.54 },
    { t: "Staples", d: "On the back, along the folded edge.", at: 0.68 },
]

// Secvența Blender (pânză 40 × 50 cm, profil 2 × 4 cm, din dimensiunile reale): pânza se întoarce și se desface în piese pe măsură ce
// secțiunea trece prin ecran. Cadrele se încarcă abia când secțiunea se apropie; se desenează doar la derulare (fără buclă continuă),
// cu trecere lină între cadre. Fără JavaScript, în editor și la „reduced motion”: ultimul cadru (piesele desfăcute) și toate etichetele.
function Anatomy() {
    const A: any = ((RA_DATA as any).renders || {}).anatomy
    const N = A && A.frames ? A.frames.length : 0
    const box = React.useRef<HTMLDivElement>(null), cv = React.useRef<HTMLCanvasElement>(null)
    const still = useReduced()
    const [k, setK] = React.useState(PARTS.length)
    const [live, setLive] = React.useState(false)
    React.useEffect(() => {
        const el = box.current, c = cv.current
        const ctx = c ? c.getContext("2d") : null
        if (!el || !c || !ctx || !N || still || typeof IntersectionObserver === "undefined") return
        const imgs: HTMLImageElement[] = []
        const big = el.offsetWidth >= 600
        // pe ecranele înguste se încarcă un cadru din două (trecerea lină dintre cadre acoperă golul): jumătate din greutate
        const keep = (i: number) => big || i % 2 === 0 || i === N - 1
        let near = false, inView = false, raf = 0, lastF = -1, lastK = -1, sized = 0, shown = false
        const fitCanvas = () => {
            const w = c.offsetWidth
            if (!w || w === sized) return
            sized = w
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            c.width = Math.round(w * dpr); c.height = Math.round(w * dpr * 5 / 6); lastF = -1
        }
        const pick = (i: number) => { for (let d = 0; d < N; d++) { if (imgs[i - d]) return imgs[i - d]; if (imgs[i + d]) return imgs[i + d] } return null }
        const nextAfter = (i: number) => { for (let j = i + 1; j < N; j++) if (imgs[j]) return j; return -1 }
        // 0 când centrul secțiunii e la 80% din ecran, 1 când a urcat la 35%
        const prog = () => { const r = el.getBoundingClientRect(), vh = window.innerHeight || 800; return Math.max(0, Math.min(1, (vh * 0.8 - (r.top + r.height / 2)) / (vh * 0.45))) }
        const frame = () => {
            raf = 0
            fitCanvas()
            const q = prog(), f = q * (N - 1), fk = Math.round(f * 12)
            if (fk !== lastF) {
                // cel mai apropiat cadru încărcat de dinainte și următorul încărcat; amestecul lor după poziția dintre ele
                let i = Math.min(N - 1, Math.floor(f))
                while (i > 0 && !imgs[i]) i--
                const a = imgs[i] || pick(i), j = nextAfter(i)
                if (a) {
                    lastF = fk
                    ctx.globalAlpha = 1; ctx.drawImage(a, 0, 0, c.width, c.height)
                    const t = j > i ? (f - i) / (j - i) : 0
                    if (j > i && t > 0.04) { ctx.globalAlpha = Math.min(1, t); ctx.drawImage(imgs[j], 0, 0, c.width, c.height) }
                    if (!shown) { shown = true; setLive(true) }
                }
            }
            const kk = PARTS.filter((x) => q >= x.at).length
            if (kk !== lastK) { lastK = kk; setK(kk) }
        }
        const ask = () => { if (inView && !raf) raf = requestAnimationFrame(frame) }
        const load = () => {
            if (near) return
            near = true
            const order = [0, N - 1]
            for (let i = 1; i < N - 1; i++) if (keep(i)) order.push(i)
            for (const i of order) {
                const m = new Image()
                m.decoding = "async"
                m.onload = () => { imgs[i] = m; lastF = -1; ask() }
                m.src = im(A.frames[i].src, big ? 1024 : 512)
            }
        }
        const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { load(); ask() } }, { rootMargin: "350px 0px 350px 0px" })
        io.observe(el)
        window.addEventListener("scroll", ask, { passive: true })
        window.addEventListener("resize", ask)
        return () => { io.disconnect(); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); if (raf) cancelAnimationFrame(raf) }
    }, [N, still])
    if (!N) return null
    return (
        <section className="ra-sec" aria-labelledby="anat-h" style={{ paddingTop: 0 }}>
            <div className="ra-wrap h8-sec">
                <div className="ra-hd ra-rv">
                    <h2 id="anat-h" className="ra-d">How a stretched canvas is built.</h2>
                    <span className="ra-m">3D render from real dimensions</span>
                </div>
                <div className="h8-anat ra-rv">
                    <div ref={box}>
                        <Blueprint plain className={`h8-anat__stage${live ? " is-live" : ""}`} tl="Canvas 40 × 50 cm · profile 2 × 4 cm" br="Scroll to take it apart">
                            <img src={im(A.frames[N - 1].src, 1024)} srcSet={srcSet(A.frames[N - 1].src, 1280)} sizes="(max-width: 1100px) calc(100vw - 48px), 760px" alt={A.alt} loading="lazy" decoding="async" />
                            <canvas ref={cv} aria-hidden="true" />
                        </Blueprint>
                    </div>
                    <div className="ra-panel h8-parts">
                        <ol>
                            {PARTS.map((x, i) => (
                                <li key={x.t} className={i < k ? "is-on" : undefined}>
                                    <span className="ra-m">{String(i + 1).padStart(2, "0")}</span>
                                    <b>{x.t}</b>
                                    <p>{x.d}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
        </section>
    )
}

// Biblioteca: cele 10 pânze în macro-urile lor REALE (crud lângă grunduit). Filtrele chiar filtrează (cu numărul de pânze la fiecare),
// iar schimbarea e lină (View Transitions, nativ). Fiecare mostră duce la pagina pânzei; „+ Add to sample list” o pune în listă
// (aceeași listă ca pe paginile de linie: produsul, din /stretched-canvas).
const FIBRES = ["All", "Cotton", "Linen", "Blend"]
const WEIGHTS: [string, (g: number) => boolean][] = [["Any weight", () => true], ["200–300 gsm", (g) => g <= 300], ["310–430 gsm", (g) => g > 300]]
const fibreOf = (f: string) => (/linen/i.test(f) ? "Linen" : /polyester/i.test(f) ? "Blend" : "Cotton")
function Library() {
    const items: any[] = RA_DATA.lines["stretched-canvas"].items
    const [fi, setFi] = React.useState("All")
    const [wi, setWi] = React.useState(0)
    const ok = (it: any, f: string, w: number) => (f === "All" || fibreOf(it.fibre) === f) && WEIGHTS[w][1](+it.gsm)
    const shown = items.filter((it) => ok(it, fi, wi))
    const set = (fn: () => void) => {
        const d: any = typeof document !== "undefined" ? document : null
        const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        if (!d?.startViewTransition || still) { fn(); return }
        d.startViewTransition(() => flushSync(fn))
    }
    return (
        <section className="ra-wrap h7-lib" aria-labelledby="lib-h">
            <aside className="h7-side">
                <div className="ra-stack ra-stack--s">
                    <p className="ra-m">Library · {items.length} canvases</p>
                    <h2 id="lib-h">The canvas library</h2>
                </div>
                <p className="ra-muted">Every canvas we stretch, photographed close up: raw beside primed. Filter them, then add the ones you want to test to your sample list.</p>
                <div className="h7-fl">
                    <p className="ra-m">Fibre</p>
                    <div className="h7-chips" role="group" aria-label="Filter the canvases by fibre">
                        {FIBRES.map((x) => <button key={x} type="button" aria-pressed={fi === x} onClick={() => set(() => setFi(x))}>{x}<span className="n">{items.filter((it) => ok(it, x, wi)).length}</span></button>)}
                    </div>
                </div>
                <div className="h7-fl">
                    <p className="ra-m">Weight</p>
                    <div className="h7-chips" role="group" aria-label="Filter the canvases by weight">
                        {WEIGHTS.map(([x], i) => <button key={x} type="button" aria-pressed={wi === i} onClick={() => set(() => setWi(i))}>{x}<span className="n">{items.filter((it) => ok(it, fi, i)).length}</span></button>)}
                    </div>
                </div>
                <p className="ra-m" aria-live="polite">{shown.length} of {items.length} shown</p>
            </aside>
            <ul className="h7-grid">
                {items.map((it: any) => (
                    <li key={it.slug} className="h7-sw ra-rv" hidden={!shown.includes(it)} style={{ viewTransitionName: `h7-${it.slug}` } as React.CSSProperties}>
                        <RaLink href={`/stretched-canvas/${it.slug}`}>
                            <figure className="ra-media ra-media--photo ra-scan"><Pic img={{ ...it.macro, fit: "cover" }} boxAr={1} alt="" sizes="(max-width: 809.98px) calc(50vw - 22px), (max-width: 1100px) calc(33vw - 27px), 250px" /></figure>
                            <b>{it.name}</b>
                            <span className="ra-m">{it.gsm} g/m² · {it.fibre}</span>
                        </RaLink>
                        <AddSample item={{ product: it.name, from: "/stretched-canvas" }} />
                    </li>
                ))}
            </ul>
        </section>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaHome() {
    const root = React.useRef<HTMLDivElement>(null)
    useReveal(root)
    const lines = RA_DATA.order.map((k: string) => RA_DATA.lines[k])
    const profiles: any[] = Object.values(RA_DATA.profiles)
    const rolls: any[] = RA_DATA.lines["canvas-fabric"].items
    const about: any = RA_DATA.pages.about
    const bars: any = RA_DATA.lines["stretcher-bars"]
    const wood = (bars.facts.find(([k]: string[]) => k === "Wood") || [])[1] || ""
    return (
        <div className="ra" ref={root}>
            <RaStyle />
            <style dangerouslySetInnerHTML={{ __html: HOME_CSS }} />

            <section className="ra-wrap h7-top ra-enter" aria-labelledby="home-h1">
                <p className="ra-m">Rafaelo Art · Bacău, Romania · since 2010</p>
                <h1 id="home-h1" className="ra-h1x">Stretched canvas and stretcher bars, made in Romania</h1>
                <p className="ra-lead">Built from the wood up. We make the stretcher bars, stretch the canvas and pack every order in our own factory in Bacău.</p>
                <div className="ra-actions">
                    <Button href="/contact?reason=samples">Request samples</Button>
                    <Button href={PRODUCTS_HUB} variant="ghost">See the products</Button>
                </div>
            </section>

            <Library />

            <section className="ra-sec" id="products" aria-labelledby="range-h">
                <div className="ra-wrap h7-sec">
                    <div className="ra-hd ra-rv">
                        <h2 id="range-h" className="ra-d">Six lines, one factory.</h2>
                        <RaLink className="ra-link" href={PRODUCTS_HUB}>All products{"\u00a0"}→</RaLink>
                    </div>
                    <ul className="h7-lines">
                        {lines.map((l: any) => (
                            <li key={l.slug} className="ra-rv">
                                <RaLink className="h7-line" href={l.path}>
                                    <figure className={`ra-media ra-scan ${fit(l.studio || l.hero)}`}><Pic img={l.studio || l.hero} boxAr={4 / 3} alt="" sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(50vw - 32px), 430px" /></figure>
                                    <div><b>{l.name}</b><span>{l.facts.slice(0, 2).map(([k, v]: string[]) => `${k}: ${v}`).join(" · ")}</span></div>
                                </RaLink>
                            </li>
                        ))}
                    </ul>
                    {lines.some((l: any) => l.studio) && <p className="ra-m">Studio images of the product lines are AI renders made from our own product photos.</p>}
                </div>
            </section>

            <Anatomy />

            <section className="ra-sec" aria-labelledby="prof-h" style={{ paddingTop: 0 }}>
                <div className="ra-wrap h7-sec">
                    <div className="ra-hd ra-rv">
                        <h2 id="prof-h" className="ra-d">Stretcher bar profiles</h2>
                        <span className="ra-m">{wood}</span>
                    </div>
                    <div className="h7-prof">
                        {profiles.map((p: any) => (
                            <RaLink key={p.name} className="ra-rv" href="/stretcher-bars">
                                <div className="ra-draw"><ProfileDrawing name={p.name} /></div>
                                <b>{p.name}</b>
                                <span className="ra-m">{p.grade} · up to {p.max}</span>
                            </RaLink>
                        ))}
                    </div>
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="rolls-h" style={{ paddingTop: 0 }}>
                <div className="ra-wrap h7-sec">
                    <div className="ra-hd ra-rv">
                        <h2 id="rolls-h" className="ra-d">Canvas on rolls</h2>
                        <RaLink className="ra-link" href="/canvas-fabric">All rolls{"\u00a0"}→</RaLink>
                    </div>
                    <div className="ra-tablewrap ra-rv" tabIndex={0} role="region" aria-labelledby="rolls-h">
                        <table className="ra-table">
                            <thead><tr><th scope="col">Roll</th><th scope="col">Fibre</th><th scope="col">Weight</th><th scope="col">Widths</th></tr></thead>
                            <tbody>
                                {rolls.map((r: any) => (
                                    <tr key={r.slug}>
                                        <th scope="row"><RaLink className="ra-link" href={`/canvas-fabric/${r.slug}`}>{r.name}</RaLink></th>
                                        <td data-label="Fibre">{r.fibre}</td>
                                        <td data-label="Weight" className="ra-num">{r.gsm} g/m²</td>
                                        <td data-label="Widths" className="ra-num">{(r.widths || []).join(" · ")} cm</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <section className="ra-sec" aria-label="Rafaelo Art in figures" style={{ paddingTop: 0 }}>
                <div className="ra-wrap h7-figs ra-rv">
                    <Count value={2010} from={1990} label="Founded in Bacău, Romania" />
                    <Count value={6} from={0} label="Product lines" />
                    <Count value={30} from={0} prefix="~" label="People on our team" />
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="fac-h" style={{ paddingTop: 0 }}>
                <div className="ra-wrap h7-sec">
                    <div className="ra-hd ra-rv">
                        <h2 id="fac-h" className="ra-d">Every frame starts as raw wood.</h2>
                        <RaLink className="ra-link" href={"/about"}>How we work{"\u00a0"}→</RaLink>
                    </div>
                    <ol className="h7-proc">
                        {about.steps.map((s: any, i: number) => (
                            <li key={s.t} className="ra-rv">
                                <figure className="ra-media ra-media--photo ra-scan"><Pic img={s.img} boxAr={4 / 5} sizes="(max-width: 809.98px) calc(50vw - 22px), (max-width: 1100px) calc(33vw - 27px), 250px" /></figure>
                                <span className="ra-m">{String(i + 1).padStart(2, "0")}</span>
                                <b>{s.t}</b>
                                <p>{s.d}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="terms-h" style={{ paddingTop: 0 }}>
                <div className="ra-wrap h7-sec">
                    <div className="ra-hd ra-rv">
                        <h2 id="terms-h" className="ra-d">{about.work.h2}</h2>
                        <span className="ra-m">B2B · Bacău, Romania</span>
                    </div>
                    <div className="h7-terms">
                        {about.work.cols.map((c: any, i: number) => (
                            <section key={c.t} className="ra-rv" aria-labelledby={`terms-${i}`}>
                                <h3 id={`terms-${i}`}>{c.t}</h3>
                                <dl>{c.items.map(([k, v]: string[]) => <div key={k}><dt className="ra-m">{k}</dt><dd>{v}</dd></div>)}</dl>
                            </section>
                        ))}
                    </div>
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="cta-h" style={{ paddingTop: 0 }}>
                <div className="ra-wrap">
                    <div className="h7-cta ra-rv">
                        <div className="ra-stack ra-stack--m">
                            <p className="ra-m">Samples are free</p>
                            <h2 id="cta-h" className="ra-d">Request samples for your range.</h2>
                            <p className="ra-muted ra-lead">Tell us which products and sizes you need, and we will get back to you.</p>
                        </div>
                        <Button href="/contact?reason=samples">Request samples</Button>
                    </div>
                </div>
            </section>
        </div>
    )
}
