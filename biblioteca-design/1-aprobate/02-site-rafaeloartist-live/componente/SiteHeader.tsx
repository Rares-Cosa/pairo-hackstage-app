import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { RaLink, Pic, useSamples, fillHref } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"

// M3 (30 oct) — Bara de sticlă plutitoare, cerută de Rafael: „bara de sus cu radius la toate capetele, alb glassy Apple style,
// cu umbre și mișcare când apăs pe o categorie; logo în stânga frumos; meniul dropdown premium cu hovere clasice”.
// - Bara: capsulă albă translucidă (backdrop-filter; fără suport → alb plin), muchie albă interioară + linie fină exterioară,
//   umbre în straturi; aliniată exact pe coloana paginii (aceeași lățime ca .ra-wrap: 1200 / -64 / -32 px).
//   Înălțimea totală a componentei rămâne 72 px (64 pe telefon) = --sticky din pagini.
// - M3.1 (31 oct, după critică): după derulare, header-ul își pune singur un „văl” de sticlă mată pe toată lățimea, în spatele
//   capsulei (nimic din pagină nu mai apare tăiat în jurul ei). Când bara de filtre a paginii (.ra-bar) e lipită dedesubt,
//   vălul se oprește exact la 72/64 px și se unește cu ea; altfel se stinge lin în 18 px.
// - Meniul: o pastilă de evidențiere alunecă între „Products / Factory / Contact” la hover și focus (clip-path animat, fără layout);
//   la apăsare pastila se strânge și revine cu arc (ținută min. 140 ms, ca să se vadă); pagina curentă are un punct portocaliu.
// - „Products” deschide panoul de sticlă (aceeași familie de raze, concentrice): plăcile urcă pe rând (~0,45 s în total);
//   la hover placa devine o carte albă ridicată, poza se mărește 1.045 și trece un luciu, titlul se subliniază, apare săgeata.
//   Toate miniaturile sunt obiecte reale pe același fond de hârtie (decupaje cu multiply); singura fotografie primește aceeași muchie.
// - Telefon: capsulă compactă (logo, Samples, Menu); sertarul e o foaie de sticlă rotunjită, cu deschidere lină.
// Accesibilitate: aria-expanded/aria-controls, Esc închide și întoarce focusul, Tab/↓ din „Products” intră în plăci,
// focus vizibil, ținte ≥ 44 px, linkurile sunt <a href> în HTML. „Reduced motion”, editorul Framer și randarea fără JS arată
// starea finală, fără mișcare. Logo: se afișează exact zona desenului (809×472 px din PNG-ul pătrat de 1080).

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
interface RaImgData { src: string; alt: string; fit?: string; trim?: number[]; ar?: number }
interface RaLineData { path: string; hero: RaImgData; items?: Array<{ main?: RaImgData }> }

const FONT = "Inter, \"Inter Placeholder\", system-ui, -apple-system, 'Segoe UI', sans-serif"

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

// Decupaje reale (fond alb) cunoscute: din RaData (hero + produse) și, pentru teancul de șasiuri care nu e în RaData,
// zona produsului calculată din fișier (1080×1080, prag 238).
const CUT_TRIM: Record<string, number[]> = { "VeFXqBVo8l5Sto55lj2uP77BaE.png": [0.0574, 0.0463, 0.9111, 0.937] }
let cutIndex: Record<string, RaImgData> | null = null
function cutOf(src: string): RaImgData | null {
    if (!src) return null
    if (!cutIndex) {
        const idx: Record<string, RaImgData> = {}
        const add = (m: RaImgData | undefined) => { if (m && typeof m.src === "string" && m.fit === "contain" && Array.isArray(m.trim)) idx[m.src] = m }
        for (const l of Object.values(RA_DATA.lines) as RaLineData[]) { add(l.hero); for (const it of l.items || []) add(it.main) }
        cutIndex = idx
    }
    const clean = src.split("?")[0]
    if (cutIndex[clean]) return cutIndex[clean]
    const key = clean.split("/").pop() || ""
    return CUT_TRIM[key] ? { src: clean, alt: "", fit: "contain", trim: CUT_TRIM[key], ar: 1 } : null
}

// Miniatura unei linii: întâi un obiect real decupat (aceeași familie pe fond de hârtie), altfel poza de pe pagina liniei
function Thumb({ t, ar, sizes, chip }: { t: Tile; ar: number; sizes: string; chip?: boolean }) {
    const lines = Object.values(RA_DATA.lines) as RaLineData[]
    const line = lines.find((l) => l.path === t.href)
    let img: RaImgData | null = null
    if (line && line.hero.fit === "contain" && line.hero.trim) img = line.hero
    else img = cutOf(t.image) || (line ? line.hero : null)
    const cut = !!img && img.fit === "contain" && !!img.trim
    return (
        <span className={cut ? "timg cut" : "timg photo"} aria-hidden="true">
            {img ? <Pic img={img} boxAr={ar} pad={0.04} w={360} alt="" sizes={sizes} /> : <img src={`${t.image}?scale-down-to=512`} alt="" loading="lazy" decoding="async" />}
            {chip ? <span className="chip"><ArrowIcon size={13} /></span> : null}
        </span>
    )
}

function ArrowIcon({ size = 14 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

// Calea paginii curente (pe site: pathname; în bancul local pagina vine din ?p=, iar adresa se termină în .html)
function currentPath(): string {
    if (typeof window === "undefined") return ""
    let p = window.location.pathname
    if (/\.html?$/.test(p)) { const q = new URLSearchParams(window.location.search).get("p"); if (q && q[0] === "/") p = q }
    return p.replace(/\/+$/, "") || "/"
}
const matches = (cur: string, href: string) => !!cur && !!href && href !== "/" && (cur === href || cur.endsWith(href) || cur.includes(href + "/"))

const glass = (a: number, sat: number, blur: number) =>
    `background:rgba(255,255,255,${a});-webkit-backdrop-filter:saturate(${sat}%) blur(${blur}px);backdrop-filter:saturate(${sat}%) blur(${blur}px)`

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
    const still = useIsStaticRenderer()
    const n = useSamples().length
    const [panel, setPanel] = React.useState(props.initialState === "panel")
    const [drawer, setDrawer] = React.useState(props.initialState === "drawer")
    const [scrolled, setScrolled] = React.useState(false)
    const [dock, setDock] = React.useState(false)
    const [cur, setCur] = React.useState("")
    const timer = React.useRef<number | undefined>(undefined)
    const rootRef = React.useRef<HTMLElement>(null)
    const navRef = React.useRef<HTMLElement>(null)
    const prodRef = React.useRef<HTMLButtonElement>(null)
    const menuRef = React.useRef<HTMLButtonElement>(null)
    const panelRef = React.useRef<HTMLDivElement>(null)
    const hovering = React.useRef<HTMLElement | null>(null)
    const id = React.useId().replace(/:/g, "")
    const panelId = `pp${id}`, drawerId = `dr${id}`
    const H = `.h${id}`

    React.useEffect(() => { setCur(currentPath()) }, [])
    // Esc închide panoul / sertarul și întoarce focusul pe butonul care le-a deschis
    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return
            const a = document.activeElement
            const root = rootRef.current
            setPanel(false); setDrawer(false)
            if (a && root && root.contains(a)) {
                if (menuRef.current && menuRef.current.offsetParent) menuRef.current.focus()
                else if (prodRef.current) prodRef.current.focus()
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])
    // După derulare: umbra crește și apare vălul de sticlă. Ascultător pasiv (capture: prinde și un container de derulare
    // care îl conține pe header), un singur rAF pe cadru, nimic între derulări; starea se schimbă doar la trecerea pragului.
    React.useEffect(() => {
        let raf = 0, inner = 0
        const check = () => {
            raf = 0
            const s = Math.max(window.scrollY, inner) > 6
            setScrolled((v) => (v === s ? v : s))
            let d = false
            const root = rootRef.current
            if (s && root) {
                const bar = document.querySelector<HTMLElement>(".ra-bar")
                if (bar) d = Math.abs(bar.getBoundingClientRect().top - root.getBoundingClientRect().bottom) < 2
            }
            setDock((v) => (v === d ? v : d))
        }
        const onScroll = (e: Event) => {
            const t = e.target
            if (t instanceof Element && rootRef.current && t.contains(rootRef.current)) inner = t.scrollTop
            if (!raf) raf = window.requestAnimationFrame(check)
        }
        check()
        document.addEventListener("scroll", onScroll, { passive: true, capture: true })
        return () => { document.removeEventListener("scroll", onScroll, true); if (raf) window.cancelAnimationFrame(raf) }
    }, [])

    // Pastila care alunecă: se mută prin variabile CSS pe <nav> (fără re-randare React); prima apariție nu alunecă de nicăieri
    const place = (el: HTMLElement | null) => {
        const nav = navRef.current
        if (!nav) return
        if (!el) { nav.setAttribute("data-hl", "off"); return }
        const pill = nav.querySelector<HTMLElement>(".hl")
        const fresh = nav.getAttribute("data-hl") !== "on"
        if (fresh && pill) pill.style.transition = "none"
        nav.style.setProperty("--l", `${el.offsetLeft}px`)
        nav.style.setProperty("--r", `${el.offsetLeft + el.offsetWidth}px`)
        if (fresh && pill) { void pill.offsetWidth; pill.style.transition = "" }
        nav.setAttribute("data-hl", "on")
    }
    const rest = () => place(hovering.current || (panel ? prodRef.current : null))
    React.useEffect(() => { rest() }, [panel])
    const enterItem = (e: React.SyntheticEvent<HTMLElement>) => { hovering.current = e.currentTarget; place(e.currentTarget) }
    const leaveNav = () => { hovering.current = null; rest() }
    const blurNav = (e: React.FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) leaveNav() }

    // Apăsarea: pastila se strânge (data-press="on"), stă strânsă cel puțin 140 ms, apoi revine cu arc (data-press="rel")
    const pressT = React.useRef<number | undefined>(undefined)
    const press = (e: React.PointerEvent<HTMLElement>) => {
        const nav = navRef.current, el = e.currentTarget
        if (!nav || e.button !== 0) return
        window.clearTimeout(pressT.current)
        nav.querySelectorAll("[data-pressed]").forEach((x) => x.removeAttribute("data-pressed"))
        hovering.current = el; place(el)
        nav.setAttribute("data-press", "on"); el.setAttribute("data-pressed", "true")
        const t0 = Date.now()
        const up = () => {
            window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up)
            pressT.current = window.setTimeout(() => {
                nav.setAttribute("data-press", "rel"); el.removeAttribute("data-pressed")
                pressT.current = window.setTimeout(() => nav.removeAttribute("data-press"), 600)
            }, Math.max(0, 140 - (Date.now() - t0)))
        }
        window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up)
    }
    React.useEffect(() => () => window.clearTimeout(pressT.current), [])

    // Hover + click fără conflict: hover-ul deschide panoul (după 160 ms), iar un click imediat după hover NU îl mai închide.
    const byHover = React.useRef(false)
    const openSoon = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { setPanel((v) => { if (!v) byHover.current = true; return true }) }, 160) }
    const closeSoon = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { byHover.current = false; setPanel(false) }, 300) }
    const keep = () => window.clearTimeout(timer.current)
    const clickProducts = () => {
        window.clearTimeout(timer.current)
        if (byHover.current) { byHover.current = false; setPanel(true); return }
        setPanel((v) => !v)
    }
    const closeAll = () => { window.clearTimeout(timer.current); byHover.current = false; setPanel(false); setDrawer(false) }

    // Tastatură: din „Products” deschis, Tab (sau ↓) intră direct în plăci; Shift+Tab din prima placă revine pe „Products”;
    // Tab din ultimul link al panoului merge la următorul element din meniu și închide panoul.
    const panelLinks = (): HTMLElement[] => (panelRef.current ? Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href]")) : [])
    const onProdKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (!((e.key === "Tab" && !e.shiftKey && panel) || e.key === "ArrowDown")) return
        e.preventDefault()
        window.clearTimeout(timer.current); byHover.current = false
        if (!panel) setPanel(true)
        window.requestAnimationFrame(() => { const f = panelLinks()[0]; if (f) f.focus() })
    }
    const onPanelKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key !== "Tab") return
        const items = panelLinks()
        const i = items.indexOf(document.activeElement as HTMLElement)
        if (e.shiftKey && i === 0) { e.preventDefault(); prodRef.current?.focus() }
        else if (!e.shiftKey && i === items.length - 1 && i >= 0) {
            const nav = navRef.current
            const next = nav ? nav.querySelectorAll<HTMLElement>(".nl")[1] : undefined
            if (next) { e.preventDefault(); setPanel(false); next.focus() }
        }
    }

    const productsOn = [...tiles.map((t) => t.href), allProductsHref].some((h) => matches(cur, h))
    const open = panel || drawer
    const css = `
${H}{--ink:#141414;--ink2:#4F4F4B;--acc:#EB6A1C;--acc-t:#B4470C;--acc-h:#F7832F;--line:#E4E4E0;--e:cubic-bezier(.2,.8,.2,1);--sp:cubic-bezier(.3,1.45,.55,1);
 position:relative;z-index:1;width:100%;container-type:inline-size;pointer-events:none;font-family:${FONT};font-size:17px;line-height:1.5;color:var(--ink);
 -webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
${H} *,${H} *::before,${H} *::after{box-sizing:border-box}
${H} a,${H} button{color:inherit;font:inherit;touch-action:manipulation}
${H} :focus-visible{outline:2px solid var(--ink);outline-offset:2px}

/* Vălul de sticlă mată din spatele capsulei (doar după derulare) */
${H} .veil{position:absolute;left:0;right:0;top:0;height:calc(100% + 18px);pointer-events:none;
 background:linear-gradient(180deg,rgba(255,255,255,.82) 0%,rgba(255,255,255,.88) 60%,rgba(255,255,255,.93) 100%);
 -webkit-backdrop-filter:saturate(140%) blur(18px);backdrop-filter:saturate(140%) blur(18px);
 -webkit-mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 18px),transparent 100%);mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 18px),transparent 100%);
 opacity:0;transition:opacity .35s ease}
${H}[data-scrolled="true"] .veil{opacity:1}
${H}[data-dock="true"] .veil{height:100%;background:linear-gradient(180deg,rgba(255,255,255,.82) 0%,rgba(255,255,255,.9) 55%,rgba(255,255,255,.97) 100%);-webkit-mask-image:none;mask-image:none}

${H} .scrim{position:absolute;left:0;right:0;top:0;height:100vh;height:100dvh;background:rgba(20,20,20,.12);opacity:0;visibility:hidden;transition:opacity .3s ease,visibility 0s linear .3s}
${H}[data-open="true"] .scrim{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .3s ease}
${H} .shell{position:relative;width:calc(100% - 96px);max-width:1200px;height:72px;margin:0 auto;padding-top:5px}

/* Bara: capsulă de sticlă albă (62 px, rază 31; logo 54 px la 4 px de margini; butonul la 9 px = raze concentrice 31/22) */
${H} .bar{pointer-events:auto;position:relative;isolation:isolate;height:62px;border-radius:31px;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;padding:0 9px;${glass(0.74, 160, 22)};
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.65),0 0 0 1px rgba(20,20,20,.07),0 1px 2px rgba(20,20,20,.05),0 8px 20px -8px rgba(20,20,20,.10);transition:box-shadow .45s var(--e)}
${H}[data-scrolled="true"] .bar,${H}[data-open="true"] .bar{box-shadow:inset 0 0 0 1px rgba(255,255,255,.65),0 0 0 1px rgba(20,20,20,.08),0 1px 2px rgba(20,20,20,.06),0 10px 24px -8px rgba(20,20,20,.14),0 24px 48px -16px rgba(20,20,20,.16)}
${H} .bar::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.7) 0%,rgba(255,255,255,0) 52%)}
${H} .logo{--lh:54px;position:relative;display:block;justify-self:start;margin-left:9px;height:var(--lh);width:calc(var(--lh) * 809 / 472);flex-shrink:0;overflow:hidden;border-radius:12px}
${H} .logo img{position:absolute;max-width:none;width:calc(var(--lh) * 1080 / 472);height:calc(var(--lh) * 1080 / 472);left:calc(var(--lh) * -135 / 472);top:calc(var(--lh) * -304 / 472);display:block}

/* Meniul, pastila care alunecă și apăsarea */
${H} nav{position:relative;display:flex;align-items:center;gap:2px;justify-self:center}
${H} .hl{position:absolute;left:0;right:0;top:0;height:44px;border-radius:22px;background:rgba(20,20,20,.065);pointer-events:none;opacity:0;
 clip-path:inset(0 calc(100% - var(--r,0px)) 0 var(--l,0px) round 22px);transition:clip-path .42s var(--e),opacity .22s ease,background-color .2s ease}
${H} nav[data-hl="on"] .hl{opacity:1}
${H} nav[data-press="on"] .hl{clip-path:inset(3px calc(100% - var(--r,0px) + 3px) 3px calc(var(--l,0px) + 3px) round 19px);background:rgba(20,20,20,.12);
 transition:clip-path .14s ease,opacity .22s ease,background-color .14s ease}
${H} nav[data-press="rel"] .hl{transition:clip-path .6s var(--sp),opacity .22s ease,background-color .4s ease}
${H} .nl{position:relative;display:inline-flex;align-items:center;height:44px;padding:0 16px;border:0;border-radius:22px;background:none;cursor:pointer;text-decoration:none;font-size:17px;font-weight:600;letter-spacing:-.011em;color:var(--ink2);white-space:nowrap;transition:color .25s ease}
${H} .nl:hover,${H} .nl:focus-visible,${H} .nl[aria-expanded="true"],${H} .nl[data-on="true"]{color:var(--ink)}
${H} .lbl{position:relative;display:inline-flex;align-items:center;gap:6px;transition:transform .5s var(--sp)}
${H} .nl[data-pressed] .lbl,${H} .nl:active .lbl{transform:scale(.94);transition:transform .14s ease}
${H} .lbl::after{content:"";position:absolute;left:50%;bottom:-7px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--acc);opacity:0;transform:scale(.3);transition:opacity .4s ease,transform .5s var(--sp)}
${H} .nl[data-on="true"] .lbl::after{opacity:1;transform:none}
${H} .nl[aria-expanded] .lbl::after{margin-left:-10px}
${H} .chev{transition:transform .35s var(--e)}
${H} .nl[aria-expanded="true"] .chev{transform:rotate(180deg)}

/* Butonul principal */
${H} .end{justify-self:end;display:flex;align-items:center}
${H} .cta{position:relative;display:inline-flex;align-items:center;gap:12px;height:44px;padding:0 6px 0 20px;border-radius:22px;background:var(--acc);color:var(--ink);text-decoration:none;font-weight:600;letter-spacing:-.011em;white-space:nowrap;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.38),inset 0 -1px 0 rgba(120,40,0,.10),0 1px 2px rgba(180,71,12,.22),0 6px 14px -6px rgba(235,106,28,.55);transition:background-color .2s ease,transform .45s var(--sp),box-shadow .3s ease}
${H} .cta .ic{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--ink);color:#FFFFFF;transition:transform .35s var(--e)}
${H} .cta:hover{background:var(--acc-h);box-shadow:inset 0 1px 0 rgba(255,255,255,.38),inset 0 -1px 0 rgba(120,40,0,.10),0 1px 2px rgba(180,71,12,.22),0 10px 20px -8px rgba(235,106,28,.6)}
${H} .cta:hover .ic,${H} .cta:focus-visible .ic{transform:translateX(3px)}
${H} .cta:active{transform:scale(.97);transition:transform .12s ease}
${H} .mob{display:none}

/* Panoul Products (rază 32 → plăci 20 la 12 px → poze 12 la 8 px: colțuri concentrice) */
${H} .panel{position:absolute;left:0;right:0;top:calc(100% + 3px);padding:12px;border-radius:32px;${glass(0.95, 130, 30)};
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.7),0 0 0 1px rgba(20,20,20,.07),0 2px 6px rgba(20,20,20,.05),0 28px 64px -16px rgba(20,20,20,.24);
 opacity:0;visibility:hidden;transform:translateY(-8px) scale(.985);transform-origin:50% 0;transition:opacity .18s ease,transform .22s var(--e),visibility 0s linear .22s}
${H} .panel[data-open="true"]{opacity:1;visibility:visible;transform:none;pointer-events:auto;transition:opacity .22s ease,transform .3s var(--e),visibility 0s}
${H} .panel::before{content:"";position:absolute;left:0;right:0;top:-12px;height:12px}
${H} .tiles{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
${H} .tile{position:relative;display:grid;gap:12px;align-content:start;padding:8px 8px 16px;border-radius:20px;text-decoration:none;color:var(--ink);
 transition:background-color .25s ease,box-shadow .3s ease,transform .4s var(--e),scale .45s var(--sp)}
${H} .tile:hover,${H} .tile:focus-visible{background:#FFFFFF;box-shadow:0 1px 2px rgba(20,20,20,.06),0 10px 24px -14px rgba(20,20,20,.22);transform:translateY(-2px)}
${H} .tile:focus-visible{outline-offset:-2px}
${H} .tile:active{scale:.98;transition:scale .12s ease,background-color .25s ease,box-shadow .3s ease,transform .4s var(--e)}
${H} .timg{position:relative;display:block;width:100%;aspect-ratio:4/3;border-radius:12px;overflow:hidden;isolation:isolate;background:linear-gradient(160deg,#FBF9F4 0%,#EFEBE2 100%)}
${H} .timg img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .8s var(--e)}
${H} .timg img.ra-pic-trim{position:absolute;height:auto;max-width:none;object-fit:fill;mix-blend-mode:multiply}
${H} .timg::before{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;
 background:linear-gradient(158deg,rgba(255,255,255,.30) 0%,rgba(255,255,255,0) 36%,rgba(255,255,255,0) 72%,rgba(20,20,20,.05) 100%);box-shadow:inset 0 0 0 1px rgba(20,20,20,.07),inset 0 1px 0 rgba(255,255,255,.55)}
${H} .timg.photo::before{background:linear-gradient(158deg,rgba(255,255,255,.30) 0%,rgba(255,255,255,0) 36%,rgba(255,255,255,0) 72%,rgba(20,20,20,.05) 100%),linear-gradient(rgba(244,240,232,.18),rgba(244,240,232,.18))}
${H} .timg::after{content:"";position:absolute;top:-10%;bottom:-10%;left:-70%;width:45%;z-index:2;pointer-events:none;opacity:0;
 background:linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.42) 50%,rgba(255,255,255,0) 100%);transform:translateX(0) skewX(-14deg)}
${H} .tile:hover .timg img{transform:scale(1.045)}
${H} .tile:hover .timg::after{opacity:1;transform:translateX(420%) skewX(-14deg);transition:transform 1s var(--e),opacity .25s ease}
${H} .chip{position:absolute;top:8px;right:8px;z-index:3;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.92);color:var(--acc-t);
 box-shadow:0 0 0 1px rgba(20,20,20,.06),0 4px 10px -4px rgba(20,20,20,.25);opacity:0;transform:translate(-4px,4px) scale(.85);transition:opacity .25s ease,transform .4s var(--e)}
${H} .tile:hover .chip,${H} .tile:focus-visible .chip{opacity:1;transform:none}
${H} .tx{display:grid;gap:4px;padding:0 4px}
${H} .tt{display:flex;align-items:flex-end;min-height:calc(2em * 1.35);font-weight:600;letter-spacing:-.011em;line-height:1.35;text-wrap:balance}
${H} .u{background:linear-gradient(currentColor,currentColor) 0 100%/0 1.5px no-repeat;padding-bottom:1px;transition:background-size .4s var(--e)}
${H} .tile:hover .u,${H} .tile:focus-visible .u{background-size:100% 1.5px}
${H} .ts{color:var(--ink2);line-height:1.4;text-wrap:pretty}
${H} .pf{display:flex;align-items:center;margin:6px 4px 0;padding:12px 4px 2px;border-top:1px solid rgba(20,20,20,.07)}
${H} .all{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 4px;border-radius:8px;font-weight:600;color:var(--acc-t);text-decoration:none}
${H} .all .u{padding-bottom:2px}
${H} .all:hover .u,${H} .all:focus-visible .u{background-size:100% 1.5px}
${H} .all svg{transition:transform .35s var(--e)}
${H} .all:hover svg{transform:translateX(4px)}
${H} .panel[data-open="true"] .tile,${H} .panel[data-open="true"] .pf{animation:hin${id} .42s var(--e) both;animation-delay:calc(30ms + var(--i,0) * 24ms)}
@keyframes hin${id}{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}}

/* Sertarul de telefon */
${H} .drawer{display:none}
${H} .dh{font-size:17px;color:var(--ink2);padding:10px 12px 4px}
${H} .dl{display:flex;align-items:center;gap:14px;min-height:60px;padding:6px 12px 6px 6px;border-radius:20px;text-decoration:none;font-weight:600;letter-spacing:-.011em;color:var(--ink);transition:background-color .2s ease,scale .45s var(--sp)}
${H} .dl.np{padding-left:12px;min-height:52px}
${H} .dl .timg{width:48px;flex:none;aspect-ratio:1/1;border-radius:14px}
${H} .dl .go{margin-left:auto;color:var(--ink2);display:inline-flex}
${H} .dl:active{scale:.98;background:rgba(20,20,20,.05);transition:scale .12s ease,background-color .2s ease}
${H} .dl[aria-current="page"]{background:rgba(20,20,20,.05)}
${H} .dsep{height:1px;margin:8px 12px;background:rgba(20,20,20,.07)}
${H} .dcta{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:52px;margin:12px 0 0;padding:0 6px 0 20px;border-radius:20px;background:var(--acc);color:var(--ink);text-decoration:none;font-weight:600;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 6px 14px -6px rgba(235,106,28,.55)}
${H} .dcta .ic{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--ink);color:#FFFFFF}

@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){${H} .bar,${H} .panel,${H} .drawer,${H} .veil{background:#FFFFFF}}

@container (max-width:1100px){
 ${H} .shell{width:calc(100% - 64px)}
 ${H} .bar{grid-template-columns:auto minmax(0,1fr) auto;column-gap:16px}
 ${H} nav{justify-self:start}
 ${H} .nl{padding:0 14px}
 ${H} .tiles{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
 ${H} .tile{grid-template-columns:112px minmax(0,1fr);align-items:start;gap:14px;padding:8px}
 ${H} .tile .tx{padding:2px 0 0;gap:2px}
 ${H} .tt{display:block;min-height:0}
 ${H} .chip{top:6px;right:6px;width:24px;height:24px}
}
@container (max-width:980px){
 ${H} .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container (max-width:809.98px){
 ${H} .shell{width:calc(100% - 32px);height:64px;padding-top:4px}
 ${H} .bar{height:56px;border-radius:28px;padding:0 6px;grid-template-columns:auto minmax(0,1fr)}
 ${H} nav,${H} .end,${H} .panel{display:none}
 ${H} .logo{--lh:46px;margin-left:6px;border-radius:10px}
 ${H} .mob{display:flex;justify-self:end;align-items:center;gap:6px}
 ${H} .mob .cta{height:44px;padding:0 16px;gap:0}
 ${H} .menu{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 13px;border:0;border-radius:22px;background:rgba(20,20,20,.06);font-weight:600;cursor:pointer;transition:background-color .2s ease,scale .45s var(--sp)}
 ${H} .menu:active{scale:.95;transition:scale .12s ease}
 ${H} .menu[aria-expanded="true"]{background:rgba(20,20,20,.1)}
 ${H} .burger path{stroke:currentColor;stroke-width:1.6;stroke-linecap:round;transform-origin:9px 9px;transition:transform .4s var(--e)}
 ${H} .menu[aria-expanded="true"] .l1{transform:translateY(2.5px) rotate(45deg)}
 ${H} .menu[aria-expanded="true"] .l2{transform:translateY(-2.5px) rotate(-45deg)}
 ${H} .drawer{display:block;position:absolute;left:0;right:0;top:calc(100% + 4px);max-height:calc(100vh - 84px);max-height:calc(100dvh - 84px);overflow:auto;overscroll-behavior:contain;padding:8px;border-radius:28px;${glass(0.95, 130, 28)};
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.7),0 0 0 1px rgba(20,20,20,.08),0 2px 4px rgba(20,20,20,.08),0 28px 64px -16px rgba(20,20,20,.3);
  opacity:0;visibility:hidden;transform:translateY(-8px) scale(.98);transform-origin:50% 0;transition:opacity .2s ease,transform .24s var(--e),visibility 0s linear .24s}
 ${H} .drawer[data-open="true"]{opacity:1;visibility:visible;transform:none;pointer-events:auto;transition:opacity .24s ease,transform .34s var(--e),visibility 0s}
 ${H} .drawer[data-open="true"] .di{animation:hin${id} .42s var(--e) both;animation-delay:calc(30ms + var(--i,0) * 18ms)}
 ${H} .scrim{background:rgba(20,20,20,.36);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
}
@container (max-width:349.98px){
 ${H} .logo{--lh:38px}
 ${H} .mob .cta{padding:0 14px}
 ${H} .menu{padding:0 13px}
 ${H} .menu .mt{display:none}
}
@media (prefers-reduced-motion:reduce){${H} *,${H} *::before,${H} *::after{transition:none!important;animation:none!important}}
${H}[data-still="true"] *,${H}[data-still="true"] *::before,${H}[data-still="true"] *::after{transition:none!important;animation:none!important}
`
    const iv = (i: number) => ({ "--i": i } as React.CSSProperties)
    return (
        <header ref={rootRef} className={`h${id}`} data-open={open} data-scrolled={scrolled} data-dock={dock || undefined} data-still={still || undefined} onMouseLeave={closeSoon}>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="veil" aria-hidden="true" />
            <div className="scrim" aria-hidden="true" onClick={closeAll} onMouseEnter={() => { if (panel) closeSoon() }} />
            <div className="shell">
                <div className="bar">
                    <RaLink className="logo" href={homeHref} aria-label="Rafaelo Art, home"><img src={`${logo}?scale-down-to=512`} width={256} height={256} alt="Rafaelo Artist logo" /></RaLink>
                    <nav aria-label="Main" ref={navRef} data-hl="off" onMouseLeave={leaveNav} onBlur={blurNav}>
                        <span className="hl" aria-hidden="true" />
                        <button ref={prodRef} className="nl" type="button" aria-expanded={panel} aria-controls={panelId} data-on={productsOn || undefined}
                            onClick={clickProducts} onKeyDown={onProdKey} onPointerDown={press} onMouseEnter={(e) => { enterItem(e); openSoon() }} onFocus={enterItem}>
                            <span className="lbl">{productsLabel}
                                <svg className="chev" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M2 3.75l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            </span>
                        </button>
                        {links.map((l, i) => {
                            const on = matches(cur, l.href)
                            return (
                                <RaLink key={i} className="nl" href={l.href} aria-current={on ? "page" : undefined} data-on={on || undefined}
                                    onPointerDown={press} onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => { enterItem(e); closeSoon() }} onFocus={enterItem}>
                                    <span className="lbl">{l.label}</span>
                                </RaLink>
                            )
                        })}
                    </nav>
                    <div className="end">
                        <RaLink className="cta" href={ctaHref} aria-label={n ? `${ctaLabel}, ${n} in your list` : undefined} onMouseEnter={closeSoon}>
                            <span>{ctaLabel}{n ? ` · ${n}` : ""}</span><span className="ic" aria-hidden="true"><ArrowIcon /></span>
                        </RaLink>
                    </div>
                    <div className="mob">
                        <RaLink className="cta" href={ctaHref} aria-label={n ? `Samples, ${n} in your list` : undefined}>Samples{n ? ` · ${n}` : ""}</RaLink>
                        <button ref={menuRef} className="menu" type="button" aria-label={drawer ? "Close" : "Menu"} aria-expanded={drawer} aria-controls={drawerId} onClick={() => setDrawer((v) => !v)}>
                            <svg className="burger" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path className="l1" d="M3 6.5h12" /><path className="l2" d="M3 11.5h12" /></svg>
                            <span className="mt">{drawer ? "Close" : "Menu"}</span>
                        </button>
                    </div>
                </div>
                <div id={panelId} ref={panelRef} className="panel" data-open={panel} onMouseEnter={keep} onKeyDown={onPanelKey} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeAll() }}>
                    <div className="tiles">
                        {tiles.map((t, i) => (
                            <RaLink key={i} className="tile" href={t.href} style={iv(i)} aria-current={matches(cur, t.href) ? "page" : undefined}>
                                <Thumb t={t} ar={4 / 3} sizes="(max-width: 1100px) 112px, 200px" chip />
                                <span className="tx">
                                    <span className="tt"><span><span className="u">{t.title}</span></span></span>
                                    <span className="ts">{t.spec}</span>
                                </span>
                            </RaLink>
                        ))}
                    </div>
                    <div className="pf" style={iv(tiles.length)}>
                        <RaLink className="all" href={allProductsHref}><span className="u">All products</span><ArrowIcon /></RaLink>
                    </div>
                </div>
                <div id={drawerId} className="drawer" data-open={drawer} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setDrawer(false) }}>
                    <div className="dh di" style={iv(0)}>Products</div>
                    {tiles.map((t, i) => (
                        <RaLink key={i} className="dl di" href={t.href} style={iv(i + 1)} aria-current={matches(cur, t.href) ? "page" : undefined}>
                            <Thumb t={t} ar={1} sizes="48px" />{t.title}<span className="go" aria-hidden="true"><ArrowIcon /></span>
                        </RaLink>
                    ))}
                    <RaLink className="dl np di" href={allProductsHref} style={iv(tiles.length + 1)}>All products<span className="go" aria-hidden="true"><ArrowIcon /></span></RaLink>
                    <div className="dsep di" style={iv(tiles.length + 2)} />
                    <div className="dh di" style={iv(tiles.length + 2)}>Company</div>
                    {links.map((l, i) => (
                        <RaLink key={i} className="dl np di" href={l.href} style={iv(tiles.length + 3 + i)} aria-current={matches(cur, l.href) ? "page" : undefined}>{l.label}<span className="go" aria-hidden="true"><ArrowIcon /></span></RaLink>
                    ))}
                    <RaLink className="dcta di" href={ctaHref} style={iv(tiles.length + 3 + links.length)}><span>{ctaLabel}{n ? ` · ${n}` : ""}</span><span className="ic" aria-hidden="true"><ArrowIcon size={16} /></span></RaLink>
                </div>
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
