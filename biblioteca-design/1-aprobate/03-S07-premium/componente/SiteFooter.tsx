import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import { RaLink, fillHref } from "./RaSystem.tsx"

// F2 — Subsolul ales de Rafael: 4 coloane de linkuri (Products · Tools & documents · Company · Contact) + linia legală mereu vizibilă.
// Fiecare coloană e o listă separată (Framer nu transmite listele imbricate în liste).
// Pe telefon coloanele de linkuri devin acordeoane native (<details>), contactul și linia legală rămân deschise (cercetarea M2 §7.3).
// Date legale: doar ✅ din seo/fapte-firma.md (F-01…F-03). E-mailul (F-07) e confirmat de Rafael pe 26.10.2026: admin@rafaeloart.com. Adresa exactă (F-05) și telefonul (F-08) rămân ⏳: nu apar până le confirmă;
// până atunci coloana Contact trimite la formular. Orașul Bacău e comun ambelor adrese candidate și codului J04.
// S07 · Bibliotecă de materiale (Rafael, 28 oct 2026): fond #F5F5F3, linie fină deasupra, titlurile coloanelor în Instrument Sans,
// linia legală mică și discretă, linkurile subliniate la hover.

interface LinkItem { label: string; href: string }
interface Column { title: string; links: LinkItem[] }
interface SiteFooterProps {
    col1Title: string
    col1: LinkItem[]
    col2Title: string
    col2: LinkItem[]
    col3Title: string
    col3: LinkItem[]
    contactTitle: string
    contactLines: string[]
    contactLinks: LinkItem[]
    legal: string
}

const C = { bg: "#F5F5F3", text: "#161616", muted: "#66665F", line: "#E1E1DC", rule: "#E1E1DC" }
const FONT = "'Instrument Sans', 'Instrument Sans Fallback', system-ui, -apple-system, 'Segoe UI', sans-serif"
const MONO = "'JetBrains Mono', 'JetBrains Mono Fallback', ui-monospace, Menlo, Consolas, monospace"
const FONTS = '@import url("https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&family=JetBrains+Mono:wght@400;500&display=swap");@font-face{font-family:"Instrument Sans Fallback";src:local("Arial"),local("ArialMT"),local("Helvetica");size-adjust:99.87%;ascent-override:97.12%;descent-override:25.03%;line-gap-override:0%}'
const DEF_COLS: Column[] = [
    { title: "Products", links: [
        { label: "Stretched canvas", href: "/stretched-canvas" }, { label: "Stretcher bars", href: "/stretcher-bars" },
        { label: "Canvas fabric", href: "/canvas-fabric" }, { label: "Canvas pads", href: "/canvas-pads" },
        { label: "Round and oval canvas", href: "/ovals" }, { label: "Frames and easels", href: "/frames-easels" } ] },
    { title: "Tools & documents", links: [
        { label: "All products", href: "/blog/stretched-canvas/our-products" }, { label: "Stretcher bar profiles", href: "/stretcher-bars" },
        { label: "Request samples", href: "/contact" } ] },
    { title: "Company", links: [ { label: "About and factory", href: "/about" }, { label: "Contact", href: "/contact" } ] },
]

// E-mailul (F-07 ✅ 26.10.2026). Adresa exactă (F-05) și telefonul (F-08) rămân ⏳, deci coloana trimite la formular.
const DEF_CONTACT: LinkItem[] = [
    { label: "admin@rafaeloart.com", href: "mailto:admin@rafaeloart.com" },
    { label: "Write to us", href: "/contact" },
    { label: "Request samples", href: "/contact" },
]

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function SiteFooter(props: SiteFooterProps) {
    const {
        col1Title = DEF_COLS[0].title, col2Title = DEF_COLS[1].title, col3Title = DEF_COLS[2].title, contactTitle = "Contact",
        contactLines = ["Bacău, Romania"],
        legal = "RAFAELO ART SRL · VAT RO27763411 · Trade Register J04/973/2010 · Bacău, Romania",
    } = props
    // href-urile din liste se completează din cod (Framer nu le trimite — vezi fillHref în RaSystem)
    const byLabel = (l: LinkItem) => l.label
    const contactLinks = fillHref(props.contactLinks, DEF_CONTACT, byLabel)
    const columns: Column[] = DEF_COLS.map((d, i) => ({
        title: [col1Title, col2Title, col3Title][i],
        links: fillHref([props.col1, props.col2, props.col3][i], d.links, byLabel),
    }))
    const id = React.useId().replace(/:/g, "")
    const css = `${FONTS}
.f${id}{position:relative;width:100%;container-type:inline-size;background:${C.bg};color:${C.text};font-family:${FONT};border-top:1px solid ${C.rule};box-sizing:border-box}
.f${id} *{box-sizing:border-box}
.f${id} :focus-visible{outline:2px solid ${C.text};outline-offset:3px;border-radius:6px}
.f${id} .in{max-width:1360px;margin:0 auto;padding:56px 32px 32px;display:grid;gap:40px}
.f${id} .cols{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px}
.f${id} details{border:0}
.f${id} summary{list-style:none;font-size:14px;font-weight:600;color:${C.text};line-height:1.5;cursor:default;pointer-events:none;margin-bottom:14px}
.f${id} summary::-webkit-details-marker{display:none}
.f${id} ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.f${id} a{color:${C.text};text-decoration:none;font-size:17px;line-height:1.5;display:inline-block;padding:2px 0}
.f${id} a:hover{text-decoration:underline;text-underline-offset:3px}
.f${id} .ct ul{margin-top:4px}
.f${id} .ct p{margin:0 0 8px;font-size:17px;line-height:1.5;color:${C.muted}}
.f${id} .ct h2{font-size:14px;font-weight:600;color:${C.text};line-height:1.5;margin:0 0 14px}
.f${id} .legal{border-top:1px solid ${C.rule};padding-top:18px;font-size:13px;line-height:1.6;color:${C.muted}}
@container (max-width:1100px){.f${id} .in{padding:48px 24px 28px}.f${id} .cols{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (max-width:809.98px){.f${id} .in{padding:40px 16px 24px;gap:24px}.f${id} .cols{grid-template-columns:1fr;gap:0}
 .f${id} details{border-bottom:1px solid ${C.line}}.f${id} summary{pointer-events:auto;cursor:pointer;margin:0;min-height:52px;display:flex;align-items:center;justify-content:space-between}
 .f${id} summary:after{content:"+";font-weight:400}.f${id} details[open] summary:after{content:"–"}.f${id} details ul{padding-bottom:16px}.f${id} .ct{padding-top:20px}}
`
    const [mobile, setMobile] = React.useState(false)
    const ref = React.useRef<HTMLElement>(null)
    React.useEffect(() => {
        const el = ref.current
        if (!el || typeof ResizeObserver === "undefined") return
        // offsetWidth = lățimea de layout (nu cea scalată de zoom-ul din editor); 0 = încă neașezat, se ignoră (coloanele rămân deschise)
        const ro = new ResizeObserver(() => { const w = el.offsetWidth; if (w > 0) setMobile(w < 810) })
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    return (
        <footer className={`f${id}`} ref={ref}>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="in">
                <div className="cols">
                    {columns.map((c, i) => (
                        <details key={i} open={!mobile}>
                            <summary>{c.title}</summary>
                            <ul>{c.links.map((l, j) => <li key={j}><RaLink href={l.href}>{l.label}</RaLink></li>)}</ul>
                        </details>
                    ))}
                    <div className="ct">
                        <h2>{contactTitle}</h2>
                        {contactLines.map((l, i) => <p key={i}>{l}</p>)}
                        <ul>{contactLinks.map((l, j) => <li key={j}><RaLink href={l.href}>{l.label}</RaLink></li>)}</ul>
                    </div>
                </div>
                <div className="legal">{legal}</div>
            </div>
        </footer>
    )
}

addPropertyControls(SiteFooter, {
    col1Title: { type: ControlType.String, title: "Column 1 title", defaultValue: DEF_COLS[0].title },
    col1: { type: ControlType.Array, title: "Column 1 links", control: { type: ControlType.Object, controls: { label: { type: ControlType.String, title: "Label" }, href: { type: ControlType.String, title: "Link (cale)" } } }, defaultValue: DEF_COLS[0].links },
    col2Title: { type: ControlType.String, title: "Column 2 title", defaultValue: DEF_COLS[1].title },
    col2: { type: ControlType.Array, title: "Column 2 links", control: { type: ControlType.Object, controls: { label: { type: ControlType.String, title: "Label" }, href: { type: ControlType.String, title: "Link (cale)" } } }, defaultValue: DEF_COLS[1].links },
    col3Title: { type: ControlType.String, title: "Column 3 title", defaultValue: DEF_COLS[2].title },
    col3: { type: ControlType.Array, title: "Column 3 links", control: { type: ControlType.Object, controls: { label: { type: ControlType.String, title: "Label" }, href: { type: ControlType.String, title: "Link (cale)" } } }, defaultValue: DEF_COLS[2].links },
    contactTitle: { type: ControlType.String, title: "Contact title", defaultValue: "Contact" },
    contactLines: { type: ControlType.Array, title: "Contact lines", control: { type: ControlType.String }, defaultValue: ["Bacău, Romania"] },
    contactLinks: {
        type: ControlType.Array, title: "Contact links",
        control: { type: ControlType.Object, controls: { label: { type: ControlType.String, title: "Label" }, href: { type: ControlType.String, title: "Link (cale)" } } },
        defaultValue: DEF_CONTACT,
    },
    legal: { type: ControlType.String, title: "Legal line", defaultValue: "RAFAELO ART SRL · VAT RO27763411 · Trade Register J04/973/2010 · Bacău, Romania" },
})
