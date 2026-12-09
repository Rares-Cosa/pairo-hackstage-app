import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import { RaLink, Pic, useSamples, fillHref } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"

// M2 — Meniul principal ales de Rafael: bară albă opacă + „Products” care deschide un panou cu cele 6 linii (poză + o linie de specificații),
// buton „Request samples” permanent; pe telefon sertar „Menu” cu liniile pe primul nivel (METODOLOGIE §3, cercetarea M2 §7.1).
// Accesibilitate: butoane cu aria-expanded, Esc închide, focus vizibil, ținte ≥ 44px. Linkurile sunt <a href> în HTML (SEO).
// S07 · Bibliotecă de materiale, mai elegant (Rafael, 28 oct 2026): bară albă cu linie fină, meniul în Instrument Sans, butonul de mostre
// ca un contur negru cu numărul într-o bulină, plăcile de produse pe alb. Literele vin de pe Google Fonts (același @import ca RaSystem).
// Logo: se afișează exact zona desenului (809×472 px din PNG-ul pătrat de 1080), întreg, fără tăiere; înălțimea e --lh.
// Responsive prin @container (lățimea componentei), ca să arate corect și pe breakpoint-urile din editor.
// Liniile de specificații nu au cifre până nu sunt ✅ în seo/fapte-firma.md (P-01…P-07 ⏳).

interface Tile { title: string; spec: string; href: string; image: string }
interface LinkItem { label: string; href: string }
interface SiteHeaderProps {
    logo: string
    homeHref: string
    productsLabel: string
    allProductsHref: string
    tiles: Tile[]
    links: LinkItem[]
    ctaLabel: string
    ctaHref: string
    /** Doar pentru verificare (pagina temporară de QA): deschide panoul sau sertarul la randare. Nu e în panoul Framer. */
    initialState?: "panel" | "drawer"
}

const C = { bg: "#FFFFFF", text: "#161616", muted: "#66665F", line: "#E1E1DC", rule: "#E1E1DC", surface: "#F5F5F3", accent: "#EB6A1C", accentText: "#B4470C", onAccent: "#161616" }
const FONT = "'Instrument Sans', 'Instrument Sans Fallback', system-ui, -apple-system, 'Segoe UI', sans-serif"
const MONO = "'JetBrains Mono', 'JetBrains Mono Fallback', ui-monospace, Menlo, Consolas, monospace"
const FONTS = '@import url("https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&family=JetBrains+Mono:wght@400;500&display=swap");@font-face{font-family:"Instrument Sans Fallback";src:local("Arial"),local("ArialMT"),local("Helvetica");size-adjust:99.87%;ascent-override:97.12%;descent-override:25.03%;line-gap-override:0%}'

const DEF_TILES: Tile[] = [
    { title: "Stretched canvas", spec: "Cotton and linen, stretched on our own bars", href: "/stretched-canvas", image: "https://framerusercontent.com/images/EDT1kUnFO8zWXtoXwUuI1JSUo.png" },
    { title: "Stretcher bars", spec: "Wooden profiles for canvas and prints", href: "/stretcher-bars", image: "https://framerusercontent.com/images/VeFXqBVo8l5Sto55lj2uP77BaE.png" },
    { title: "Canvas fabric", spec: "Cotton, blended and linen on rolls", href: "/canvas-fabric", image: "https://framerusercontent.com/images/mJ8MD9q1IY5jItwn2odTd3juj2Q.jpeg" },
    { title: "Canvas pads", spec: "Canvas sheets bound in pads", href: "/canvas-pads", image: "https://framerusercontent.com/images/6aEZT82Z9V7ns5vA0B3hkyvmCao.png" },
    { title: "Round and oval canvas", spec: "Circles and ovals, ready to paint", href: "/ovals", image: "https://framerusercontent.com/images/zcf6tuHR3Wi3aaXjcJ2Sxcttguc.png" },
    { title: "Frames and easels", spec: "Wooden frames and artist easels", href: "/frames-easels", image: "https://framerusercontent.com/images/uJ3sHsXpn4yXNsevkfsr94syGVo.png" },
]
const DEF_LINKS: LinkItem[] = [
    { label: "Factory", href: "/about" },
    { label: "Contact", href: "/contact" },
]

// Miniatura unei linii: aceeași poză și încadrare ca pe site (Pic: fotografiile umplu, decupajele întregi după zona produsului)
function Thumb({ t, ar }: { t: Tile; ar: number }) {
    const line: any = Object.values(RA_DATA.lines).find((l: any) => l.path === t.href)
    return (
        <span className="timg" aria-hidden="true">
            {line ? <Pic img={line.studio || line.hero} boxAr={ar} pad={0.06} alt="" sizes="220px" /> : <img src={`${t.image}?scale-down-to=512`} alt="" loading="lazy" decoding="async" />}
        </span>
    )
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function SiteHeader(props: SiteHeaderProps) {
    const {
        logo = "https://framerusercontent.com/images/Zi6fSaCFzdYPBzN4BmL5SlJZcaw.png",
        homeHref = "/", productsLabel = "Products", allProductsHref = "/blog/stretched-canvas/our-products",
        ctaLabel = "Request samples", ctaHref = "/contact",
    } = props
    // href-urile din liste se completează din cod (Framer nu le trimite — vezi fillHref în RaSystem)
    const tiles = fillHref(props.tiles, DEF_TILES, (t) => t.title)
    const links = fillHref(props.links, DEF_LINKS, (l) => l.label)
    const n = useSamples().length
    const [panel, setPanel] = React.useState(props.initialState === "panel")
    const [drawer, setDrawer] = React.useState(props.initialState === "drawer")
    const timer = React.useRef<number | undefined>(undefined)
    const id = React.useId().replace(/:/g, "")
    const panelId = `pp${id}`, drawerId = `dr${id}`
    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setPanel(false); setDrawer(false) } }
        if (typeof window !== "undefined") window.addEventListener("keydown", onKey)
        return () => { if (typeof window !== "undefined") window.removeEventListener("keydown", onKey) }
    }, [])
    // Hover + click fără conflict: hover-ul deschide panoul (după 160 ms), iar un click imediat după hover NU îl mai închide
    // (înainte, panoul se deschidea singur și click-ul îl închidea la loc — meniul părea că „nu răspunde”).
    const byHover = React.useRef(false) // panoul a fost deschis de hover și încă n-a primit click
    const openSoon = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { setPanel((v) => { if (!v) byHover.current = true; return true }) }, 160) }
    const closeSoon = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { byHover.current = false; setPanel(false) }, 300) }
    const clickProducts = () => {
        window.clearTimeout(timer.current)
        if (byHover.current) { byHover.current = false; setPanel(true); return } // primul click după hover confirmă deschiderea
        setPanel((v) => !v)
    }
    const css = `${FONTS}
.h${id}{position:relative;width:100%;container-type:inline-size;font-family:${FONT};color:${C.text};background:${C.bg};border-bottom:1px solid ${C.rule};box-sizing:border-box}
.h${id} *{box-sizing:border-box}
.h${id} [hidden]{display:none!important}
.h${id} a,.h${id} button{color:inherit;font:inherit}
.h${id} :focus-visible{outline:2px solid ${C.text};outline-offset:3px;border-radius:8px}
.h${id} .bar{max-width:1360px;margin:0 auto;height:68px;padding:0 32px;display:flex;align-items:center;gap:28px}
.h${id} .logo{--lh:48px;position:relative;display:block;height:var(--lh);width:calc(var(--lh) * 809 / 472);flex-shrink:0;overflow:hidden}
.h${id} .logo img{position:absolute;max-width:none;width:calc(var(--lh) * 1080 / 472);height:calc(var(--lh) * 1080 / 472);left:calc(var(--lh) * -135 / 472);top:calc(var(--lh) * -304 / 472);display:block}
.h${id} nav{display:flex;align-items:center;gap:4px;flex:1}
.h${id} .nl{display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 12px;border-radius:8px;text-decoration:none;font-size:16px;font-weight:500;line-height:1.5;background:none;border:0;cursor:pointer}
.h${id} .nl:hover,.h${id} .nl[aria-expanded="true"]{background:${C.surface}}
.h${id} .chev{transition:transform .2s ease;font-size:13px}
.h${id} .nl[aria-expanded="true"] .chev{transform:rotate(180deg)}
.h${id} .cta{margin-left:auto;display:inline-flex;align-items:center;gap:10px;height:42px;padding:0 6px 0 18px;border-radius:999px;border:1px solid ${C.text};background:transparent;color:${C.text};text-decoration:none;font-size:15px;font-weight:600;white-space:nowrap;transition:background-color .2s ease,color .2s ease}
.h${id} .cta i{display:inline-grid;place-items:center;min-width:30px;height:30px;padding:0 8px;border-radius:999px;background:${C.text};color:#FFFFFF;font-style:normal;font-size:13px;font-weight:600}
.h${id} .cta:hover{background:${C.text};color:#FFFFFF}
.h${id} .cta:hover i{background:#FFFFFF;color:${C.text}}
.h${id} .panel{position:absolute;left:0;right:0;top:100%;background:${C.bg};border-bottom:1px solid ${C.rule}}
.h${id} .pin{max-width:1360px;margin:0 auto;padding:20px 32px 24px;display:grid;gap:16px}
.h${id} .tiles{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.h${id} .tile{display:grid;gap:8px;align-content:start;text-decoration:none;border-radius:10px;padding:8px 8px 12px;transition:background-color .2s ease}
.h${id} .tile:hover{background:${C.surface}}
.h${id} .timg{position:relative;display:block;width:100%;aspect-ratio:4/3;border-radius:8px;overflow:hidden;background:${C.surface}}
.h${id} .timg img{mix-blend-mode:multiply}
.h${id} .timg img{display:block;width:100%;height:100%;object-fit:cover}
.h${id} .timg img.ra-pic-trim{position:absolute;height:auto;max-width:none;object-fit:fill}
.h${id} .tt{font-size:17px;font-weight:500;line-height:1.35}
.h${id} .ts{font-size:14px;line-height:1.45;color:${C.muted}}
.h${id} .all{justify-self:start;font-size:15px;font-weight:600;color:${C.accentText};text-decoration:none;padding:8px 0}
.h${id} .tnote{margin:0;font-family:${MONO};font-size:11px;letter-spacing:.01em;color:${C.muted}}
.h${id} .mob{display:none}
.h${id} .drawer{display:none;position:absolute;left:0;right:0;top:100%;height:calc(100dvh - 64px);overflow:auto;background:${C.bg};border-top:1px solid ${C.rule};padding:16px 16px 40px;align-content:start;gap:4px}
.h${id} .dl{display:flex;align-items:center;gap:14px;min-height:56px;padding:6px 8px;border-radius:12px;text-decoration:none;font-size:17px;font-weight:500;border-bottom:1px solid ${C.line}}
.h${id} .dl .timg{width:56px;flex:none;aspect-ratio:1/1;border-radius:10px;background:${C.surface}}
.h${id} .dh{font-size:13px;font-weight:600;color:${C.muted};padding:16px 8px 6px}
@container (max-width:1100px){.h${id} .bar{padding:0 24px;gap:16px}.h${id} .pin{padding:20px 24px}.h${id} .tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container (max-width:809.98px){.h${id} .drawer:not([hidden]){display:grid}.h${id} .bar{height:64px;padding:0 16px}.h${id} nav,.h${id} .bar>.cta,.h${id} .panel{display:none}.h${id} .mob{display:flex;margin-left:auto;gap:8px;align-items:center}.h${id} .mob .cta{height:44px;padding:0 14px;margin:0}.h${id} .logo{--lh:42px}}
@media (prefers-reduced-motion: reduce){.h${id} *{transition:none!important}}
`
    return (
        <header className={`h${id}`} onMouseLeave={closeSoon}>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="bar">
                <RaLink className="logo" href={homeHref} aria-label="Rafaelo Art, home"><img src={`${logo}?scale-down-to=512`} width={256} height={256} alt="Rafaelo Artist logo" /></RaLink>
                <nav aria-label="Main">
                    <button className="nl" type="button" aria-expanded={panel} aria-controls={panelId}
                        onClick={clickProducts} onMouseEnter={openSoon}>
                        {productsLabel} <span className="chev" aria-hidden="true">▾</span>
                    </button>
                    {links.map((l, i) => <RaLink key={i} className="nl" href={l.href} onMouseEnter={closeSoon}>{l.label}</RaLink>)}
                </nav>
                <RaLink className="cta" href={ctaHref} aria-label={n ? `${ctaLabel}, ${n} in your list` : undefined}>{ctaLabel}<i aria-hidden="true">{n}</i></RaLink>
                <div className="mob">
                    <RaLink className="cta" href={ctaHref} aria-label={n ? `Samples, ${n} in your list` : undefined}>Samples{n ? ` · ${n}` : ""}</RaLink>
                    <button className="nl" type="button" aria-expanded={drawer} aria-controls={drawerId} onClick={() => setDrawer((v) => !v)}>
                        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ marginRight: 2 }}>
                            {drawer ? <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                : <path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
                        </svg>
                        {drawer ? "Close" : "Menu"}
                    </button>
                </div>
            </div>
            <div id={panelId} className="panel" hidden={!panel} onMouseEnter={() => window.clearTimeout(timer.current)}>
                <div className="pin">
                    <div className="tiles">
                        {tiles.map((t, i) => (
                            <RaLink key={i} className="tile" href={t.href}>
                                <Thumb t={t} ar={4 / 3} />
                                <span className="tt">{t.title}</span>
                                <span className="ts">{t.spec}</span>
                            </RaLink>
                        ))}
                    </div>
                    <RaLink className="all" href={allProductsHref}>All products{"\u00a0"}→</RaLink>
                    <p className="tnote">Product images: AI studio renders made from our own photos</p>
                </div>
            </div>
            <div id={drawerId} className="drawer" hidden={!drawer}>
                <div className="dh">Products</div>
                {tiles.map((t, i) => (
                    <RaLink key={i} className="dl" href={t.href}><Thumb t={t} ar={1} />{t.title}</RaLink>
                ))}
                <RaLink className="dl" href={allProductsHref}>All products{"\u00a0"}→</RaLink>
                <p className="tnote" style={{ padding: "8px" }}>Product images: AI studio renders made from our own photos</p>
                <div className="dh">Company</div>
                {links.map((l, i) => <RaLink key={i} className="dl" href={l.href}>{l.label}</RaLink>)}
            </div>
        </header>
    )
}

addPropertyControls(SiteHeader, {
    logo: { type: ControlType.String, title: "Logo URL", defaultValue: "https://framerusercontent.com/images/Zi6fSaCFzdYPBzN4BmL5SlJZcaw.png" },
    homeHref: { type: ControlType.Link, title: "Home", defaultValue: "/" },
    productsLabel: { type: ControlType.String, title: "Products label", defaultValue: "Products" },
    allProductsHref: { type: ControlType.Link, title: "All products", defaultValue: "/blog/stretched-canvas/our-products" },
    tiles: {
        type: ControlType.Array, title: "Product tiles",
        control: { type: ControlType.Object, controls: {
            title: { type: ControlType.String, title: "Title" }, spec: { type: ControlType.String, title: "Spec" },
            href: { type: ControlType.String, title: "Link (cale, ex. /stretcher-bars)" }, image: { type: ControlType.String, title: "Image URL" },
        } },
        defaultValue: DEF_TILES,
    },
    links: {
        type: ControlType.Array, title: "Links",
        control: { type: ControlType.Object, controls: { label: { type: ControlType.String, title: "Label" }, href: { type: ControlType.String, title: "Link (cale)" } } },
        defaultValue: DEF_LINKS,
    },
    ctaLabel: { type: ControlType.String, title: "CTA label", defaultValue: "Request samples" },
    ctaHref: { type: ControlType.Link, title: "CTA link", defaultValue: "/contact" },
})
