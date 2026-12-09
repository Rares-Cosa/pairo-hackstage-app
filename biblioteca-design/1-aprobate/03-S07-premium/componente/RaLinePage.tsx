import * as React from "react"
import { flushSync } from "react-dom"
import { addPropertyControls, ControlType } from "framer"
import { RaStyle, Button, im, srcSet, fit, RaLink, ProfileDrawing, Pic, Nw, AddSample, useReveal } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"

// Pagina unei linii de produs, aleasă de Rafael: C3 „Hybrid line page” + PP2 „Sample-request-led” (+ tabel de comparație, PP1).
// Tot conținutul vine din RaData.tsx (generat din design/date/produse.json): o singură sursă, fără text scris de mână aici.
// HTML semantic: un singur H1, H2 pe secțiuni, H3 pe produse, <table> pentru comparație, breadcrumb + JSON-LD BreadcrumbList.
// Filtrele și galeria sunt butoane (aria-pressed); fără JS se vede tot (SSR randează lista completă).

const SITE = "https://www.rafaeloartist.com"
const PRODUCTS_HUB = "/blog/stretched-canvas/our-products"

type Img = { src: string; alt: string; fit?: string }
type Item = Record<string, any>
type Line = Record<string, any>


function Spec({ rows, one }: { rows: [string, any][]; one?: boolean }) {
    const r = rows.filter(([, v]) => v !== null && v !== undefined && v !== "")
    return (
        <dl className={`ra-spec${one ? " ra-spec--one" : ""}`}>
            {r.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd><Nw t={v} /></dd></div>
            ))}
        </dl>
    )
}

const reasonOf = (line: Line) => (line.kind === "catalogue" ? "quote" : "samples")
const sampleHref = (line: Line, item?: Item) =>
    `/contact?reason=${reasonOf(line)}&line=${encodeURIComponent(line.slug)}${item ? `&product=${encodeURIComponent(item.name || item.code)}` : ""}`



function ProductCard({ it, line }: { it: Item; line: Line }) {
    const isRoll = line.kind === "rolls"
    const m: Img = it.macro || it.main
    const facts: [string, any][] = isRoll
        ? [["Fibre", it.fibre], ["Texture", it.texture], ["Widths", `${it.widths.join(", ")} cm`]]
        : [["Fibre", it.fibre], ["Texture", it.texture], ["Standard profile", it.std]]
    return (
        <RaLink className="ra-card ra-pcard" href={it.url} aria-label={`${it.name}: ${it.gsm} gsm, view product`}>
            <figure className={`ra-media ra-ar-1 ${m.fit === "contain" ? "ra-media--cut" : "ra-media--photo"}`} style={{ background: "var(--bg)" }}>
                <Pic img={m} boxAr={1} sizes="(max-width: 809.98px) 112px, (max-width: 1100px) calc(50vw - 40px), 360px" />
            </figure>
            <div className="ra-card__body">
                <div className="ra-item__top">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted"><Nw t={[it.code ? `Code ${it.code}` : null, it.group].filter(Boolean).join(" · ")} /></p>
                        <h3>{it.name}</h3>
                    </div>
                    <p className="ra-d ra-num ra-pcard__gsm">{it.gsm}<span className="ra-muted" style={{ fontSize: 17, letterSpacing: 0 }}> gsm</span></p>
                </div>
                <p className="ra-muted ra-pcard__line"><Nw t={[`${it.gsm} gsm`, it.texture, isRoll ? `${it.widths.join(", ")} cm` : it.std].join(" · ")} /></p>
                <Spec rows={facts} one />
                <span className="ra-link">View product{"\u00a0"}→</span>
            </div>
        </RaLink>
    )
}

function SimpleCard({ it, line, ratio = "ra-ar-1", cut = true }: { it: Item; line: Line; ratio?: string; cut?: boolean }) {
    const rows: [string, any][] = [["Fibre", it.fibre], ["Weight", it.gsm ? `${it.gsm} gsm · ${it.oz} oz/yd²` : null], ["Texture", it.texture], ["Back", it.back],
        ["Profile", it.profile], ["Sizes", it.sizes], ["Formats", line.formats], ["Sheets", line.sheets ? `${line.sheets} per pad` : null]]
    return (
        <article className="ra-card" id={it.id} aria-labelledby={`${it.id}-h`}>
            <figure className={`ra-media ${ratio} ${fit(it.main)}`} style={{ background: "var(--bg)" }}>
                <Pic img={it.main} boxAr={ratio === "ra-ar-45" ? 0.8 : 1} sizes="(max-width: 809.98px) calc(100vw - 56px), (max-width: 1100px) calc(50vw - 40px), 360px" />
            </figure>
            <div className="ra-card__body">
                <p className="ra-muted">{it.group}</p>
                <h3 id={`${it.id}-h`}>{it.name}</h3>
                {it.text && <p>{it.text}</p>}
                {rows.some(([, v]) => v) && <Spec rows={rows} one />}
                <p className="ra-card__acts"><RaLink className="ra-link" href={sampleHref(line, it)}>Ask about {it.name}{"\u00a0"}→</RaLink>{line.kind !== "catalogue" && <AddSample item={{ product: it.name, from: line.path }} />}</p>
            </div>
        </article>
    )
}

function ProfileCard({ it, line }: { it: Item; line: Line }) {
    return (
        <article className="ra-card" id={it.id} aria-labelledby={`${it.id}-h`}>
            <div className="ra-media ra-ar-1 ra-draw ra-draw-on"><ProfileDrawing name={it.name} /></div>
            <div className="ra-card__body">
                <h3 id={`${it.id}-h`} className="ra-num">{it.name}</h3>
                <Spec rows={[["Grade", it.grade], ["Recommended up to", it.max]]} one />
                <p><RaLink className="ra-link" href={sampleHref(line, it)}>Ask about the {it.name} profile{"\u00a0"}→</RaLink></p>
            </div>
        </article>
    )
}

function Compare({ line, items }: { line: Line; items: Item[] }) {
    let head: string[] = [], rows: (string | number | null)[][] = []
    if (line.kind === "canvas") {
        head = ["Canvas", "Weight", "Fibre", "Texture", "Back", "Standard profile"]
        rows = items.map((x) => [x.name, `${x.gsm} gsm`, x.fibre, x.texture, x.back || "—", x.std])
    } else if (line.kind === "rolls") {
        head = ["Roll", "Weight", "Fibre", "Texture", "Widths (cm)", "Length"]
        rows = items.map((x) => [x.code, `${x.gsm} gsm`, x.fibre, x.texture, x.widths.join(", "), line.length])
    } else if (line.kind === "profiles") {
        head = ["Profile", "Grade", "Recommended up to"]
        rows = items.map((x) => [x.name, x.grade, x.max])
    } else if (line.kind === "pads") {
        head = ["Pad", "Weight", "Fibre", "Texture", "Formats", "Sheets"]
        rows = items.map((x) => [x.name, `${x.gsm} gsm`, x.fibre, x.texture, line.formats, line.sheets])
    } else return null
    return (
        <section className="ra-sec ra-sec--alt" id="compare" aria-labelledby="compare-h">
            <div className="ra-wrap ra-stack ra-stack--l">
                <div className="ra-head">
                    <h2 id="compare-h" className="ra-d">Compare all {line.name.toLowerCase()}</h2>
                </div>
                <div className="ra-tablewrap" tabIndex={0} role="region" aria-labelledby="compare-h">
                    <table className="ra-table">
                        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                        <tbody>
                            {rows.map((r, i) => (
                                <tr key={i}>{r.map((v, j) => (j === 0 ? <th key={j} scope="row">{items[i]?.url ? <RaLink className="ra-link" href={items[i].url}>{v}</RaLink> : v}</th> : <td key={j} data-label={head[j]}>{v}</td>))}</tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    )
}


function Hub() {
    const lines = RA_DATA.order.map((k: string) => RA_DATA.lines[k])
    const s = RA_DATA.sample
    const crumbs = [["Home", "/"], ["Products", PRODUCTS_HUB]]
    const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) }
    const root = React.useRef<HTMLDivElement>(null)
    useReveal(root)
    return (
        <div className="ra" ref={root}>
            <RaStyle />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
            <section className="ra-sec ra-sec--first" aria-labelledby="hub-h1">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <nav className="ra-crumbs" aria-label="Breadcrumb">
                        <ol><li><RaLink href={"/"}>Home</RaLink></li><li><span aria-current="page">Products</span></li></ol>
                    </nav>
                    <div className="ra-head">
                        <div className="ra-stack">
                            <h1 id="hub-h1" className="ra-d">{RA_DATA.hub.h1}</h1>
                            <p className="ra-lead">{RA_DATA.hub.intro}</p>
                        </div>
                        <Button href="/contact?reason=samples">Request samples</Button>
                    </div>
                    <h2 className="ra-sr">Product lines</h2>
                    <ul className="ra-hub">
                        {lines.map((l: Line) => (
                            <li key={l.slug} className="ra-rv">
                                <RaLink className="ra-hub__card" href={l.path}>
                                    <figure className={`ra-media ra-ar-43 ra-scan ${fit(l.studio || l.hero)}`}><Pic img={l.studio || l.hero} boxAr={4 / 3} sizes="(max-width: 809.98px) calc(100vw - 56px), (max-width: 1100px) 40vw, 260px" /></figure>
                                    <div className="ra-stack ra-stack--m ra-hub__body">
                                        <h3>{l.name}</h3>
                                        <p className="ra-muted">{l.intro}</p>
                                        <dl className="ra-facts ra-facts--2">{l.facts.slice(0, 2).map(([k, v]: string[]) => <div key={k}><dt>{k}</dt><dd><Nw t={v} /></dd></div>)}</dl>
                                        <span className="ra-link">View the range{"\u00a0"}→</span>
                                    </div>
                                </RaLink>
                            </li>
                        ))}
                    </ul>
                    {lines.some((l: any) => l.studio) && <p className="ra-m ra-m--mute">Line images: AI studio renders made from our own product photos.</p>}
                </div>
            </section>
            <section className="ra-sec ra-sec--alt" aria-labelledby="sample-h">
                <div className="ra-wrap">
                    <div className="ra-sample" style={{ background: "var(--bg)" }}>
                        <div className="ra-stack">
                            <h2 id="sample-h" className="ra-d">{s.title}</h2>
                            <p className="ra-lead">{s.text}</p>
                            <div className="ra-actions"><Button href="/contact?reason=samples">Request samples</Button></div>
                        </div>
                        <ol className="ra-steps">{s.steps.map((t: string) => <li key={t}>{t}</li>)}</ol>
                    </div>
                </div>
            </section>
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaLinePage(props: { line: string }) {
    if (props.line === "all") return <Hub />
    const line: Line = RA_DATA.lines[props.line] || RA_DATA.lines["stretched-canvas"]
    const items: Item[] = line.items
    const [group, setGroup] = React.useState("All")
    const shown = items.filter((x) => group === "All" || x.group === group)
    // schimbarea filtrului: cardurile se rearanjează lin (View Transitions, nativ); fără suport sau la „reduced motion”, instant
    const pick = (g: string) => {
        const d: any = typeof document !== "undefined" ? document : null
        const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        if (!d?.startViewTransition || still) { setGroup(g); return }
        d.startViewTransition(() => flushSync(() => setGroup(g)))
    }
    const others = RA_DATA.order.filter((k: string) => k !== line.slug).map((k: string) => RA_DATA.lines[k])
    const s = RA_DATA.sample
    const crumbs = [["Home", "/"], ["Products", PRODUCTS_HUB], [line.name, line.path]]
    const ld = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: crumbs.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })),
    }
    const hasCompare = ["canvas", "rolls", "pads"].includes(line.kind)
    const cta = line.kind === "catalogue" ? "Ask for a quote" : "Request samples"
    // pe telefon: bara „Request samples” lipită jos apare după ce butoanele din antet ies din ecran (ca pe pagina de produs)
    const ctaRef = React.useRef<HTMLDivElement>(null)
    const [showBar, setShowBar] = React.useState(false)
    React.useEffect(() => {
        const el = ctaRef.current
        if (!el || typeof IntersectionObserver === "undefined") return
        const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0))
        io.observe(el)
        return () => io.disconnect()
    }, [])
    const listTitle = { canvas: "Ten canvases", rolls: "Ten rolls", profiles: "The six profiles", pads: "The pads", shapes: "Round and oval", catalogue: "Frames and easels" }[line.kind as string]
    const root = React.useRef<HTMLDivElement>(null)
    useReveal(root)
    // antetul: imaginea de studio (Higgsfield din pozele reale) sau randarea Blender (barele), cu proveniența scrisă sub ea
    const hero: any = (line as any).hero_studio || line.hero
    const heroNote = (line as any).hero_studio ? ((line as any).hero_studio.render ? "3D render from our real profile dimensions" : "AI studio render made from our own product photos") : ""

    return (
        <div className="ra" ref={root}>
            <RaStyle />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

            {/* 1. Antet de linie: breadcrumb, H1, intro, fapte-cheie, acțiuni, poză */}
            <section className="ra-sec ra-sec--first" aria-labelledby="line-h1">
                <div className="ra-wrap">
                    <nav className="ra-crumbs" aria-label="Breadcrumb">
                        <ol>{crumbs.map(([n, u], i) => <li key={u}>{i < crumbs.length - 1 ? <RaLink href={u}>{n}</RaLink> : <span aria-current="page">{n}</span>}</li>)}</ol>
                    </nav>
                    <div className="ra-hero">
                        <div className="ra-stack ra-stack--l">
                            <div className="ra-stack ra-enter">
                                <h1 id="line-h1" className="ra-d">{line.h1}</h1>
                                <p className="ra-lead">{line.intro}</p>
                            </div>
                            <dl className="ra-facts">{line.facts.map(([k, v]: string[]) => <div key={k}><dt>{k}</dt><dd><Nw t={v} /></dd></div>)}</dl>
                            <div className="ra-actions" ref={ctaRef}>
                                <Button href={sampleHref(line)}>{cta}</Button>
                                {hasCompare && <Button href="#compare" variant="ghost">Compare all</Button>}
                            </div>
                        </div>
                        <div className="ra-stack ra-stack--s">
                            <figure className={`ra-media ra-ar-1 ${fit(hero)} ra-hero__media`}>
                                <Pic img={hero} w={1080} sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) 40vw, 520px" eager />
                            </figure>
                            {heroNote && <p className="ra-m ra-m--mute">{heroNote}</p>}
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Bara de filtre (C3: chips pentru subtipuri) */}
            {line.groups.length > 0 && (
                <div className="ra-bar">
                    <div className="ra-wrap ra-bar__in">
                        <div className="ra-chips" role="group" aria-label={`Filter ${line.name.toLowerCase()}`}>
                            {["All", ...line.groups].map((g: string) => (
                                <button key={g} type="button" className="ra-chip" aria-pressed={group === g} onClick={() => pick(g)}>{g}<span className="ra-chip__n">{g === "All" ? items.length : items.filter((x) => x.group === g).length}</span></button>
                            ))}
                        </div>
                        <p className="ra-muted ra-bar__count" aria-live="polite">{shown.length} of {items.length} shown</p>
                    </div>
                </div>
            )}

            {/* 3. Lista */}
            <section className="ra-sec" aria-labelledby="list-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <h2 id="list-h" className="ra-d">{listTitle}</h2>
                    {(line.kind === "canvas" || line.kind === "rolls") && <ul className="ra-cards">{items.map((it) => <li key={it.id} className="ra-rv" hidden={!shown.includes(it)} style={{ viewTransitionName: `rc-${it.id}` } as React.CSSProperties}><ProductCard it={it} line={line} /></li>)}</ul>}
                    {line.kind === "profiles" && <div className="ra-cards">{items.map((it) => <ProfileCard key={it.id} it={it} line={line} />)}</div>}
                    {line.kind === "pads" && <div className="ra-cards">{items.map((it) => <div key={it.id} hidden={!shown.includes(it)} style={{ viewTransitionName: `rc-${it.id}` } as React.CSSProperties}><SimpleCard it={it} line={line} /></div>)}</div>}
                    {line.kind === "shapes" && <div className="ra-cards">{items.map((it) => <SimpleCard key={it.id} it={it} line={line} />)}</div>}
                    {line.kind === "catalogue" && <div className="ra-cards">{items.map((it) => <div key={it.id} hidden={!shown.includes(it)} style={{ viewTransitionName: `rc-${it.id}` } as React.CSSProperties}><SimpleCard it={it} line={line} ratio="ra-ar-45" /></div>)}</div>}
                    {line.kind === "profiles" && line.gallery && (
                        <figure className="ra-media ra-ar-wide ra-media--photo">
                            <Pic img={line.gallery[1]} boxAr={21 / 9} w={1280} sizes="(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), (max-width: 1296px) calc(100vw - 96px), 1200px" />
                        </figure>
                    )}
                </div>
            </section>

            {/* 4. Comparație (PP1) */}
            {hasCompare && <Compare line={line} items={items} />}

            {/* 5. Mostre (PP2) */}
            <section className="ra-sec" aria-labelledby="sample-h">
                <div className="ra-wrap">
                    <div className="ra-sample">
                        <div className="ra-stack">
                            <h2 id="sample-h" className="ra-d">{line.kind === "catalogue" ? "Ask for a quote" : s.title}</h2>
                            <p className="ra-lead">{line.kind === "catalogue" ? "Tell us which frames or easels you need and the quantities you plan. We will get back to you." : s.text}</p>
                            <div className="ra-actions"><Button href={sampleHref(line)}>{cta}</Button></div>
                        </div>
                        <ol className="ra-steps">{(line.kind === "catalogue" ? ["Choose the frames or easels", s.steps[1], s.steps[2]] : s.steps).map((t: string) => <li key={t}>{t}</li>)}</ol>
                    </div>
                </div>
            </section>

            {/* 6. Celelalte linii */}
            <section className="ra-sec ra-sec--alt" aria-labelledby="other-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-head">
                        <h2 id="other-h" className="ra-d">Other product lines</h2>
                        <RaLink className="ra-link" href={PRODUCTS_HUB}>All products{"\u00a0"}→</RaLink>
                    </div>
                    <ul className="ra-lines">
                        {others.map((o: Line) => (
                            <li key={o.slug} className="ra-rv">
                                <RaLink href={o.path}>
                                    <figure className={`ra-media ra-ar-1 ra-scan ${fit(o.studio || o.hero)}`}><Pic img={o.studio || o.hero} alt="" sizes="(max-width: 809.98px) calc(50vw - 24px), (max-width: 1100px) calc(33vw - 30px), 230px" /></figure>
                                    <span>{o.name}{"\u00a0"}→</span>
                                </RaLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            <div className="ra-mbar" data-show={showBar} aria-hidden={!showBar}>
                <Button href={sampleHref(line)}>{cta}</Button>
            </div>
        </div>
    )
}

addPropertyControls(RaLinePage, {
    line: {
        type: ControlType.Enum, title: "Line",
        options: ["all", "stretched-canvas", "stretcher-bars", "canvas-fabric", "canvas-pads", "ovals", "frames-easels"],
        optionTitles: ["All products (hub)", "Stretched canvas", "Stretcher bars", "Canvas fabric", "Canvas pads", "Round and oval", "Frames and easels"],
        defaultValue: "stretched-canvas",
    },
})
