import * as React from "react"
import { useIsStaticRenderer } from "framer"
import { RaStyle, Button, im, srcSet, fit, RaLink, Pic, Nw, lazySizes, capDpr, tone } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"
import CanvasModel from "./RaModel3D.tsx"

// Pagina de acasă în sistemul propriu `ra-*` (P1). Efectele alese de Rafael sunt scrise aici, nativ, fără biblioteci:
// X6 banda de produse (cu Pauză, WCAG 2.2.2) · A7 cifre care cresc (HTML-ul are valoarea finală) · A4 parallax discret (oprit pe telefon
// și la „reduced motion”) · X5 lupa pe textura pânzei (mouse, atingere, tastatură) · W2 textul despre fabrică.
// Fapte: doar ✅ (2010 = F-04, ~30 de oameni = F-09) sau ce era deja pe site. Textele de produs vin din RaData (sursa unică).

const HERO = { src: "https://framerusercontent.com/images/UHtBOzAR2qPIqttAMvykdpGqk0.jpg", alt: "Pile of wooden canvas keys, top view" }
const PALLET = { src: "https://framerusercontent.com/images/lr1bmRgZxhsXIqkfBn9VzM9IYA.jpeg", alt: "Pallet of strapped stretcher bar bundles in the warehouse" }
const LINEN = { src: "https://framerusercontent.com/images/dbpArNKKURErrsc9rhk3SV1ZK4.jpg", alt: "Close-up of raw linen canvas next to its primed white side" }
const PRODUCTS_HUB = "/blog/stretched-canvas/our-products"

const HOME_CSS = `
.ra-h-hero{display:grid;gap:40px;padding-top:40px}
.ra-h-word{overflow:hidden;padding-block:.04em;margin-bottom:-12px}
.ra-h-word .ra-xl{display:block;text-align:left}
.ra-h-3d{min-width:0;align-self:center}
.ra-h-3d .ra-m3{background:transparent}
@media (prefers-reduced-motion:no-preference){
 .ra-h-intro .ra-h-word{animation:ra-wipe .95s cubic-bezier(.65,0,.2,1) both}
 .ra-h-intro .ra-h-band{animation:ra-unroll 1.15s .2s cubic-bezier(.65,0,.2,1) both}
 .ra-h-intro .ra-h-3d{animation:ra-spin-in 1.2s .1s cubic-bezier(.2,.7,.2,1) both}
}
@keyframes ra-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes ra-unroll{from{clip-path:inset(0 100% 0 0 round 24px)}to{clip-path:inset(0 0 0 0 round 24px)}}
@keyframes ra-spin-in{from{transform:perspective(1200px) rotateY(-70deg) translateX(40px)}to{transform:none}}
.ra-open{aspect-ratio:16/9;max-width:1000px;width:100%;margin-inline:auto}
.ra-open img{transform-origin:center}
@supports (animation-timeline: view()){@media (prefers-reduced-motion:no-preference){
 .ra-open{animation:ra-open linear both;animation-timeline:view();animation-range:entry 0% cover 45%}
 .ra-open img{animation:ra-open-img linear both;animation-timeline:view();animation-range:entry 0% cover 45%}
}}
@keyframes ra-open{from{clip-path:inset(12% 24% round 24px)}to{clip-path:inset(0 0 round 24px)}}
@keyframes ra-open-img{from{scale:1.18}to{scale:1}}
.ra-fac2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:64px;align-items:start}
.ra-h-hero__top{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:64px;align-items:end}
.ra-h-band{aspect-ratio:3/1}
.ra-rib{border-block:1px solid var(--line)}
.ra-rib__in{display:flex;align-items:center;gap:16px;min-height:104px}
.ra-rib__view{overflow:hidden;flex:1;min-width:0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.ra-rib__track{display:flex;width:max-content;will-change:transform}
.ra-rib--paused .ra-rib__track{animation-play-state:paused}
.ra-rib--static .ra-rib__view{-webkit-mask-image:none;mask-image:none}
.ra-rib--static .ra-rib__track{animation:none;width:auto}
.ra-rib--static .ra-rib__set{flex-wrap:wrap;gap:8px 32px;padding:16px 0}
.ra-rib--static .ra-rib__set+.ra-rib__set,.ra-rib--static .ra-rib__btn{display:none}
.ra-rib__set{display:flex;gap:56px;padding-right:56px}
.ra-rib__set a{font-family:var(--display);font-variation-settings:"wdth" 118;font-size:40px;line-height:1.1;letter-spacing:-0.02em;font-weight:700;text-decoration:none;color:var(--ink);white-space:nowrap;transition:color .2s ease}
.ra-rib__set a:hover{color:var(--acc-t)}
.ra-rib__btn{flex:none;width:44px;height:44px;border-radius:999px;border:1px solid var(--line-s);background:var(--bg);cursor:pointer;display:grid;place-items:center}
.ra-figs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px}
.ra-figs div{display:grid;gap:4px;padding-top:16px;border-top:1px solid var(--line-s)}
.ra-loupe{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:64px;align-items:center}
.ra-lens-box{position:relative;aspect-ratio:4/3;border-radius:24px;overflow:hidden;cursor:crosshair;touch-action:pan-y;background:var(--bg3)}
.ra-lens-hint{position:absolute;left:16px;bottom:16px;display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;background:var(--bg);color:var(--ink);pointer-events:none}
.ra-lens-box img{width:100%;height:100%;object-fit:cover;display:block}
.ra-lens{position:absolute;width:180px;height:180px;margin:-90px 0 0 -90px;border-radius:999px;border:3px solid var(--bg);box-shadow:0 12px 32px rgba(22,22,22,.22);background-repeat:no-repeat;pointer-events:none}
.ra-cta{display:flex;justify-content:space-between;align-items:center;gap:48px;padding:56px;border-radius:24px;border:1px solid var(--line)}
@container (max-width:1100px){
 .ra-h-hero__top{grid-template-columns:1fr;gap:24px;align-items:start}
 .ra-loupe{gap:40px}
 .ra-cta{padding:40px}
}
@container (max-width:809.98px){
 .ra-h-hero{gap:32px;padding-top:32px}
 .ra-h-band{aspect-ratio:4/3}
 .ra-rib__in{min-height:80px}
 .ra-rib__set{gap:32px;padding-right:32px}
 .ra-fac2{grid-template-columns:1fr;gap:24px}
 .ra-open{aspect-ratio:4/5}
 .ra-figs{grid-template-columns:1fr;gap:24px}
 .ra-lens{width:130px;height:130px;margin:-65px 0 0 -65px}
 .ra-cta{flex-direction:column;align-items:stretch;padding:32px 24px;gap:24px}
 .ra-cta .ra-btn{justify-content:space-between}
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

// T9 — banda cu liniile de produse: merge încet singură și accelerează după viteza derulării. Rulează doar cât e în ecran;
// are buton de pauză (WCAG 2.2.2); la „reduced motion” devine listă statică.
function Ribbon() {
    const still = useReduced()
    const [paused, setPaused] = React.useState(false)
    const track = React.useRef<HTMLDivElement>(null)
    const lines = RA_DATA.order.map((k: string) => RA_DATA.lines[k])
    React.useEffect(() => {
        const t = track.current
        if (!t || still || paused || typeof IntersectionObserver === "undefined") return
        let x = 0, v = 0, last = window.scrollY, raf = 0, on = false
        const onScroll = () => { v += Math.min(40, Math.abs(window.scrollY - last)) * 0.18; last = window.scrollY }
        const loop = () => {
            if (!on) return
            v *= 0.92
            x -= 0.5 + v
            const half = t.scrollWidth / 2
            if (half > 0 && -x > half) x += half
            t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`
            raf = requestAnimationFrame(loop)
        }
        const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) raf = requestAnimationFrame(loop); else cancelAnimationFrame(raf) })
        io.observe(t)
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => { on = false; io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll) }
    }, [still, paused])
    const set = (hidden: boolean) => (
        <div className="ra-rib__set" aria-hidden={hidden || undefined}>
            {lines.map((l: any) => <RaLink key={l.slug} href={l.path} tabIndex={hidden ? -1 : undefined}>{l.name}</RaLink>)}
        </div>
    )
    return (
        <div className={`ra-rib${still ? " ra-rib--static" : ""}`}>
            <nav className="ra-wrap ra-rib__in" aria-label="Product lines">
                <div className="ra-rib__view"><div className="ra-rib__track" ref={track}>{set(false)}{set(true)}</div></div>
                <button type="button" className="ra-rib__btn" aria-pressed={paused} aria-label={paused ? "Play the moving list" : "Pause the moving list"} onClick={() => setPaused((p) => !p)}>
                    {paused
                        ? <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>
                        : <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" /></svg>}
                </button>
            </nav>
        </div>
    )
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
        <div ref={ref}>
            <p className="ra-d ra-num">{prefix}{n}</p>
            <p className="ra-muted">{label}</p>
        </div>
    )
}

// X5 lupa pe textura pânzei. Poza mare se încarcă abia la prima atingere sau mișcare (nu la deschiderea paginii).
// Pe telefon, glisarea în sus/jos derulează pagina (touch-action: pan-y); atingerea sau glisarea în lateral mută lupa.
function Loupe({ img, zoom = 3 }: { img: { src: string; alt: string }; zoom?: number }) {
    const box = React.useRef<HTMLDivElement>(null)
    const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null)
    const move = (cx: number, cy: number) => {
        const r = box.current?.getBoundingClientRect()
        if (!r || !r.width) return
        setPos({ x: Math.max(0, Math.min(100, ((cx - r.left) / r.width) * 100)), y: Math.max(0, Math.min(100, ((cy - r.top) / r.height) * 100)) })
    }
    const key = (e: React.KeyboardEvent) => {
        const d = e.shiftKey ? 10 : 4
        const m: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }
        const v = m[e.key]
        if (!v) return
        e.preventDefault()
        setPos((p) => ({ x: Math.max(0, Math.min(100, (p?.x ?? 50) + v[0])), y: Math.max(0, Math.min(100, (p?.y ?? 50) + v[1])) }))
    }
    const w = box.current?.offsetWidth || 600, h = box.current?.offsetHeight || 450
    const bw = w * zoom, bh = h * zoom
    return (
        <div ref={box} className="ra-lens-box" tabIndex={0} role="img" aria-label={`${img.alt}. Magnifier: move it with the mouse, by touch or with the arrow keys.`}
            onPointerMove={(e) => move(e.clientX, e.clientY)} onPointerDown={(e) => move(e.clientX, e.clientY)}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setPos(null) }} onPointerCancel={() => setPos(null)}
            onFocus={() => setPos((p) => p || { x: 50, y: 50 })} onBlur={() => setPos(null)} onKeyDown={key}>
            <img src={im(img.src, 1080)} srcSet={srcSet(img.src)} sizes={lazySizes("(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) 48vw, 640px")} alt="" style={{ backgroundColor: tone(img.src) }} loading="lazy" decoding="async" />
            {pos ? (
                <span className="ra-lens" aria-hidden="true" style={{
                    left: `${pos.x}%`, top: `${pos.y}%`, backgroundImage: `url(${im(img.src, 2048)})`, backgroundSize: `${bw}px ${bh}px`,
                    backgroundPosition: `${-(pos.x / 100) * bw + 90}px ${-(pos.y / 100) * bh + 90}px`,
                }} />
            ) : <span className="ra-lens-hint" aria-hidden="true">Move over the canvas to look closer</span>}
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
// T10 / T13 — intro scurt (< 1,3 s): cuvântul se dezvăluie, bannerul cu pene se derulează ca o rolă, pânza 3D intră.
// Doar la prima afișare a paginii; la revenirea pe acasă în aceeași vizită (navigare Framer) nu se mai repetă. Totul e CSS.
let introDone = false

export default function RaHome() {
    const [intro] = React.useState(!introDone)
    React.useEffect(() => { introDone = true }, [])
    const studio = RA_DATA.lines["stretched-canvas"].items.find((x: any) => x.slug === "studio-250") || RA_DATA.lines["stretched-canvas"].items[0]
    const lines = RA_DATA.order.map((k: string) => RA_DATA.lines[k])
    return (
        <div className="ra">
            <RaStyle />
            <style dangerouslySetInnerHTML={{ __html: HOME_CSS }} />

            <section className={`ra-wrap ra-h-hero${intro ? " ra-h-intro" : ""}`} aria-labelledby="home-h1">
                <div className="ra-h-word" aria-hidden="true">
                    <span className="ra-xl ra-tex ra-kin" style={{ backgroundImage: `url(${im(studio.macro.src, 1024)})`, backgroundColor: tone(studio.macro.src) }}>CANVAS</span>
                </div>
                <div className="ra-h-hero__top">
                    <div className="ra-stack">
                        <p className="ra-muted">Since 2010 · Bacău</p>
                        <h1 id="home-h1" className="ra-d">Stretched canvas and stretcher bars, made in Romania</h1>
                        <p className="ra-lead">Built from the wood up. We make the stretcher bars, stretch the canvas and pack every order in our own factory in Bacău.</p>
                        <div className="ra-actions">
                            <Button href="/contact?reason=samples">Request samples</Button>
                            <Button href={PRODUCTS_HUB} variant="ghost">See the products</Button>
                        </div>
                    </div>
                    <div className="ra-h-3d">
                        <CanvasModel w={60} h={80} profile={"4 × 4"} macro={studio.macro} split={studio.macro_split} backTint={studio.back_tint} poster={studio.main} height={500}
                            label={`${studio.name} stretched canvas, 60 × 80 cm on a 4 × 4 cm stretcher bar, modelled in 3D from its real dimensions`} />
                    </div>
                </div>
                <figure className="ra-media ra-media--photo ra-h-band">
                    <img src={im(HERO.src, 1280)} srcSet={srcSet(HERO.src, 2048)} sizes={capDpr("(max-width: 809.98px) calc((100vw - 32px) * 2.52), (max-width: 1100px) calc((100vw - 64px) * 1.12), (max-width: 1296px) calc(100vw - 96px), 1200px")} alt={HERO.alt} style={{ backgroundColor: tone(HERO.src) }} decoding="async" {...{ fetchpriority: "high" }} />
                </figure>
            </section>

            <div style={{ marginTop: 48 }}><Ribbon /></div>

            <section className="ra-sec" id="products" aria-labelledby="range-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-head">
                        <div className="ra-stack ra-stack--s">
                            <p className="ra-muted">The range</p>
                            <h2 id="range-h" className="ra-d">Six lines, one factory.</h2>
                        </div>
                        <RaLink className="ra-link" href={PRODUCTS_HUB}>All products{"\u00a0"}→</RaLink>
                    </div>
                    <ul className="ra-cards">
                        {lines.map((l: any) => (
                            <li key={l.slug}>
                                <RaLink className="ra-card" href={l.path}>
                                    <figure className={`ra-media ra-ar-43 ${fit(l.hero)}`} style={{ background: "var(--bg)" }}>
                                        <Pic img={l.hero} boxAr={4 / 3} sizes="(max-width: 809.98px) calc(100vw - 56px), (max-width: 1100px) calc(50vw - 40px), 360px" />
                                    </figure>
                                    <div className="ra-card__body">
                                        <h3>{l.name}</h3>
                                        <dl className="ra-facts ra-facts--2">{l.facts.slice(0, 2).map(([k, v]: string[]) => <div key={k}><dt>{k}</dt><dd><Nw t={v} /></dd></div>)}</dl>
                                        <span className="ra-link">View the range{"\u00a0"}→</span>
                                    </div>
                                </RaLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="ra-sec ra-sec--alt" aria-label="Rafaelo Art in figures">
                <div className="ra-wrap ra-figs">
                    <Count value={2010} from={1990} label="Founded in Bacău, Romania" />
                    <Count value={6} from={0} label="Product lines" />
                    <Count value={30} from={0} prefix="~" label="People on our team" />
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="fac-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">Our factory</p>
                        <h2 id="fac-h" className="ra-d">Every frame starts as raw wood.</h2>
                    </div>
                    <figure className="ra-media ra-media--photo ra-open">
                        <img src={im(PALLET.src, 1024)} srcSet={srcSet(PALLET.src, 2048)} sizes={lazySizes("(max-width: 809.98px) calc(100vw - 32px), 1000px")} alt={PALLET.alt} style={{ backgroundColor: tone(PALLET.src) }} loading="lazy" decoding="async" />
                    </figure>
                    <div className="ra-fac2">
                        <p className="ra-lead">In Bacău we cut and join the stretcher bars, stretch the canvas over them and pack every order. We have worked this way since 2010.</p>
                        <div className="ra-stack">
                            <ol className="ra-steps">
                                <li>We cut and join the bars.</li>
                                <li>We stretch the canvas over them.</li>
                                <li>We pack every order.</li>
                            </ol>
                            <p><RaLink className="ra-link" href={"/about"}>How we work{"\u00a0"}→</RaLink></p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="ra-sec ra-sec--alt" aria-labelledby="loupe-h">
                <div className="ra-wrap ra-loupe">
                    <div className="ra-stack">
                        <p className="ra-muted">Look closer</p>
                        <h2 id="loupe-h" className="ra-d">See the weave before you order.</h2>
                        <p className="ra-lead">Move the magnifier across raw linen and its primed side. On a phone, tap where you want to look.</p>
                        <div className="ra-actions"><Button href="/canvas-fabric" variant="ghost">See all canvas fabrics</Button></div>
                    </div>
                    <Loupe img={LINEN} />
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="cta-h">
                <div className="ra-wrap">
                    <div className="ra-cta">
                        <div className="ra-stack ra-stack--m">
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
