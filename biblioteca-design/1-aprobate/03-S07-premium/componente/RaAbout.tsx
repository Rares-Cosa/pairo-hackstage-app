import * as React from "react"
import { useIsStaticRenderer } from "framer"
import { RaStyle, Button, RaLink, Nw, Pic } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"

// Pagina About, după alegerea lui Rafael AB1 „Factory tour / process” (M3 §3 și §7):
//   rezumat → povestea fondatorului → istoria pe ani → turul fabricii în 5 pași, cu fotografii mari, alternând stânga/dreapta → datele firmei → CTA.
// Povestea și cronologia (1995 → azi) vin din catalogul oficial 2025, cu fotografii de arhivă: F-13…F-19 ✅ în seo/fapte-firma.md.
// 2003 = începutul afacerii, 2010 = înregistrarea SRL. Sunt repere DIFERITE și se scriu separat, niciodată amestecate.
// Fotografii reale din fabrică (fără oameni, fără stoc), cerute la lățimea afișată (Pic). Textele vin din RaData (pages.about).

const SITE = "https://www.rafaeloartist.com"
const CSS = `
.ab-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:64px;align-items:end;padding:32px 0 72px}
/* Povestea fondatorului: portretul de arhivă lângă cuvintele lui din catalog, cu semnătura și studiile dedesubt. */
.ab-founder{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:64px;align-items:center}
.ab-founder__media{margin:0;aspect-ratio:3/4}
.ab-founder__txt{display:grid;gap:20px;max-width:640px}
.ab-founder blockquote{margin:0;display:grid;gap:14px}
.ab-sign{display:grid;gap:2px}
.ab-sign dt{font-weight:600}
.ab-edu{list-style:none;margin:0;padding:20px 0 0;display:grid;gap:6px;border-top:1px solid var(--line-s)}
/* Cronologia: anul în coloana lui, textul pe o linie verticală cu punct, fotografia de arhivă în dreapta (unde există). */
.ab-story{display:grid;list-style:none;margin:0;padding:0}
.ab-story li{display:grid;grid-template-columns:minmax(0,140px) minmax(0,1fr) minmax(0,300px);gap:48px;align-items:start}
.ab-story__b{position:relative;display:grid;gap:10px;align-content:start;align-self:stretch;border-left:1px solid var(--line-s);padding:0 0 48px 32px}
.ab-story li:last-child .ab-story__b{border-left-color:transparent;padding-bottom:0}
.ab-story__b::before{content:"";position:absolute;left:-5px;top:7px;width:9px;height:9px;border-radius:999px;background:var(--ink)}
.ab-story h3{font-weight:600}
.ab-story__m{margin:0 0 48px;aspect-ratio:4/3}
/* Capitolul de istorie, cerut de Rafael pe 27 oct 2026 („mai animat și arhaic, e un legacy aici”): fond de hârtie caldă,
   iar fotografiile de arhivă arată a tipărituri vechi — passepartout alb, linie caldă și o ușoară înclinare, alternând. */
.ab-era{background:var(--paper)}
.ab-print{background:var(--bg);padding:8px;border:1px solid var(--paper-line);border-radius:8px}
.ab-print img{filter:sepia(.42) contrast(1.02)}
.ab-story li:nth-child(odd) .ab-story__m{transform:rotate(-1.1deg)}
.ab-story li:nth-child(even) .ab-story__m{transform:rotate(1.2deg)}
.ab-founder__media{transform:rotate(-1.4deg)}
.ab-end{max-width:820px}
/* Deviza — varianta „pe pânză”, aleasă de Rafael pe 27 oct 2026 din catalogul design/catalog-deviza/ („e prea urât,
   trebuie elegant, artistic, în ton cu brandul”). Cuvintele stau pe o fotografie REALĂ de pânză grunduită — suprafața
   pe care se naște un tablou — acoperită cu un voal alb, ca textul să rămână lizibil. Litera: Space Grotesk 500 (din 28 oct, S08; înainte Archivo), largă și
   liniștită. Mare, dar nu grea: prima variantă, la greutatea 850, arăta ca un zid de text. Fără MAJUSCULE la mărimea
   mare (V-A4); eticheta scurtă e singura cu majuscule, la spațierea permisă de 0,06em. */
.ab-creed{position:relative;overflow:hidden;background:var(--bg);padding:140px 0;text-align:center}
.ab-creed__bg{position:absolute;inset:0}
.ab-creed__bg img{width:100%;height:100%;object-fit:cover}
.ab-creed__bg::after{content:"";position:absolute;inset:0;background:rgba(255,255,255,.62)}
.ab-creed__in{position:relative;display:grid;gap:40px;justify-items:center;max-width:1120px}
.ab-creed__lbl{color:var(--ink2);text-transform:uppercase;letter-spacing:0.06em}
.ab-creed__m{font-family:var(--display);font-weight:500;font-variation-settings:"wdth" 104;font-size:clamp(30px,5.2cqi,56px);line-height:1.2;letter-spacing:-0.012em}
.ab-creed__m em{font-style:normal;font-weight:700}
.ab-creed__r{display:block}
.ab-creed__linie{width:72px;height:1px;background:var(--ink2);opacity:.6}
.ab-creed__j{max-width:520px;color:var(--ink2);text-wrap:pretty}
.ab-creed__s{font-family:var(--display);font-weight:600}
.ab-tour{display:grid;gap:96px;list-style:none;margin:0;padding:0;counter-reset:st}
.ab-step{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:64px;align-items:center;counter-increment:st}
.ab-step:nth-child(even){grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
.ab-step:nth-child(even) .ab-step__media{order:2}
.ab-step__media{aspect-ratio:4/3;margin:0}
.ab-step__txt{display:grid;gap:12px;align-content:center;max-width:440px}
.ab-step__n::before{content:counter(st,decimal-leading-zero)}
/* FX6 — turul fabricii pe orizontală: banda alunecă la stânga cât timp secțiunea trece prin ecran.
   Progresul (--p, 0→1) îl dă JavaScriptul, NU "animation-timeline: view()": în site-ul publicat Framer învelește
   pagina într-un div cu overflow:hidden, iar cronometrul de derulare se raportează la acel înveliș, care nu
   derulează niciodată. Verificat pe live pe 27 oct 2026: banda stătea înțepenită la −622 px și bara la 35%,
   oriunde ai fi derulat. Fără JavaScript sau la „reduced motion” rămâne lista verticală de mai sus. */
.ab-prog{display:none;height:3px;border-radius:9px;background:var(--line);overflow:hidden}
.ab-prog span{display:block;height:100%;background:var(--ink);transform-origin:left}
.ab-motion .ab-tourx{--gut:96px;--p:0;overflow:clip;display:grid;grid-template-columns:minmax(0,1fr);gap:24px;padding-block:8px}
.ab-motion .ab-tourx .ab-tour{display:flex;gap:24px;width:max-content;transform:translateX(calc((-100% + 100cqi - var(--gut)) * var(--p)))}
.ab-motion .ab-tourx .ab-step,.ab-motion .ab-tourx .ab-step:nth-child(even){flex:0 0 min(56cqi,600px);grid-template-columns:1fr;gap:16px}
.ab-motion .ab-tourx .ab-step:nth-child(even) .ab-step__media{order:0}
.ab-motion .ab-tourx .ab-step__txt{max-width:none}
.ab-motion .ab-tourx .ab-prog{display:block}
.ab-motion .ab-tourx .ab-prog span{transform:scaleX(var(--p))}
/* Cum lucrăm — condițiile comerciale, scrise ca o fișă tehnică: trei coloane, fiecare rând pe linia lui.
   Fără cifre neconfirmate și fără promisiuni pe care nu le-a scris Rafael. */
.ab-work{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:64px}
.ab-work h3{font-weight:600}
.ab-work ul{display:grid;gap:24px;margin-top:28px}
.ab-work li{display:grid;gap:4px;border-top:1px solid var(--line);padding-top:16px}
.ab-work b{font-weight:600}
.ab-legal{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--line)}
.ab-legal div{display:grid;gap:4px;padding:16px 16px 0 0}
.ab-legal dt{color:var(--ink2)}
.ab-legal dd{font-weight:600}
@container (max-width:1100px){
 .ab-hero{grid-template-columns:1fr;gap:24px;align-items:start;padding-bottom:56px}
 .ab-tour{gap:72px}
 .ab-step,.ab-step:nth-child(even){gap:40px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 .ab-legal{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ab-work{gap:40px}
 .ab-tourx{--gut:64px}
 .ab-founder{gap:40px}
 .ab-story li{grid-template-columns:minmax(0,110px) minmax(0,1fr) minmax(0,220px);gap:32px}
}
@container (max-width:809.98px){
 .ab-hero{padding-bottom:40px}
 .ab-founder{grid-template-columns:1fr;gap:28px}
 .ab-founder__media{max-width:320px}
 .ab-story li{position:relative;grid-template-columns:1fr;gap:12px;padding:0 0 32px 28px;border-left:1px solid var(--line-s)}
 .ab-story li:last-child{border-left-color:transparent;padding-bottom:0}
 .ab-story li::before{content:"";position:absolute;left:-5px;top:9px;width:9px;height:9px;border-radius:999px;background:var(--ink)}
 .ab-story__b{border-left:0;padding:0;gap:8px}
 .ab-story__m{margin-bottom:0;max-width:240px}
 .ab-story__b::before{display:none}
 .ab-tour{gap:48px}
 .ab-step,.ab-step:nth-child(even){grid-template-columns:1fr;gap:20px}
 .ab-step:nth-child(even) .ab-step__media{order:0}
 .ab-step__txt{max-width:none}
 .ab-legal div{padding:12px 12px 12px 0}
 .ab-work{grid-template-columns:1fr;gap:36px}
 .ab-work ul{margin-top:20px}
 .ab-tourx{--gut:32px}
 .ab-tourx .ab-step,.ab-tourx .ab-step:nth-child(even){flex-basis:80cqi}
 .ab-creed{padding:96px 0}
 .ab-creed__in{gap:28px}
 .ab-creed__r{display:inline}
 .ab-creed__m{text-wrap:balance}
}
/* FX7 — capitolul de istorie prinde viață la derulare: reperele urcă, linia de cerneală se trage în jos ca un
   traseu desenat, fotografiile se așază în ramă. Fiecare reper se dezvăluie O SINGURĂ DATĂ, când intră în cadru
   (IntersectionObserver + tranziții CSS) — fără bucle (EF-11) și fără nimic care să ruleze la nesfârșit.
   Clasa ".ab-motion" o pune JavaScriptul: fără el, la „reduced motion” sau în editorul Framer, totul rămâne vizibil, fix. */
.ab-motion .ab-story li{opacity:0;transform:translateY(22px);transition:opacity .7s ease,transform .7s ease}
.ab-motion .ab-story li.is-in{opacity:1;transform:none}
.ab-motion .ab-story__b::after{content:"";position:absolute;left:-1px;top:0;bottom:0;width:1px;background:var(--ink);transform:scaleY(0);transform-origin:top;transition:transform 1s ease .15s}
.ab-motion .ab-story li.is-in .ab-story__b::after{transform:scaleY(1)}
.ab-motion .ab-story li:last-child .ab-story__b::after{display:none}
.ab-motion .ab-print img{opacity:0;transform:scale(1.06);transition:opacity .8s ease .1s,transform .8s ease .1s}
.ab-motion .ab-story li.is-in .ab-print img,.ab-motion .ab-founder__media.is-in img{opacity:1;transform:none}
.ab-motion .ab-work li{opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform .7s ease}
.ab-motion .ab-work li.is-in{opacity:1;transform:none}
.ab-motion .ab-end{opacity:0;transform:translateY(22px);transition:opacity .7s ease,transform .7s ease}
.ab-motion .ab-end.is-in{opacity:1;transform:none}
/* Deviza se așază rând cu rând, o singură dată, la intrarea în cadru: întâi eticheta, apoi rândurile devizei,
   linia, fraza din urmă și semnătura. Mișcare lentă și mică (16 px) — eleganță, nu spectacol. */
.ab-motion :is(.ab-creed__lbl,.ab-creed__r,.ab-creed__linie,.ab-creed__j,.ab-creed__s){opacity:0;transform:translateY(16px);transition:opacity .9s ease,transform .9s cubic-bezier(.2,.7,.2,1)}
.ab-motion .ab-creed__in.is-in :is(.ab-creed__lbl,.ab-creed__r,.ab-creed__linie,.ab-creed__j,.ab-creed__s){opacity:1;transform:none}
.ab-motion .ab-creed__r:nth-child(1){transition-delay:.12s}
.ab-motion .ab-creed__r:nth-child(2){transition-delay:.24s}
.ab-motion .ab-creed__r:nth-child(3){transition-delay:.36s}
.ab-motion .ab-creed__linie{transition-delay:.52s}
.ab-motion .ab-creed__j{transition-delay:.62s}
.ab-motion .ab-creed__s{transition-delay:.72s}
/* pe telefon traseul e pe marginea rândului, nu lângă text: linia de cerneală se mută acolo, altfel rămânea o liniuță răzleață */
@container (max-width:809.98px){
 .ab-motion .ab-story__b::after{display:none}
 .ab-motion .ab-story li::after{content:"";position:absolute;left:-1px;top:0;bottom:0;width:1px;background:var(--ink);transform:scaleY(0);transform-origin:top;transition:transform 1s ease .15s}
 .ab-motion .ab-story li.is-in::after{transform:scaleY(1)}
 .ab-motion .ab-story li:last-child::after{display:none}
}
@media (prefers-reduced-motion:reduce){
 .ab-motion .ab-story li,.ab-motion .ab-end,.ab-motion .ab-print img,.ab-motion .ab-work li{opacity:1;transform:none;transition:none}
 .ab-motion :is(.ab-creed__lbl,.ab-creed__r,.ab-creed__linie,.ab-creed__j,.ab-creed__s){opacity:1;transform:none;transition:none}
 .ab-motion .ab-story li .ab-story__b::after,.ab-motion .ab-story li::after{transition:none}
}
`

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaAbout() {
    const A = RA_DATA.pages.about
    const F: any = A.founder
    const C: any = A.creed
    const W: any = A.work
    // turul pe orizontală: pozele ies din ecran pe lateral și browserul nu le-ar încărca leneș până nu intră în cadru;
    // le pornim când secțiunea se apropie (cu ~1 ecran înainte), ca să nu apară cadre goale când alunecă
    const tour = React.useRef<HTMLDivElement>(null)
    const root = React.useRef<HTMLDivElement>(null)
    const still = useIsStaticRenderer()
    React.useEffect(() => {
        const el = tour.current
        if (!el || typeof IntersectionObserver === "undefined") return
        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return
            el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((i) => { i.loading = "eager" })
            io.disconnect()
        }, { rootMargin: "0px 0px 400px 0px" })
        io.observe(el)
        return () => io.disconnect()
    }, [])
    // Mișcarea paginii. CSS-ul legat de derulare (`animation-timeline: view()`) NU funcționează în site-ul publicat:
    // Framer învelește pagina într-un div cu overflow:hidden, iar cronometrul se raportează la acel înveliș, care nu
    // derulează niciodată (verificat pe live, 27 oct 2026). De aceea progresul îl calculăm aici, din poziția în ecran.
    // Fără JavaScript, la „reduced motion” sau în editorul Framer, clasa nu se pune și pagina rămâne întreagă, doar fixă.
    React.useEffect(() => {
        const el = root.current
        if (!el || still || typeof IntersectionObserver === "undefined") return
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
        el.classList.add("ab-motion")
        const io = new IntersectionObserver((intrari) => {
            for (const i of intrari) if (i.isIntersecting) { i.target.classList.add("is-in"); io.unobserve(i.target) }
        }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 })
        el.querySelectorAll(".ab-story li,.ab-founder__media,.ab-end,.ab-creed__in,.ab-work li").forEach((t) => io.observe(t))
        // banda turului: 0 când secțiunea ajunge la 85% din înălțimea ecranului, 1 după ce a urcat cu propria înălțime
        const tx = el.querySelector<HTMLElement>(".ab-tourx")
        let cerut = 0
        const masoara = () => {
            cerut = 0
            if (!tx) return
            const r = tx.getBoundingClientRect(), vh = window.innerHeight || 1
            tx.style.setProperty("--p", String(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / Math.max(1, r.height)))))
        }
        const cere = () => { if (!cerut) cerut = requestAnimationFrame(masoara) }
        masoara()
        window.addEventListener("scroll", cere, { passive: true })
        window.addEventListener("resize", cere)
        return () => {
            io.disconnect()
            window.removeEventListener("scroll", cere)
            window.removeEventListener("resize", cere)
            if (cerut) cancelAnimationFrame(cerut)
        }
    }, [still])
    const ld = {
        "@context": "https://schema.org",
        "@graph": [
            { "@type": "AboutPage", name: A.h1, url: SITE + "/about" },
            { "@type": "Organization", "@id": SITE + "/#organization", name: "Rafaelo Art", legalName: "RAFAELO ART SRL", url: SITE + "/", vatID: "RO27763411", foundingDate: "2010-11-30" },
            { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: "About", item: SITE + "/about" }] },
        ],
    }
    return (
        <div className="ra" ref={root}>
            <RaStyle />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

            <section className="ra-wrap" aria-labelledby="ab-h1">
                <nav className="ra-crumbs" aria-label="Breadcrumb" style={{ paddingTop: 24 }}>
                    <ol><li><RaLink href="/">Home</RaLink></li><li><span aria-current="page">About</span></li></ol>
                </nav>
                <div className="ab-hero">
                    <div className="ra-stack ra-enter">
                        <p className="ra-muted">Since 2003 · Bacău</p>
                        <h1 id="ab-h1" className="ra-d">{A.h1}</h1>
                    </div>
                    <p className="ra-lead">{A.lead}</p>
                </div>
            </section>

            <section className="ra-sec ab-era" aria-labelledby="ab-fo-h">
                <div className="ra-wrap">
                    <div className="ab-founder">
                        <figure className="ra-media ra-media--photo ab-print ab-founder__media">
                            <Pic img={F.img} boxAr={3 / 4} w={908} sizes="(max-width: 809.98px) 320px, (max-width: 1100px) 34vw, 420px" />
                        </figure>
                        <div className="ab-founder__txt">
                            <p className="ra-muted">Our founder</p>
                            <h2 id="ab-fo-h" className="ra-d">{F.h2}</h2>
                            <blockquote>{F.quote.map((q: string, i: number) => <p key={i} className={i === 0 ? "ra-lead" : "ra-muted"}><Nw t={q} /></p>)}</blockquote>
                            <dl className="ab-sign"><dt>{F.name}</dt><dd className="ra-muted">{F.role}</dd></dl>
                            <ul className="ab-edu">
                                <li className="ra-muted">{F.edu_h}</li>
                                {F.edu.map((e: string) => <li key={e}>{e}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <section className="ra-sec ab-era" aria-labelledby="ab-story-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">Our story</p>
                        <h2 id="ab-story-h" className="ra-d">{A.story_h2}</h2>
                    </div>
                    <ol className="ab-story">
                        {A.story.map((m: any) => (
                            <li key={m.y}>
                                <p className="ra-d ra-num">{m.y}</p>
                                <div className="ab-story__b">
                                    <h3>{m.t}</h3>
                                    <p className="ra-muted"><Nw t={m.d} /></p>
                                </div>
                                {m.img
                                    ? <figure className="ra-media ra-media--photo ab-print ab-story__m">
                                          <Pic img={m.img} boxAr={4 / 3} w={640} sizes="(max-width: 809.98px) 240px, (max-width: 1100px) 220px, 300px" />
                                      </figure>
                                    : <span />}
                            </li>
                        ))}
                    </ol>
                    {A.story_end && <p className="ra-d ab-end">{A.story_end}</p>}
                </div>
            </section>

            <section className="ra-sec ab-creed" aria-labelledby="ab-creed-h">
                <div className="ab-creed__bg" aria-hidden="true"><Pic img={C.img} boxAr={16 / 5} w={1600} sizes="100vw" alt="" /></div>
                <div className="ra-wrap ab-creed__in">
                    <p className="ab-creed__lbl">{C.label}</p>
                    <h2 id="ab-creed-h" className="ab-creed__m">
                        {C.big.map((l: string, i: number) => (
                            <span key={i} className="ab-creed__r">{l.split("**").map((t: string, j: number) => (j % 2 ? <em key={j}>{t}</em> : t))}{" "}</span>
                        ))}
                    </h2>
                    <span className="ab-creed__linie" aria-hidden="true" />
                    <p className="ab-creed__j">{C.end}</p>
                    <p className="ab-creed__s">{C.sign}</p>
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="ab-steps-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-head">
                        <div className="ra-stack ra-stack--s">
                            <p className="ra-muted">How we make it</p>
                            <h2 id="ab-steps-h" className="ra-d">From raw wood to a packed order.</h2>
                        </div>
                        <RaLink className="ra-link" href="/stretched-canvas">See the canvases{"\u00a0"}→</RaLink>
                    </div>
                    <div className="ab-tourx" ref={tour}>
                    <ol className="ab-tour">
                        {A.steps.map((st: any) => (
                            <li key={st.t} className="ab-step">
                                <figure className="ra-media ra-media--photo ab-step__media">
                                    <Pic img={{ ...st.img, fit: "cover" }} boxAr={4 / 3} w={1080} sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(50vw - 52px), 680px" />
                                </figure>
                                <div className="ab-step__txt">
                                    <p className="ra-muted ra-num ab-step__n" aria-hidden="true"></p>
                                    <h3 className="ra-d">{st.t}</h3>
                                    <p className="ra-lead">{st.d}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <div className="ab-prog" aria-hidden="true"><span /></div>
                    </div>
                </div>
            </section>

            <section className="ra-sec ra-sec--alt" aria-labelledby="ab-work-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">How we work</p>
                        <h2 id="ab-work-h" className="ra-d">{W.h2}</h2>
                    </div>
                    <div className="ab-work">
                        {W.cols.map((c: any) => (
                            <div key={c.t}>
                                <h3>{c.t}</h3>
                                <ul>{c.items.map(([k, v]: string[]) => <li key={k}><b>{k}</b><p className="ra-muted"><Nw t={v} /></p></li>)}</ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="ab-co-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <h2 id="ab-co-h" className="ra-d">Company details</h2>
                    <dl className="ab-legal">{A.legal.filter(([k]: string[]) => k !== "Founded").map(([k, v]: string[]) => <div key={k}><dt>{k}</dt><dd><Nw t={v} /></dd></div>)}</dl>
                </div>
            </section>

            <section className="ra-sec" aria-labelledby="ab-cta-h">
                <div className="ra-wrap">
                    <div className="ra-sample">
                        <div className="ra-stack">
                            <h2 id="ab-cta-h" className="ra-d">Work with us.</h2>
                            <p className="ra-lead">Ask for samples or a quote for the products and quantities you need.</p>
                            <div className="ra-actions">
                                <Button href="/contact">Request samples</Button>
                                <Button href="/blog/stretched-canvas/our-products" variant="ghost">See the products</Button>
                            </div>
                        </div>
                        <ol className="ra-steps">{RA_DATA.sample.steps.map((t: string) => <li key={t}>{t}</li>)}</ol>
                    </div>
                </div>
            </section>
        </div>
    )
}
