import * as React from "react"
import { useIsStaticRenderer } from "framer"
import { useReduced } from "./RaSystem.tsx"

// „Cum se construiește o pânză Rafaelo”: cadrele unei randări Blender (geometrie din dimensiunile reale, texturi din macro-urile reale)
// se derulează odată cu pagina, pe o scenă lipită de ecran. Textul pașilor e HTML (se vede și fără animație, se indexează).
// Cadrele se încarcă doar când secțiunea se apropie; pe telefon jumătate din ele, la 512 px. La „reduced motion” și în editor:
// patru cadre-cheie statice, fără derulare. Desenarea e pe <canvas>, o singură dată pe cadru de animație al browserului.

const BUILD_CSS = `
.rb{position:relative;height:340vh;background:var(--stage);color:#fff}
.rb:not(.rb--scrub){height:auto}
.rb__pin{position:sticky;top:0;height:100svh;padding-top:88px;box-sizing:border-box;display:grid;align-items:center;overflow:hidden;background:radial-gradient(60% 70% at 68% 50%,#5E7F88 0%,var(--stage) 62%)}
.rb:not(.rb--scrub) .rb__pin{position:static;height:auto;padding-block:96px}
.rb__grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px;align-items:center;height:100%;width:100%}
.rb__copy{position:relative;display:grid;gap:20px;align-content:center;padding-left:28px}
.rb__eyebrow{margin:0;color:rgba(255,255,255,.86)}
.rb__title{margin:0;color:#fff}
.rb__steps{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:2px}
.rb__steps li{display:grid;grid-template-columns:40px minmax(0,1fr);gap:0 12px;padding:10px 0;opacity:.78;transition:opacity .35s ease}
.rb__steps li.is-on{opacity:1}
.rb__n{grid-row:span 2;font-weight:600;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.86);transition:color .35s ease}
.rb__steps li.is-on .rb__n{color:var(--acc-h)}
.rb__t{font-weight:600}
.rb__d{grid-column:2;color:rgba(255,255,255,.92);display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.2,.7,.2,1)}
.rb__d{overflow:hidden}
.rb__steps li.is-on .rb__d,.rb:not(.rb--scrub) .rb__d{grid-template-rows:1fr}
.rb__bar{position:absolute;left:0;top:12%;bottom:12%;width:3px;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden}
.rb__bar::after{content:"";position:absolute;inset:0;background:var(--acc);transform-origin:top;transform:scaleY(var(--p,0))}
.rb__stage{position:relative;justify-self:center;width:min(100%,calc(100svh - 88px - 40px));aspect-ratio:1}
.rb__stage{-webkit-mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent),linear-gradient(180deg,transparent,#000 6%,#000 94%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent),linear-gradient(180deg,transparent,#000 6%,#000 94%,transparent);mask-composite:intersect}
.rb__poster,.rb__cv{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}
.rb__poster{transition:opacity .4s ease}
.rb__keys{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.rb__keys img{width:100%;aspect-ratio:1;display:block;border-radius:12px}
.rb__keys span{display:block;margin-top:8px;font-weight:600}
@container (max-width:809.98px){
 .rb{height:300vh}
 .rb__grid{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:4px;align-items:start;align-content:start;padding-block:20px}
 .rb__copy{padding-left:16px;gap:6px}
 .rb__steps{margin:0}
 .rb--scrub .rb__steps li{display:none;padding:4px 0}
 .rb--scrub .rb__steps li.is-on{display:grid}
 .rb__bar{top:0;bottom:0}
 .rb__pin{padding-top:64px}
 .rb__stage{width:100%;max-width:min(100%,calc(100svh - 64px - 250px))}
}
@media (prefers-reduced-motion:reduce){.rb__steps li,.rb__n,.rb__d,.rb__poster{transition:none}}
`

export type BuildStep = { at: number; n: string; t: string; d: string }

const cdn = (src: string, p: number) => `${src}?scale-down-to=${p}`

export default function BuildSequence(props: { frames: string[]; steps: BuildStep[]; eyebrow: string; title: string; label: string }) {
    const { frames, steps, eyebrow, title, label } = props
    const still = useIsStaticRenderer()
    const reduced = useReduced()
    const sec = React.useRef<HTMLElement>(null)
    const cv = React.useRef<HTMLCanvasElement>(null)
    const bar = React.useRef<HTMLSpanElement>(null)
    const [active, setActive] = React.useState(0)
    const [live, setLive] = React.useState(false)
    const scrub = !still && !reduced && frames.length > 1

    React.useEffect(() => {
        if (!scrub) return
        const el = sec.current, c = cv.current
        if (!el || !c) return
        const phone = window.matchMedia?.("(max-width: 809.98px)").matches
        const pick = phone ? frames.filter((_, i) => i % 2 === 0 || i === frames.length - 1) : frames
        const size = phone ? 512 : 1024
        const imgs: (HTMLImageElement | null)[] = pick.map(() => null)
        let started = false, raf = 0, shown = -1, want = 0, alive = true
        const ctx = c.getContext("2d")
        const fit = () => {
            const r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1)
            c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); shown = -1; draw()
        }
        const nearest = (i: number) => {
            for (let k = 0; k < pick.length; k++) {
                if (imgs[i - k]?.complete && imgs[i - k]!.naturalWidth) return i - k
                if (imgs[i + k]?.complete && imgs[i + k]!.naturalWidth) return i + k
            }
            return -1
        }
        const draw = () => {
            raf = 0
            if (!ctx) return
            const j = nearest(want)
            if (j < 0 || j === shown) return
            const im = imgs[j]!; const s = Math.min(c.width / im.naturalWidth, c.height / im.naturalHeight)
            const w = im.naturalWidth * s, h = im.naturalHeight * s
            ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h); shown = j
            if (!live) setLive(true)
        }
        const kick = () => { if (!raf) raf = requestAnimationFrame(draw) }
        const load = () => {
            if (started) return; started = true
            // ordinea: întâi cadrele-cheie (la fiecare 8), apoi restul — derularea are imediat ceva de arătat
            const order = [...pick.keys()].sort((a, b) => (a % 8 === 0 ? 0 : 1) - (b % 8 === 0 ? 0 : 1) || a - b)
            let k = 0
            const next = () => {
                if (!alive || k >= order.length) return
                const i = order[k++]; const im = new Image(); im.decoding = "async"
                // decode() înainte de a fi folosit: drawImage pe o poză nedecodată o decodează pe firul principal (sacadare pe iPhone)
                const done = () => { imgs[i] = im; if (i === want || shown < 0) kick(); next() }
                im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).then(done, done) }
                im.onerror = () => next()
                im.src = cdn(pick[i], size)
            }
            for (let t = 0; t < 4; t++) next()
        }
        // lipirea nativă (sticky) cere ca niciun strămoș să nu aibă overflow:hidden; în Preview-ul Framer și fără custom code
        // nu e garantată → dacă panoul nu stă lipit, îl ține pe loc position:fixed (mutat de compozitor, fără întârziere față de deget);
        // doar dacă și fixed e deviat (un strămoș cu transform) rămâne transform-ul din JS
        const pin = el.querySelector(".rb__pin") as HTMLElement | null
        let mode = 0, at = -1, act = -1 // mode: 0 sticky nativ · 1 fixed · 2 transform
        const S = (o: Record<string, string>) => { if (pin) Object.assign(pin.style, o) }
        const place = (off: number, span: number, r: DOMRect) => {
            if (!pin) return
            if (mode === 2) { pin.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`; return }
            const z = off <= 0 ? 0 : off >= span ? 2 : 1
            if (z === 1) S({ position: "fixed", top: "0", bottom: "", left: r.left + "px", width: r.width + "px" })
            else if (z !== at) S({ position: "absolute", top: z === 0 ? "0" : "", bottom: z === 2 ? "0" : "", left: "0", width: "100%" })
            if (z === 1 && at !== 1 && Math.abs(pin.getBoundingClientRect().top) > 2) {
                mode = 2; S({ position: "relative", top: "0", bottom: "", left: "", width: "", willChange: "transform" }); place(off, span, r); return
            }
            at = z
        }
        const onScroll = () => {
            const r = el.getBoundingClientRect(), span = r.height - window.innerHeight
            const off = Math.max(0, Math.min(span, -r.top))
            if (pin && mode === 0 && off > 4 && off < span - 4 && Math.abs(pin.getBoundingClientRect().top) > 2) mode = 1
            if (mode) place(off, span, r)
            const p = Math.max(0, Math.min(1, span > 0 ? -r.top / span : 0))
            want = Math.round(p * (pick.length - 1))
            bar.current?.style.setProperty("--p", p.toFixed(4))
            let a = 0; steps.forEach((s, i) => { if (p >= s.at) a = i }); if (a !== act) { act = a; setActive(a) }
            kick()
        }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) load() }, { rootMargin: "150% 0px" })
        io.observe(el)
        const ro = new ResizeObserver(fit); ro.observe(c)
        // capture pe document: prinde și derularea unui container interior (nu doar a ferestrei)
        document.addEventListener("scroll", onScroll, { passive: true, capture: true }); window.addEventListener("resize", onScroll); onScroll(); fit()
        return () => { alive = false; io.disconnect(); ro.disconnect(); document.removeEventListener("scroll", onScroll, true); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf) }
    }, [scrub, frames.join("|")])

    const keyFrames = [0.18, 0.45, 0.72, 1].map((t) => frames[Math.round(t * (frames.length - 1))]).filter(Boolean)
    return (
        <section ref={sec} className={`rb${scrub ? " rb--scrub" : ""}`} aria-labelledby="rb-h">
            <style>{BUILD_CSS}</style>
            <div className="rb__pin">
                <div className="ra-wrap rb__grid">
                    <div className="rb__copy">
                        <p className="rb__eyebrow">{eyebrow}</p>
                        <h2 id="rb-h" className="ra-d rb__title">{title}</h2>
                        <ol className="rb__steps">
                            {steps.map((s, i) => (
                                <li key={s.n} className={scrub && i === active ? "is-on" : undefined} aria-current={scrub && i === active ? "step" : undefined}>
                                    <span className="rb__n" aria-hidden="true">{s.n}</span>
                                    <span className="rb__t">{s.t}</span>
                                    <span className="rb__d"><span style={{ minHeight: 0 }}>{s.d}</span></span>
                                </li>
                            ))}
                        </ol>
                        {scrub && <span ref={bar} className="rb__bar" aria-hidden="true" />}
                    </div>
                    {scrub ? (
                        <div className="rb__stage" role="img" aria-label={label}>
                            <img className="rb__poster" src={cdn(frames[0], 1024)} alt="" loading="lazy" decoding="async" style={{ opacity: live ? 0 : 1 }} />
                            <canvas ref={cv} className="rb__cv" />
                        </div>
                    ) : (
                        <ul className="rb__keys" aria-label={label}>
                            {keyFrames.map((f, i) => <li key={f}><img src={cdn(f, 1024)} alt="" loading="lazy" decoding="async" />{steps[i] && <span>{steps[i].t}</span>}</li>)}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    )
}
