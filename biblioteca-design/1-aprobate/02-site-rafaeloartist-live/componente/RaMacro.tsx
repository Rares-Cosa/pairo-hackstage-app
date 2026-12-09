import * as React from "react"
import { useIsStaticRenderer } from "framer"
import { im, srcSet, capDpr, tone } from "./RaSystem.tsx"
import { RA_DIMS } from "./RaData.tsx"

/*
 * RaMacro — fotografiile macro ale pânzei (spatele crud + fața grunduită, ÎNTR-O SINGURĂ poză reală) cu linia dintre ele „desenată”.
 * The canvas macro photos (raw back + primed front in ONE real photo, split top/bottom "tb" or left/right "lr").
 *
 * The hard, dark line between the two halves is replaced by a clean STRAIGHT edge (no waves):
 *  - the primed half is continued a little into the raw half with a copy of the SAME photo, moved along the split axis by a
 *    distance measured so that the weave lines up (RM_SEAMS.sh); the copy fades in over 1.2 % inside the clean primed area and its
 *    light is matched (and flattened when copies are stacked), so the join is invisible. Raw and primed textures stay 100 % real photo
 *    pixels, never scaled up, never repainted.
 *  - that copy ends on a straight line, square to the photo, placed just past the seam (REACH), so the original cut line and its shadow
 *    are always covered;
 *  - a soft contact shadow on the raw side (a few px wide) and a light rim on the primer keep the edge from looking brutal.
 *  - every photo reads the same way: back on the LEFT, front on the RIGHT ("tb" photos are turned a quarter turn; turn={false} keeps them).
 *
 * MEASURED DATA (RM_SEAMS, key = CDN file name). Measured on 30 Oct 2026 from the originals (2048 × 1536 / 1536 × 2048) with
 * python3 + Pillow (chroma/luminance step per 48 bands, robust line fit): all fractions are of the SPLIT AXIS (tb: height, lr: width).
 *   s  split · a, b  seam position at the start and the end of the seam (tb: left → right, lr: top → bottom); the raw side is always
 *   first (top / left) · mp  clean distance past the seam on the primed side (shadow, frayed threads) · mr  same on the raw side
 *   sh [shift, lateral]  weave-matched shift of the primed copy (searched over 0.115–0.2 of the axis, lateral ±2 %) · ks  its
 *   brightness match at the join · rs, krs  the same for the raw side (used by MacroCompare) · k  dark (black) primer.
 *   MacroCompare extends a side by STACKING copies at 1×, 2×, 3×… the same small shift: every join is the same well-matched join.
 *   Each copy's light is flattened with a gradient (ks/krs at its far end → 1 at its near end), so stacked copies never drift darker.
 *
 * API
 *  <MacroStyle />                    put ONCE per page (next to <RaStyle />). All macro CSS lives there; the components do not repeat it.
 *  <MacroImage img={{src, alt, fit}} split="tb"|"lr" ratio={1} sizes="…" labels={["Back · Unpainted", "Front · Primed"]}
 *              sheen eager lite zoom turn className />
 *     img      the macro from RaData (items[].macro). An src that is not in RM_SEAMS (or fit "contain") is shown as a plain photo.
 *     split    items[].macro_split (only used when the src is unknown; the measured split wins).
 *     ratio    frame aspect width/height (alias: boxAr). The component is a block with this aspect-ratio and fills its parent's width
 *              (the parent may also force another box with CSS: the crop is pure CSS and follows the real box).
 *     sizes    the FRAME width per breakpoint, like Pic in RaSystem; cover crop, hover zoom, the quarter turn and the 3x→2x cap are added here.
 *     labels   optional [back, front] glass pills, each kept on its own side of the edge.
 *     sheen    soft glossy light: sweeps once when the image enters the screen, then follows the pointer on hover (default true).
 *     zoom     gentle zoom when the image or its parent link is hovered (default true).
 *     turn     "tb" photos are turned so the back is on the left like every other photo (default true).
 *     lite     lighter edge (no relief) for thumbnails under ~160 px (swatches).
 *     eager    first-screen image: fetchpriority high, no lazy loading.
 *  <MacroCompare img={…} split="tb"|"lr" ratio={4/3} sizes="…" labels={[back, front]} label="Compare: …" intro />
 *     A <figure>: before/after with a <figcaption> (the two labels). Drag (mouse; touch only after a clear sideways move, so a page
 *     scroll never moves it) or use the arrow keys; the edge moves, back on the left, front on the right. Past its range the
 *     edge resists (rubber band) and springs back on release. Both textures stay at the photo's own resolution. intro: one
 *     glide from a little more raw to the real seam when it scrolls in. ratio must be ≥ 0.75 (landscape or square frames).
 *     On a narrow frame (< 520 px) the labels sit under the frame, never over the photo.
 *  <MacroLens img x y w h zoom d />  a magnifier (for a loupe over a MacroImage of w × h px): the same designed edge, magnified.
 *  macroSides(src)                  measured clean raw / primed ranges, for code that crops one side (3D faces, Canvas3D).
 *  macroBake(src, image, turn?)     the photo with the same edge, copy and relief baked into a <canvas> (WebGL / canvas textures).
 *  macroAlt(img, split?)            the alt text as the photo is shown ("above" → "next to" for turned photos).
 *  macroAspect(img, split?, turn?)  the photo's aspect as shown (for a frame that shows the whole photo, e.g. a full-screen viewer).
 * Motion: one-shot only (IntersectionObserver, armed only while the image is off-screen), nothing runs while idle; reduced motion,
 * the Framer static renderer and no-JS/SSR all show the final state.
 */

export type MacroImg = { src: string; alt: string; fit?: string }
export type MacroSplit = "tb" | "lr"
type Shift = [number, number]
type Seam = { s: MacroSplit; a: number; b: number; mp: number; mr: number; sh: Shift; ks: number; rs: Shift; krs: number; k?: number }

export const RM_SEAMS: Record<string, Seam> = {
    "VnDbRxQaZbswruBOQF6mx3Z5sXo.jpg": { s: "tb", a: 0.487, b: 0.4898, mp: 0.025, mr: 0.012, sh: [0.1302, -0.0068], ks: 1.003, rs: [0.1055, 0.0195], krs: 0.947 },
    "ttWd2OO9KCQNuMgc4gFshgpspAY.jpg": { s: "tb", a: 0.4147, b: 0.4432, mp: 0.025, mr: 0.012, sh: [0.1185, 0.0205], ks: 1.019, rs: [0.1087, -0.0181], krs: 0.886 },
    "uQnBI0ai41XWQfigwcBp2Jb70.jpg": { s: "tb", a: 0.4634, b: 0.4592, mp: 0.032, mr: 0.012, sh: [0.1471, -0.0098], ks: 0.94, rs: [0.166, -0.001], krs: 0.981, k: 1 },
    "uhILhj9h1rHsBnzvR1vYOoLsk.jpg": { s: "tb", a: 0.4341, b: 0.466, mp: 0.025, mr: 0.012, sh: [0.1302, -0.0029], ks: 1.029, rs: [0.1868, 0.0098], krs: 0.849 },
    "Ttpu25Ja7mPvRtcPe8z5AtfbGQ.jpg": { s: "lr", a: 0.4802, b: 0.4665, mp: 0.025, mr: 0.012, sh: [0.1263, 0.001], ks: 1.0, rs: [0.1126, 0.0068], krs: 0.961 },
    "yYsImIT4zJ5YJhWEiLnkhydnWrM.jpg": { s: "lr", a: 0.558, b: 0.5204, mp: 0.025, mr: 0.012, sh: [0.1615, -0.001], ks: 1.032, rs: [0.0996, -0.0117], krs: 0.918 },
    "7TKtt0NMMsOygMlfQsywaSJyNE.jpg": { s: "lr", a: 0.5039, b: 0.5041, mp: 0.025, mr: 0.012, sh: [0.1419, 0.0166], ks: 1.041, rs: [0.1029, -0.0156], krs: 0.863 },
    "zHI5GNBi4P8IuHQdoaJCFHJw.jpg": { s: "lr", a: 0.52, b: 0.5072, mp: 0.025, mr: 0.012, sh: [0.1367, 0.0039], ks: 1.037, rs: [0.0996, 0.0166], krs: 0.855 },
    "dbpArNKKURErrsc9rhk3SV1ZK4.jpg": { s: "lr", a: 0.4898, b: 0.4765, mp: 0.025, mr: 0.012, sh: [0.1263, -0.001], ks: 1.021, rs: [0.1074, -0.001], krs: 0.942 },
    "5TlbMHk9OQT39dcg1hjn0OhzmI.jpg": { s: "lr", a: 0.472, b: 0.4563, mp: 0.025, mr: 0.012, sh: [0.1263, 0.0039], ks: 1.031, rs: [0.1003, -0.0005], krs: 0.884 },
}

const REACH = 0.018 // how far the primed copy passes the seam into the raw side (fraction of the axis)
const FEATHER = 0.012 // a copy fades in over 1.2 % of the axis, inside clean primer (or clean raw for the compare)
const RUB = 0.035 // compare: how far (fraction of the axis) the edge can be pulled past its range before it springs back
const keyOf = (src: string): string => (src.split("/").pop() || "").split("?")[0]
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v))

/** The measured sides of a macro, for anything that crops one side (3D faces, textures): fractions of the split axis.
 *  raw = [0, end of clean raw], primed = [start of clean primed, 1]. Unknown photo → null (keep the old 50 % split). */
export function macroSides(src: string): { split: MacroSplit; seam: [number, number]; raw: [number, number]; primed: [number, number] } | null {
    const m = RM_SEAMS[keyOf(src || "")]
    if (!m) return null
    const smin = Math.min(m.a, m.b), smax = Math.max(m.a, m.b)
    return { split: m.s, seam: [m.a, m.b], raw: [0, +(smin - m.mr).toFixed(4)], primed: [+(smax + m.mp).toFixed(4), 1] }
}
/** The alt text as the photo is shown: "tb" photos are turned (back on the left), so "above" becomes "next to". */
export function macroAlt(img: MacroImg, split?: string): string {
    const m = img.fit === "contain" ? undefined : RM_SEAMS[keyOf(img.src || "")]
    const s = m ? m.s : split
    return s === "tb" ? (img.alt || "").replace(/\babove\b/, "next to") : img.alt || ""
}
const dimsOf = (src: string): [number, number] => (RA_DIMS as Record<string, [number, number]>)[keyOf(src)] || [2048, 1536]
/** The photo's aspect (width / height) as MacroImage shows it (turned for "tb" unless turn is false): for a frame that shows it whole. */
export function macroAspect(img: MacroImg, split?: string, turn: boolean = true): number {
    const [w, h] = dimsOf(img.src || "")
    const m = img.fit === "contain" ? undefined : RM_SEAMS[keyOf(img.src || "")]
    return turn && (m ? m.s : split) === "tb" ? h / w : w / h
}
const pct = (v: number): string => `${(Math.round(v * 100000) / 1000).toString()}%`

// ——— the straight edge (Rafael, 05.11.2026: „pânza nu e tăiată dreaptă și este în valuri” → dreaptă, fără valuri) ———
type EdgeGeo = { pts: [number, number][]; mask: string; relief: string; minP: number; maxP: number; mid: number }
const GEO = new Map<string, EdgeGeo>()
// (quotes as %27: the HTML of a server render would otherwise spell each one &#x27;)
const svgUrl = (s: string): string => `url("data:image/svg+xml,${s.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/#/g, "%23").replace(/'/g, "%27")}")`

/** The edge: pts = [u along the seam, p on the axis]; mask = SVG alpha (opaque on the primed side), relief = SVG with the contact
 *  shadow (raw side) and the light rim (primer side). Both SVGs span 3x the axis (−1…2) so the edge can slide. */
function edgeGeo(key: string, seam: Seam, lite: boolean, dims: [number, number]): EdgeGeo {
    const id = key + (lite ? ":l" : ":f")
    const hit = GEO.get(id)
    if (hit) return hit
    // a perfectly straight line, square to the photo: the seam in some photos is slanted (up to 3.8 % of the axis), so the edge sits just past
    // its furthest point on the raw side, which always covers the original cut line and its shadow
    const edgeAt = (_u: number): number => Math.min(seam.a, seam.b) - REACH
    // SVG units: the seam length = 1000; tb: x = along the seam, y = axis · lr: x = axis, y = along the seam (isotropic noise)
    const tb = seam.s === "tb"
    const LW = 1000, LH = Math.round((1000 * dims[tb ? 1 : 0]) / dims[tb ? 0 : 1])
    const P = (u: number, p: number): [number, number] => (tb ? [u * LW, p * LH] : [p * LH, u * LW])
    // compact path: absolute start, then relative steps with one decimal, no repeated command letters, no leading zeros
    const num = (v: number): string => {
        const t = (Math.round(v * 10) / 10).toString()
        return t === "-0" ? "0" : t.replace(/^(-?)0\./, "$1.")
    }
    const poly = (ps: [number, number][]): string => {
        let d = "", px = 0, py = 0
        ps.forEach(([x, y], i) => {
            const rx = Math.round(x * 10) / 10, ry = Math.round(y * 10) / 10
            const a1 = num(i === 0 ? rx : rx - px), a2 = num(i === 0 ? ry : ry - py)
            const pair = a1 + (a2[0] === "-" ? "" : " ") + a2
            d += i === 0 ? "M" + pair : i === 1 ? "l" + pair : (pair[0] === "-" ? "" : " ") + pair
            px = rx; py = ry
        })
        return d + "z"
    }
    const N = 2 // a straight line needs only its two ends
    const pts: [number, number][] = []
    let minP = 1, maxP = 0
    for (let i = 0; i < N; i++) {
        const u = i / (N - 1), p = edgeAt(u)
        pts.push([u, p]); minP = Math.min(minP, p); maxP = Math.max(maxP, p)
    }
    // the primed region; its sides run outside the picture (u −0.03 / 1.03, axis 2.3), so a stroke of it only shows along the edge
    const region = poly([P(-0.03, pts[0][1]), ...pts.map(([u, p]) => P(u, p)), P(1.03, pts[N - 1][1]), P(1.03, 2.3), P(-0.03, 2.3)])
    const vb = tb ? [0, -LH, LW, 3 * LH] : [-LH, 0, 3 * LH, LW]
    const head = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' viewBox='${vb.join(" ")}' preserveAspectRatio='none'>`
    // a hair of softness on the edge (the primer's meniscus), so it never reads as a vector cut
    const mask = svgUrl(`${head}<filter id='b'><feGaussianBlur stdDeviation='.6'/></filter><path filter='url(#b)' d='${region}'/></svg>`)
    let relief = ""
    if (!lite) {
        const dark = !!seam.k
        const sb = +(0.0045 * LH).toFixed(2), o = +(0.5 * sb).toFixed(2), rw = +(0.0024 * LH).toFixed(2)
        const box = `x='${vb[0]}' y='${vb[1]}' width='${vb[2]}' height='${vb[3]}'`
        relief = svgUrl(head +
            `<defs><path id='r' d='${region}'/><filter id='s' x='-.1' y='-.1' width='1.2' height='1.2'><feGaussianBlur stdDeviation='${sb}'/></filter>` +
            `<filter id='h'><feGaussianBlur stdDeviation='.5'/></filter><mask id='m' maskUnits='userSpaceOnUse' ${box}><rect ${box} fill='#fff'/><use xlink:href='#r'/></mask>` +
            `<clipPath id='c'><use xlink:href='#r'/></clipPath></defs>` +
            // contact shadow: the primer layer, blurred and nudged toward the raw side, shown only on the raw side
            `<g mask='url(#m)'><use xlink:href='#r' transform='translate(${tb ? `0 ${-o}` : `${-o} 0`})' fill='${dark ? "#000" : "#3C2C16"}' fill-opacity='${dark ? ".2" : ".11"}' filter='url(#s)'/></g>` +
            // light rim: the primer's rounded edge catching the light, inside the primer only
            `<g filter='url(#h)'><use xlink:href='#r' clip-path='url(#c)' fill='none' stroke='#fff' stroke-opacity='${dark ? ".14" : ".5"}' stroke-width='${rw}'/></g></svg>`)
    }
    const g: EdgeGeo = { pts, mask, relief, minP, maxP, mid: edgeAt(0.5) }
    GEO.set(id, g)
    return g
}

// ——— CSS (once per page through <MacroStyle />) ———
export const RM_CSS = `
.rm{--rm-p:calc(50% - var(--de,0) * 50% + var(--rm-n,0px));position:relative;display:block;width:100%;aspect-ratio:var(--box,1);margin:0;border-radius:inherit;container:rm/inline-size;background:var(--tone,#E9E6DF)}
.rm--ok{--rm-n:.01px}
.rm__fr{position:absolute;inset:0;overflow:hidden;border-radius:inherit;container-type:size;isolation:isolate}
.rm__st{position:absolute;left:50%;top:50%;width:max(100cqw,calc(100cqh * var(--car)));height:max(100cqh,calc(100cqw / var(--car)));transform:translate(-50%,-50%) scale(var(--rm-z,1));transform-origin:50% 50%;transition:transform .9s cubic-bezier(.2,.7,.2,1),opacity .7s ease}
.rm--wait .rm__st{opacity:0}
.rm__rot{position:absolute;left:50%;top:50%;width:100%;height:100%;transform:translate(-50%,-50%)}
.rm--turn .rm__rot{width:max(100cqh,calc(100cqw / var(--car)));height:max(100cqw,calc(100cqh * var(--car)));transform:translate(-50%,-50%) rotate(-90deg)}
.rm.rm .rm__img{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;object-fit:cover;display:block;transform:none;transition:none;animation:none;user-select:none;-webkit-user-select:none;-webkit-user-drag:none}
.rm__l,.rm__b,.rm__fx{position:absolute;pointer-events:none}
.rm__l,.rm__fx{inset:0}
.rm__b{left:0;top:0;width:100%;height:100%;overflow:hidden}
.rm__pri{-webkit-mask-image:var(--rm-m);mask-image:var(--rm-m);-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.rm__rf{background-image:var(--rm-r);background-repeat:no-repeat}
.rm--tb .rm__pri{-webkit-mask-size:100% 300%;mask-size:100% 300%;-webkit-mask-position:0 var(--rm-p);mask-position:0 var(--rm-p)}
.rm--tb .rm__rf{background-size:100% 300%;background-position:0 var(--rm-p)}
.rm--lr .rm__pri{-webkit-mask-size:300% 100%;mask-size:300% 100%;-webkit-mask-position:var(--rm-p) 0;mask-position:var(--rm-p) 0}
.rm--lr .rm__rf{background-size:300% 100%;background-position:var(--rm-p) 0}
/* the page's first-screen "settle" moves the whole picture, never one layer of it */
@media (prefers-reduced-motion:no-preference){.ra-enter-img .rm__rot{animation:ra-settle 1.1s cubic-bezier(.2,.7,.2,1) both}.ra-enter-img .rm-lens .rm__rot{animation:none}}
/* glossy light: one sweep when it enters, then it follows the pointer (desktop) */
.rm__gl{position:absolute;left:0;top:0;width:110%;aspect-ratio:1;border-radius:50%;pointer-events:none;z-index:2;
 background:radial-gradient(closest-side,rgba(255,255,255,.8),rgba(255,255,255,.26) 46%,rgba(255,255,255,0));mix-blend-mode:soft-light;
 opacity:0;transform:translate3d(calc(var(--gx,1.1) * 100cqw - 50%),calc(var(--gy,1.05) * 100cqh - 50%),0);
 transition:transform .55s cubic-bezier(.2,.7,.2,1),opacity .6s ease}
.rm--pre .rm__st{--rm-z:1.06;transition:none}
.rm--pre .rm__gl{--gx:-.3;--gy:-.25;opacity:.95;transition:none}
.rm--wait .rm__gl{visibility:hidden}
.rm--sweep .rm__st{transition:transform 1.6s cubic-bezier(.2,.7,.2,1),opacity .7s ease}
.rm--sweep .rm__gl{transition:transform 1.9s cubic-bezier(.35,.1,.25,1),opacity 1.9s cubic-bezier(.6,0,.8,.4)}
@media (hover:hover) and (pointer:fine){
 .rm--zoom:hover .rm__st,a:hover .rm--zoom .rm__st,a:focus-visible .rm--zoom .rm__st{--rm-z:1.045}
 .rm--sheen:hover .rm__gl,a:hover .rm--sheen .rm__gl{opacity:1}
}
/* labels: glass pills, each on its own side of the edge (never wider than its side) */
.rm__tag{position:absolute;z-index:3;display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;
 background:rgba(255,255,255,.74);-webkit-backdrop-filter:blur(14px) saturate(1.6);backdrop-filter:blur(14px) saturate(1.6);
 box-shadow:0 0 0 .5px rgba(20,20,20,.08),0 2px 8px rgba(20,20,20,.08),inset 0 1px 0 rgba(255,255,255,.7);
 color:var(--ink,#141414);font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;transition:opacity .25s ease}
.rm__tag--a{left:16px;bottom:16px;max-width:calc(var(--kx,.5) * 100% - 28px)}
.rm__tag--b{right:16px;bottom:16px;max-width:calc((1 - var(--kx,.5)) * 100% - 28px)}
.rm--tb:not(.rm--turn) .rm__tag--a{top:16px;bottom:auto;max-width:calc(100% - 32px)}
.rm--tb:not(.rm--turn) .rm__tag--b{left:16px;right:auto;max-width:calc(100% - 32px)}
/* compare */
.rm--cmp{aspect-ratio:auto;background:none}
.rm__box{position:relative;aspect-ratio:var(--box,1);border-radius:inherit;background:var(--tone,#E9E6DF)}
.rm--cmp .rm__fr{cursor:ew-resize;touch-action:pan-y;-webkit-user-select:none;user-select:none}
.rm--cmp .rm__ct,.rm--cmp .rm__rf{will-change:transform}
.rm__cap{position:absolute;inset:0;z-index:3;overflow:hidden;border-radius:inherit;pointer-events:none}
.rm__in{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;opacity:0;margin:0}
.rm__knob{position:absolute;left:0;top:50%;z-index:4;width:52px;height:52px;pointer-events:none;transform:translate(calc(var(--kx,.5) * 100cqw - 50%),-50%)}
.rm__kn{display:grid;place-items:center;width:100%;height:100%;border-radius:999px;color:var(--ink,#141414);
 background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(16px) saturate(1.8);backdrop-filter:blur(16px) saturate(1.8);
 box-shadow:0 0 0 .5px rgba(20,20,20,.10),0 2px 6px rgba(20,20,20,.10),0 12px 30px rgba(20,20,20,.18),inset 0 1px 0 rgba(255,255,255,.95);
 transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s ease}
.rm__kn svg{display:block}
@media (hover:hover){.rm--cmp .rm__fr:hover .rm__kn{transform:scale(1.07)}}
.rm--drag .rm__kn,.rm--drag .rm__fr:hover .rm__kn{transform:scale(.94);box-shadow:0 0 0 .5px rgba(20,20,20,.12),0 1px 3px rgba(20,20,20,.14),0 6px 16px rgba(20,20,20,.16),inset 0 1px 0 rgba(255,255,255,.95)}
.rm__in:focus-visible~.rm__knob .rm__kn{outline:2px solid var(--ink,#141414);outline-offset:3px}
@container rm (min-width:520.02px){
 .rm--ha .rm__tag--a,.rm--hb .rm__tag--b{opacity:0}
 .rm--dark .rm__cap .rm__tag--b{background:rgba(26,26,26,.5);color:#fff;box-shadow:0 0 0 .5px rgba(255,255,255,.16),0 2px 8px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.14)}
}
@container rm (max-width:520px){
 .rm__tag{min-height:32px;padding:0 12px}
 .rm__tag--a{left:12px;bottom:12px;max-width:calc(var(--kx,.5) * 100% - 20px)}
 .rm__tag--b{right:12px;bottom:12px;max-width:calc((1 - var(--kx,.5)) * 100% - 20px)}
 .rm--tb:not(.rm--turn) .rm__tag--a{top:12px;max-width:calc(100% - 24px)}
 .rm--tb:not(.rm--turn) .rm__tag--b{left:12px;max-width:calc(100% - 24px)}
 .rm__cap{position:static;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 12px;margin-top:12px;overflow:visible;border-radius:0}
 .rm__cap .rm__tag{position:static;min-height:36px;padding:0 14px;max-width:100%;background:var(--bg,#fff);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:inset 0 0 0 1px var(--line,#E4E4E0)}
 .rm__cap .rm__tag--b{margin-left:auto}
}
/* magnifier */
.rm-lens{position:absolute;z-index:3;display:block;border-radius:999px;overflow:hidden;pointer-events:none;background:var(--bg2,#F3F3F1);isolation:isolate;
 box-shadow:0 0 0 3px #fff,0 12px 32px rgba(20,20,20,.22)}
.rm-lens__in{position:absolute;left:0;top:0;display:block;will-change:transform}
.rm-lens .rm{border-radius:0}
@media (prefers-reduced-motion:reduce){
 .rm__st,.rm__gl,.rm__kn,.rm__tag{transition:none!important}
 .rm__gl{display:none}
 .rm .rm__st{--rm-z:1!important}
}
`

/** Put once per page, next to <RaStyle />. */
export function MacroStyle() {
    return <style data-rm="" dangerouslySetInnerHTML={{ __html: RM_CSS }} />
}

// ——— helpers ———
/** sizes: each frame width × k (the photo is wider than the frame after the cover crop, the hover zoom, or the quarter turn) */
function scaleSizes(sizes: string, k: number): string {
    if (k <= 1.01) return capDpr(sizes)
    return capDpr(sizes.split(",").map((p) => {
        const t = p.trim()
        if (t === "auto") return t
        const m = t.match(/^(\([^)]*\)\s+)?(.+)$/)
        return m ? `${m[1] || ""}calc(${m[2]} * ${k.toFixed(3)})` : t
    }).join(", "))
}
/** The stage as seen in a frame of width 1 and height 1/ratio, for a photo of aspect `car` (as seen): img width factor k, and how much
 *  of the seam length the cover crop hides at each end (a lateral under-copy is only drawn when its strip would show). */
function cover(car: number, ratio: number, turned: boolean, seamVertical: boolean): { k: number; hid: number } {
    const sw = Math.max(1, car / ratio), sh = Math.max(1 / ratio, 1 / car)
    const frac = seamVertical ? 1 / ratio / sh : 1 / sw
    return { k: turned ? sh : sw, hid: Math.max(0, (1 - frac) / 2 - 0.004) }
}

type ImgAttrs = { src: string; srcSet: string; sizes: string; decoding: "async"; loading?: "lazy"; fetchpriority?: string }
function Img(props: { a: ImgAttrs; alt?: string; style?: React.CSSProperties }) {
    const { a, alt = "", style } = props
    return <img className="rm__img" {...a} alt={alt} aria-hidden={alt ? undefined : true} draggable={false} style={style} />
}

type BandProps = { a: ImgAttrs; tb: boolean; from: number; to: number; s?: number; t?: number; fade?: "in" | "out"; flat?: [number, number, number, number]; hid?: number }
/** A strip of the stage along the split axis [from, to] that shows the photo moved by s along the axis and t along the seam (a copy of
 *  the same real pixels; only the strip is painted). fade: fades in at its start / out at its end over FEATHER. flat = [x0, f0, x1, f1]:
 *  the copy's light goes from ×f0 at x0 to ×f1 at x1 (a brightness filter for the top value, a black gradient for the rest). */
function Band({ a, tb, from, to, s = 0, t = 0, fade, flat, hid = 0 }: BandProps) {
    const L = Math.max(0.001, to - from)
    const dir = tb ? "to bottom" : "to right"
    const rel = (x: number) => pct((x - from) / L)
    const at = (tt: number): React.CSSProperties => (tb
        ? { top: pct((-s - from) / L), height: pct(1 / L), left: pct(-tt) }
        : { left: pct((-s - from) / L), width: pct(1 / L), top: pct(-tt) })
    const box: React.CSSProperties = tb ? { top: pct(from), height: pct(L) } : { left: pct(from), width: pct(L) }
    const f = FEATHER / L
    const fm = fade === "in" ? `linear-gradient(${dir},transparent,#000 ${pct(f)})` : fade === "out" ? `linear-gradient(${dir},#000 ${pct(1 - f)},transparent)` : ""
    if (fm) { box.WebkitMaskImage = fm; box.maskImage = fm }
    let fx: React.ReactNode = null
    if (flat) {
        const [x0, f0, x1, f1] = flat
        const km = Math.max(1, f0, f1)
        if (km > 1.004) box.filter = `brightness(${km.toFixed(3)})`
        const a0 = 1 - f0 / km, a1 = 1 - f1 / km
        if (Math.max(a0, a1) > 0.003) fx = <i className="rm__fx" style={{ background: `linear-gradient(${dir},rgba(0,0,0,${a0.toFixed(3)}) ${rel(x0)},rgba(0,0,0,${a1.toFixed(3)}) ${rel(x1)})` }} />
    }
    return (
        <div className="rm__b" style={box}>
            {Math.abs(t) > hid && <Img a={a} style={at(0)} />}
            <Img a={a} style={at(t)} />
            {fx}
        </div>
    )
}

const reduced = (): boolean => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/** Arms a one-shot entrance while the element is still off-screen; plays it once when it scrolls in. */
function useEnterOnce(ref: React.RefObject<HTMLElement>, on: boolean, arm: (el: HTMLElement) => void, play: (el: HTMLElement) => void) {
    React.useEffect(() => {
        const el = ref.current
        if (!on || !el || typeof IntersectionObserver === "undefined" || typeof window === "undefined") return
        if (reduced()) return
        const r = el.getBoundingClientRect()
        if (r.bottom > 0 && r.top < window.innerHeight && r.height > 0) return // already on screen: no entrance, nothing jumps
        arm(el)
        const io = new IntersectionObserver((es) => {
            if (!es.some((e) => e.isIntersecting)) return
            io.disconnect()
            play(el)
        }, { threshold: 0.3 })
        io.observe(el)
        return () => io.disconnect()
    }, [on])
}

/** runs fn once the photo is decoded (at once if it already is), so an entrance never plays on an empty frame */
function whenLoaded(el: HTMLElement, fn: () => void) {
    const img = el.querySelector("img.rm__img") as HTMLImageElement | null
    if (!img || (img.complete && img.naturalWidth > 0)) { fn(); return }
    img.addEventListener("load", fn, { once: true })
    img.addEventListener("error", fn, { once: true })
}

/** With JS: while ANY photo layer of the frame is still loading, the stage waits invisible over the photo's own tone; it fades in only
 *  once every layer is decoded, so the worst case is the plain tone, never a half-built edge. Then one tiny style change (rm--ok)
 *  repaints the masked layers once (some GPU paths keep an empty masked layer otherwise). Without JS nothing is hidden. */
function useReady(ref: React.RefObject<HTMLElement>, on: boolean, src: string) {
    React.useEffect(() => {
        const el = ref.current
        if (!on || !el) return
        const imgs = Array.from(el.querySelectorAll("img.rm__img")) as HTMLImageElement[]
        if (!imgs.length) return
        let live = true
        el.classList.remove("rm--ok")
        const fin = () => {
            if (!live) return
            Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => undefined) : Promise.resolve()))).then(() => {
                if (live) requestAnimationFrame(() => { if (live) { el.classList.remove("rm--wait"); el.classList.add("rm--ok") } })
            })
        }
        const pend = imgs.filter((i) => !(i.complete && i.naturalWidth > 0))
        if (!pend.length) { fin(); return () => { live = false } }
        el.classList.add("rm--wait")
        let n = pend.length
        const one = () => { n -= 1; if (n === 0) fin() }
        pend.forEach((i) => { i.addEventListener("load", one, { once: true }); i.addEventListener("error", one, { once: true }) })
        return () => { live = false; pend.forEach((i) => { i.removeEventListener("load", one); i.removeEventListener("error", one) }) }
    }, [on, src])
}

// ——— MacroImage ———
export function MacroImage(props: {
    img: MacroImg; split?: MacroSplit | string; ratio?: number; boxAr?: number; sizes?: string; labels?: [string, string] | string[];
    sheen?: boolean; eager?: boolean; lite?: boolean; zoom?: boolean; turn?: boolean; className?: string; alt?: string
}) {
    const { img = { src: "", alt: "" }, sizes = "(max-width: 809.98px) calc(100vw - 32px), 400px", labels, sheen = true, eager = false, lite = false, zoom = true, turn = true, className = "" } = props
    const ratio = props.ratio || props.boxAr || 1
    const still = useIsStaticRenderer()
    const root = React.useRef<HTMLDivElement>(null)
    const key = keyOf(img.src)
    const seam: Seam | undefined = img.fit === "contain" ? undefined : RM_SEAMS[key]
    const split: MacroSplit = seam ? seam.s : props.split === "lr" ? "lr" : "tb"
    const tb = split === "tb"
    const rot = turn && tb
    const alt = props.alt ?? (rot ? (img.alt || "").replace(/\babove\b/, "next to") : img.alt || "")
    const [w, h] = dimsOf(img.src)
    const car = rot ? h / w : w / h // as seen
    const cv = cover(car, ratio, rot, !tb || rot)
    const k = cv.k * (zoom ? 1.045 : 1)
    const a: ImgAttrs = { src: im(img.src, Math.round(640 * k)), srcSet: srcSet(img.src, 2048), sizes: scaleSizes(sizes, k), decoding: "async", ...(eager ? { fetchpriority: "high" } : { loading: "lazy" as const }) }
    const fx = sheen && !still
    useReady(root, !still, img.src)
    useEnterOnce(root, fx, (el) => el.classList.add("rm--pre"), (el) => whenLoaded(el, () => {
        requestAnimationFrame(() => {
            el.classList.add("rm--sweep"); el.classList.remove("rm--pre")
            window.setTimeout(() => el.classList.remove("rm--sweep"), 2000)
        })
    }))
    // the light follows the pointer: one style write per frame while the mouse moves, nothing otherwise
    const raf = React.useRef(0)
    const move = (e: React.PointerEvent) => {
        if (!fx || e.pointerType !== "mouse") return
        const el = root.current
        if (!el) return
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
        cancelAnimationFrame(raf.current)
        raf.current = requestAnimationFrame(() => { el.style.setProperty("--gx", x.toFixed(3)); el.style.setProperty("--gy", y.toFixed(3)) })
    }
    const leave = () => { const el = root.current; if (el) { el.style.removeProperty("--gx"); el.style.removeProperty("--gy") } }
    const cls = `rm rm--${split}${rot ? " rm--turn" : ""}${zoom ? " rm--zoom" : ""}${fx ? " rm--sheen" : ""}${seam?.k ? " rm--dark" : ""} ${className}`.trim()
    const vars: Record<string, string> = { "--box": String(ratio), "--car": String(car), "--tone": tone(img.src) || "#E9E6DF" }
    let layers: React.ReactNode = null
    if (seam) {
        const g = edgeGeo(key, seam, lite, [w, h])
        const b1 = Math.max(seam.a, seam.b) + seam.mp
        layers = <>
            <div className="rm__l rm__pri">
                <Band a={a} tb={tb} from={Math.max(0, g.minP - 0.01)} to={b1 + FEATHER} s={seam.sh[0]} t={seam.sh[1]} fade="out" flat={[b1 - seam.sh[0], 1, b1, seam.ks]} hid={cv.hid} />
            </div>
            {!lite && <div className="rm__l rm__rf" />}
        </>
        vars["--rm-m"] = g.mask
        if (!lite) vars["--rm-r"] = g.relief
        vars["--kx"] = g.mid.toFixed(4)
    }
    return (
        <div ref={root} className={cls} style={vars as React.CSSProperties} onPointerMove={fx ? move : undefined} onPointerLeave={fx ? leave : undefined}>
            <div className="rm__fr">
                <div className="rm__st">
                    <div className="rm__rot">
                        <Img a={a} alt={alt} />
                        {layers}
                    </div>
                </div>
                {fx && <span className="rm__gl" aria-hidden="true" />}
            </div>
            {labels && labels.length === 2 && <>
                <span className="rm__tag rm__tag--a">{labels[0]}</span>
                <span className="rm__tag rm__tag--b">{labels[1]}</span>
            </>}
        </div>
    )
}

// ——— MacroLens: a loupe with the designed edge ———
/** A round magnifier over a MacroImage of w × h px (place it inside the same positioned box): x, y = the point under the pointer
 *  (0–1); it shows the same picture (edge, copy, relief) zoom× larger. Decorative (aria-hidden): the box keeps its own label. */
export function MacroLens(props: { img: MacroImg; split?: MacroSplit | string; x: number; y: number; w: number; h: number; zoom?: number; d?: number; turn?: boolean }) {
    const { img, split, x, y, w, h, zoom = 3, d = 200, turn = true } = props
    const W = Math.max(1, w * zoom), H = Math.max(1, h * zoom)
    return (
        <span className="rm-lens" aria-hidden="true" style={{ left: pct(x), top: pct(y), width: d, height: d, margin: `${-d / 2}px 0 0 ${-d / 2}px` }}>
            <span className="rm-lens__in" style={{ width: W, transform: `translate3d(${(d / 2 - x * W).toFixed(1)}px,${(d / 2 - y * H).toFixed(1)}px,0)` }}>
                <MacroImage img={img} split={split} ratio={w / Math.max(1, h)} zoom={false} sheen={false} turn={turn} eager alt="" sizes={`${Math.round(W)}px`} />
            </span>
        </span>
    )
}

// ——— macroBake: the same picture in a canvas (for WebGL / canvas textures) ———
/** Draws `image` (the macro photo, any scale-down, loaded with crossOrigin="anonymous" if it must stay readable) with the designed edge,
 *  the primed copy and the relief into a new canvas; "tb" photos come out turned (back on the left) unless turn is false.
 *  Returns null for an unknown photo or without a 2D canvas (use the plain photo then). */
export function macroBake(src: string, image: HTMLImageElement | HTMLCanvasElement, turn: boolean = true): HTMLCanvasElement | null {
    const seam = RM_SEAMS[keyOf(src || "")]
    if (!seam || typeof document === "undefined") return null
    const W = (image as HTMLImageElement).naturalWidth || image.width, H = (image as HTMLImageElement).naturalHeight || image.height
    if (!W || !H) return null
    const tb = seam.s === "tb"
    const g = edgeGeo(keyOf(src), seam, false, dimsOf(src))
    const mk = (cw: number, ch: number): HTMLCanvasElement => { const c = document.createElement("canvas"); c.width = cw; c.height = ch; return c }
    const base = mk(W, H), ctx = base.getContext("2d")
    const cp = mk(W, H), c2 = cp.getContext("2d")
    if (!ctx || !c2) return null
    const A = tb ? H : W
    const XY = (u: number, p: number): [number, number] => (tb ? [u * W, p * H] : [p * W, u * H])
    ctx.drawImage(image, 0, 0, W, H)
    // the primed copy: moved by sh, light matched, faded out over FEATHER past the clean primer start
    const [s, t] = seam.sh
    const put = (tt: number) => c2.drawImage(image, tb ? -tt * W : -s * W, tb ? -s * H : -tt * H, W, H)
    if (Math.abs(t) > 0.0005) put(0)
    put(t)
    if (seam.ks < 0.996) { c2.globalCompositeOperation = "source-atop"; c2.fillStyle = `rgba(0,0,0,${(1 - seam.ks).toFixed(3)})`; c2.fillRect(0, 0, W, H) }
    else if (seam.ks > 1.004) { c2.globalCompositeOperation = "lighter"; c2.globalAlpha = seam.ks - 1; put(t); c2.globalAlpha = 1 }
    const b1 = Math.max(seam.a, seam.b) + seam.mp
    c2.globalCompositeOperation = "destination-in"
    const gr = tb ? c2.createLinearGradient(0, 0, 0, H) : c2.createLinearGradient(0, 0, W, 0)
    gr.addColorStop(clamp(b1, 0, 1), "rgba(0,0,0,1)"); gr.addColorStop(clamp(b1 + FEATHER, 0, 1), "rgba(0,0,0,0)")
    c2.fillStyle = gr; c2.fillRect(0, 0, W, H)
    // the edge
    const n = g.pts.length
    const ring: [number, number][] = [[-0.03, g.pts[0][1]], ...g.pts, [1.03, g.pts[n - 1][1]], [1.03, 2.3], [-0.03, 2.3]]
    const region = new Path2D(), edge = new Path2D()
    ring.forEach(([u, p], i) => { const [x, y] = XY(u, p); if (i) region.lineTo(x, y); else region.moveTo(x, y) })
    region.closePath()
    g.pts.forEach(([u, p], i) => { const [x, y] = XY(u, p); if (i) edge.lineTo(x, y); else edge.moveTo(x, y) })
    // contact shadow on the raw side (the region drawn far off-canvas, only its blurred shadow lands next to the edge)
    const sb = 0.0045 * A, off = 4 * Math.max(W, H)
    ctx.save()
    const rawSide = new Path2D()
    rawSide.rect(-10, -10, W + 20, H + 20)
    rawSide.addPath(region)
    ctx.clip(rawSide, "evenodd")
    ctx.shadowColor = seam.k ? "rgba(0,0,0,.2)" : "rgba(60,44,22,.11)"
    ctx.shadowBlur = 2 * sb
    ctx.shadowOffsetX = off - (tb ? 0 : 0.5 * sb)
    ctx.shadowOffsetY = tb ? -0.5 * sb : 0
    ctx.translate(-off, 0)
    ctx.fillStyle = "#000"
    ctx.fill(region)
    ctx.restore()
    // the primer, then its light rim
    ctx.save()
    ctx.clip(region)
    ctx.drawImage(cp, 0, 0)
    ctx.strokeStyle = seam.k ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.5)"
    ctx.lineWidth = 0.0024 * A
    ctx.stroke(edge)
    ctx.restore()
    if (!(turn && tb)) return base
    const out = mk(H, W), o = out.getContext("2d")
    if (!o) return base
    o.setTransform(0, -1, 1, 0, 0, W) // a quarter turn to the left: the back (top) ends up on the left, as in MacroImage
    o.drawImage(base, 0, 0)
    return out
}

// ——— MacroCompare ———
const Swap = () => (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <path d="M8 6l-5 5 5 5M14 6l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

type CompareProps = {
    img: MacroImg; split?: MacroSplit | string; ratio?: number; boxAr?: number; sizes?: string; labels?: [string, string] | string[];
    label?: string; intro?: boolean; className?: string
}
export function MacroCompare(props: CompareProps) {
    const seam: Seam | undefined = props.img.fit === "contain" ? undefined : RM_SEAMS[keyOf(props.img.src)]
    const ratio = Math.max(0.75, props.ratio || props.boxAr || 4 / 3)
    if (!seam) return <MacroImage img={props.img} split={props.split} ratio={ratio} sizes={props.sizes} labels={props.labels} className={props.className} />
    return <CompareInner {...props} seam={seam} ratio={ratio} />
}

type Drag = { id: number; mouse: boolean; x0: number; y0: number; d0: number; grab: number; left: number; w: number; on: boolean }
type Tween = { to: number; raf: number }

function CompareInner(props: CompareProps & { seam: Seam; ratio: number }) {
    const { img, seam, ratio, sizes = "(max-width: 809.98px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 64px), 680px", labels, intro = true, className = "" } = props
    const still = useIsStaticRenderer()
    const key = keyOf(img.src)
    const back = labels?.[0] || "Back", front = labels?.[1] || "Front"
    const label = props.label || `Compare: ${back} on the left, ${front} on the right`
    const split = seam.s
    const tb = split === "tb"
    const [w, h] = dimsOf(img.src)
    const g = edgeGeo(key, seam, false, [w, h])
    const car = tb ? h / w : w / h // the stage as seen ("tb" turned): back on the left, front on the right
    const cv = cover(car, ratio, tb, true)
    const a: ImgAttrs = { src: im(img.src, Math.round(1080 * cv.k)), srcSet: srcSet(img.src, 2048), sizes: scaleSizes(sizes, cv.k), decoding: "async", loading: "lazy" }
    const r0 = Math.min(seam.a, seam.b) - seam.mr // end of the clean raw side
    const b1 = Math.max(seam.a, seam.b) + seam.mp // start of the clean primed side
    const [rs, rt] = seam.rs, [ps, pt] = seam.sh
    // the back continues up to ~86 % of the frame, the front back to ~12 %: copies stacked at n × the matched shift (each one a strip)
    const nr = clamp(Math.ceil((0.86 + (g.maxP - g.mid) + 0.01 + RUB - r0) / rs), 1, 5)
    const np = clamp(Math.ceil((b1 - (0.12 - (g.mid - g.minP) - 0.01 - RUB)) / ps), 1, 5)
    const hi = Math.max(0, Math.min(r0 + nr * rs - 0.01 - RUB - g.maxP, 0.86 - g.mid))
    const lo = Math.min(0, Math.max(b1 - np * ps + 0.01 + RUB - g.minP, 0.12 - g.mid))
    const ks = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
    const root = React.useRef<HTMLElement>(null)
    const input = React.useRef<HTMLInputElement>(null)
    const de = React.useRef(0)
    const tw = React.useRef<Tween>({ to: 0, raf: 0 })
    const drag = React.useRef<Drag | null>(null)
    const meas = React.useRef<{ W: number; wa: number; wb: number } | null>(null)
    const raf = React.useRef(0)
    const toVal = (d: number) => Math.round((g.mid + d) * 1000)
    const vtext = (d: number) => { const p = Math.round((g.mid + d) * 100); return `${p}% back, ${100 - p}% front` }
    // past the range the edge follows with resistance (at most RUB further), like an iOS overscroll
    const rub = (d: number) => (d > hi ? hi + RUB * (1 - Math.exp(-(d - hi) / RUB)) : d < lo ? lo - RUB * (1 - Math.exp((d - lo) / RUB)) : d)
    /** the labels sit over the photo on a wide frame: measure them once per interaction, then fade a pill when the edge comes near it */
    const measure = () => {
        const el = root.current
        const cap = el?.querySelector(".rm__cap") as HTMLElement | null
        if (!el || !cap || getComputedStyle(cap).position !== "absolute" || cap.children.length < 2) { meas.current = null; return }
        const ta = cap.children[0] as HTMLElement, tb2 = cap.children[1] as HTMLElement
        meas.current = { W: cap.clientWidth, wa: Math.max(ta.offsetWidth, ta.scrollWidth), wb: Math.max(tb2.offsetWidth, tb2.scrollWidth) }
    }
    const apply = (d: number, free: boolean = false) => {
        const x = free ? clamp(d, lo - RUB, hi + RUB) : clamp(d, lo, hi)
        de.current = x
        const el = root.current
        if (el) {
            el.style.setProperty("--de", x.toFixed(4)); el.style.setProperty("--kx", (g.mid + x).toFixed(4))
            const m = meas.current
            if (m) {
                el.classList.toggle("rm--ha", (g.mid + x) * m.W < 32 + m.wa)
                el.classList.toggle("rm--hb", (1 - g.mid - x) * m.W < 32 + m.wb)
            }
        }
        const i = input.current
        if (i) { const c = clamp(x, lo, hi); i.value = String(toVal(c)); i.setAttribute("aria-valuetext", vtext(c)) }
    }
    const stop = () => { cancelAnimationFrame(tw.current.raf); tw.current.raf = 0 }
    /** one tween toward tw.to (the target may move while it runs: a drag that starts during a click-glide just retargets it) */
    const tweenTo = (to: number, D: number, ease: (t: number) => number = easeOut) => {
        stop()
        tw.current.to = to
        const from = de.current
        if (reduced() || Math.abs(to - from) < 1e-4) { apply(to, true); return }
        const t0 = performance.now()
        const step = (now: number) => {
            const t = Math.min(1, (now - t0) / D)
            apply(from + (tw.current.to - from) * ease(t), true)
            tw.current.raf = t < 1 ? requestAnimationFrame(step) : 0
        }
        tw.current.raf = requestAnimationFrame(step)
    }
    const settle = () => {
        if (tw.current.raf) { tw.current.to = clamp(tw.current.to, lo, hi); return }
        if (de.current > hi || de.current < lo) tweenTo(clamp(de.current, lo, hi), 360)
    }
    useReady(root, !still, img.src)
    useEnterOnce(root, intro && !still, () => apply(Math.min(hi, 0.14)), (el) => whenLoaded(el, () => {
        if (drag.current?.on || de.current === 0) return
        measure()
        tweenTo(0, 1500, easeInOut)
    }))
    React.useEffect(() => () => { stop(); cancelAnimationFrame(raf.current) }, [])
    const begin = (s: Drag, el: HTMLElement) => {
        s.on = true
        try { el.setPointerCapture(s.id) } catch { /* the pointer is already gone */ }
        root.current?.classList.add("rm--drag")
    }
    const down = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return
        const r = e.currentTarget.getBoundingClientRect()
        if (!r.width) return
        measure()
        const mouse = e.pointerType === "mouse"
        const s: Drag = { id: e.pointerId, mouse, x0: e.clientX, y0: e.clientY, d0: de.current, grab: 0, left: r.left, w: r.width, on: false }
        drag.current = s
        if (!mouse) return // touch / pen: nothing moves until the finger clearly goes sideways (a vertical swipe stays a page scroll)
        const off = e.clientX - (r.left + (g.mid + de.current) * r.width)
        begin(s, e.currentTarget)
        if (Math.abs(off) <= 30) { s.grab = off / r.width; stop() } // grabbed the knob: it stays under the pointer where it was taken
        else tweenTo(clamp((e.clientX - r.left) / r.width - g.mid, lo, hi), 280) // a click elsewhere: the edge glides there
    }
    const move = (e: React.PointerEvent<HTMLDivElement>) => {
        const s = drag.current
        if (!s || s.id !== e.pointerId) return
        if (!s.on) {
            const dx = e.clientX - s.x0, dy = e.clientY - s.y0
            if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) { drag.current = null; return }
            if (Math.abs(dx) <= 8) return
            stop(); s.d0 = de.current; s.x0 = e.clientX
            begin(s, e.currentTarget)
        }
        const x = e.clientX
        cancelAnimationFrame(raf.current)
        raf.current = requestAnimationFrame(() => {
            const d = rub(s.mouse ? (x - s.left) / s.w - g.mid - s.grab : s.d0 + (x - s.x0) / s.w)
            if (tw.current.raf) tw.current.to = d
            else apply(d, true)
        })
    }
    // (a touch pointer starts captured by the child under the finger; moving the capture to the frame fires a bubbling
    //  lostpointercapture from that child, so only the frame's own loss ends a drag)
    const end = (e: React.PointerEvent<HTMLDivElement>) => {
        const s = drag.current
        if (!s || s.id !== e.pointerId) return
        drag.current = null
        cancelAnimationFrame(raf.current)
        root.current?.classList.remove("rm--drag")
        if (s.on) settle()
    }
    const vars = { "--box": String(ratio), "--car": String(car), "--tone": tone(img.src) || "#E9E6DF", "--rm-m": g.mask, "--rm-r": g.relief, "--de": "0", "--kx": g.mid.toFixed(4) } as React.CSSProperties
    return (
        <figure ref={root} className={`rm rm--${split} rm--cmp${tb ? " rm--turn" : ""}${seam.k ? " rm--dark" : ""} ${className}`.trim()} style={vars}>
            <div className="rm__box">
                <div className="rm__fr" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={(e) => { if (e.target === e.currentTarget) end(e) }}>
                    <div className="rm__st">
                        <div className="rm__rot">
                            <Img a={a} />
                            {/* the back continues past the seam: strips moved by 1×, 2×… the matched shift, each fading in over clean raw */}
                            {ks(nr).map((n) => {
                                const c = r0 + (n - 1) * rs
                                return <Band key={"r" + n} a={a} tb={tb} from={c - FEATHER} to={c + rs + (n < nr ? 0.002 : 0)} s={-n * rs} t={n * rt} fade="in" flat={[c, seam.krs, c + rs, 1]} hid={cv.hid} />
                            })}
                            {/* the front: the photo itself where it is clean, matched strips toward the edge (the mask slides, they never repaint) */}
                            <div className="rm__l rm__pri">
                                <div className="rm__l rm__ct">
                                    <Band a={a} tb={tb} from={b1 - 0.004} to={1} />
                                    {ks(np).map((n) => {
                                        const b = b1 - (n - 1) * ps
                                        return <Band key={"p" + n} a={a} tb={tb} from={b - ps} to={b + FEATHER} s={n * ps} t={n * pt} fade="out" flat={[b - ps, 1, b, seam.ks]} hid={cv.hid} />
                                    })}
                                </div>
                            </div>
                            <div className="rm__l rm__rf" />
                        </div>
                    </div>
                    <input ref={input} className="rm__in" type="range" min={toVal(lo)} max={toVal(hi)} step={10} defaultValue={toVal(0)}
                        aria-label={label} aria-valuetext={vtext(0)} onFocus={measure}
                        onChange={(e) => { stop(); apply(+e.currentTarget.value / 1000 - g.mid) }} />
                    <span className="rm__knob" aria-hidden="true"><span className="rm__kn"><Swap /></span></span>
                </div>
            </div>
            <figcaption className="rm__cap">
                <span className="rm__tag rm__tag--a">{back}</span>
                <span className="rm__tag rm__tag--b">{front}</span>
            </figcaption>
        </figure>
    )
}
