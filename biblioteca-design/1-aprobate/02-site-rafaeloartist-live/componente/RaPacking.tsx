import * as React from "react"
import { useIsStaticRenderer } from "framer"

// Ambalarea pânzelor pe șasiu — bloc cu animația cutiei de carton și a paletului EUR (Rafael, 30.10.2026: „la partea de cutii să fie
// animație și cum ajung toate pe un europalet”).
// Faptele: seo/fapte-firma.md F-28 (fiecare pânză ambalată separat; cutii de 10 sau 20 de bucăți după dimensiune; cutiile cu pânze mari sub 20 kg)
// și F-27 (cod EAN pe fiecare cutie și pe fiecare palet). Pragul 10 ↔ 20 NU e comunicat, deci nu apare. Nu spunem că orice comandă pleacă pe
// palet, nici câte cutii intră pe un palet: desenul arată doar un palet încărcat, fără cifre.
// Desen vectorial, NU fotografie și NU randare 3D: geometria e calculată din dimensiuni reale (mm) și proiectată oblic.
//   Paletul EUR: 1200 × 800 × 144 mm — 5 scânduri sus, 3 traverse, 9 calupuri, 3 scânduri jos. Fără marcaje (EPAL/EUR sunt mărci).
//   Cutia: 600 × 400 × 300 mm (4 pe un strat, 3 straturi), clape de 200 mm, bandă pe îmbinarea clapelor lungi.
// Materiale (critica 1, 31.10): contur kraft închis subțire (nu negru), lumină pe muchiile de sus, ondularea cartonului abia vizibilă,
// umbră de contact (AO) sub fiecare strat, pânzele cu țesătură, folie lucioasă și muchie caldă. Fără linie de podea: doar umbre și o „baltă” de lumină.
// Secvența (o singură dată, ~7,8 s, la intrarea în ecran — IntersectionObserver; `animation-timeline` nu merge pe site-ul publicat):
//   1. prim-plan pe cutia deschisă: pânzele învelite intră de sus în cadru, clapele se pliază (geometrie 3D reală, JS pe ceasul animației CSS
//      a camerei — un singur ceas), banda, eticheta EAN și o scanare;
//   2. „camera” se retrage și urmărește cutia, care se ridică și trece pe palet în arc (X și Y separate); umbra o urmează pe podea, apoi pe punte;
//   3. celelalte cutii intră de sus în cadru și se așază în straturi; 4. eticheta EAN a paletului și o scanare. După final nu mai rulează nimic.
// Camera = transform CSS pe <svg> (strat compus, fără redesenarea scenei la fiecare cadru). În starea armată svg-ul are 184 % (scara maximă a camerei)
// și e micșorat la 1/1,84 în cadrul final, ca prim-planul să rămână clar. Fără JS, în editorul Framer (useIsStaticRenderer) sau la „reduced motion”:
// direct cadrul final (svg la 100 %, fără transform). Doar transform/opacitate în CSS. Pânzele (țesătura = model SVG, scump la rasterizare)
// se ascund imediat ce cutia e închisă (2,3 s): după aceea nu mai costă nimic. Măsurat (perf/fps/cpu.mjs, CPU ×4, DPR 2): ~1 % cadre peste 34 ms.
// Culorile de carton/lemn sunt culori de ilustrație, doar în acest desen (design/tokens.json → illustration).
// Fără text în desen. Cutiile coboară drept pe locul lor (nu trec prin vecine).
// Așezare: > 1100 px text + fapte în stânga, cartela desenului în dreapta, întinsă pe toată înălțimea coloanei de text; 1100–810 titlul sus, apoi
// desenul (7fr) lângă fapte (o coloană), cartela cât faptele; < 810 totul pe o coloană. Capturi: design/lucru/packing/fix1.

const KRAFT = "#D2B07E", KRAFT_D = "#B48E5C", KRAFT_IN = "#9C7748"
// nuanțe derivate din cele trei culori kraft (amestec cu alb / cu hârtia #F4F0E8 / umbrire), doar pentru volum
const KRAFT_T = "#DBC098" // capacul, luminat de sus
const KRAFT_F2 = "#C9A672" // baza feței din față (gradient)
const KRAFT_LN = "#5A4529" // conturul: #9C7748 întunecat (nu negru)
const TAPE = "#B98F57", TAPE_S = "#9C7442"
const WOOD_T = "#E8D9C0", WOOD_F = "#E0CAA8", WOOD_S = "#D2B78D", GRAIN = "#C4A77C", WOOD_LN = "#B39466"
const LABEL = "#FFFFFF", LABEL_LN = "#CFC7B8"
const SHADE = "#3A2E20"
const CANVAS = "#F4F0E8" // pânza grunduită (= hârtia din paletă)

const FACTS: [string, string][] = [
    ["Packed one by one", "Every canvas is wrapped separately."],
    ["10 or 20 per box", "Boxed 10 or 20 to a carton, depending on the size."],
    ["Under 20 kg", "Boxes of large canvases stay under 20 kg, easy to carry, ship and store."],
    ["EAN on every box", "An EAN code on every box and every pallet."],
]

// ——— proiecția: X (mm, spre dreapta), Y (mm, în sus), Z (mm, adâncime, spre spate) → punct în cadrul final 640 × 440 (viewBox-ul are în plus o margine de aer)
const K = 0.3, A = 0.105, B = 0.063 // 1 mm = 0,3 unități; adâncimea: 0,105 la dreapta și 0,063 în sus pe mm (panta 0,6)
const OX = 98, OY = 400 // colțul din față-stânga-jos al paletului (cadrul final centrat)
const VB = { x: -40, y: -27.5, w: 720, h: 495 }
type P3 = [number, number, number]
const r1 = (n: number): string => String(Math.round(n * 10) / 10)
const sx = (X: number, Z: number): number => OX + K * X + A * Z
const sy = (Y: number, Z: number): number => OY - K * Y - B * Z
const pt = (p: P3): string => `${r1(sx(p[0], p[2]))} ${r1(sy(p[1], p[2]))}`
const poly = (ps: P3[]): string => "M" + ps.map(pt).join(" L") + " Z"
const line = (a: P3, b: P3): string => `M${pt(a)} L${pt(b)}`

type Cu = { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }
const cu = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Cu => ({ x0, x1, y0, y1, z0, z1 })
const fFront = (c: Cu): string => poly([[c.x0, c.y0, c.z0], [c.x1, c.y0, c.z0], [c.x1, c.y1, c.z0], [c.x0, c.y1, c.z0]])
const fTop = (c: Cu): string => poly([[c.x0, c.y1, c.z0], [c.x1, c.y1, c.z0], [c.x1, c.y1, c.z1], [c.x0, c.y1, c.z1]])
const fRight = (c: Cu): string => poly([[c.x1, c.y0, c.z0], [c.x1, c.y0, c.z1], [c.x1, c.y1, c.z1], [c.x1, c.y1, c.z0]])
const fSil = (c: Cu): string => poly([[c.x0, c.y0, c.z0], [c.x1, c.y0, c.z0], [c.x1, c.y0, c.z1], [c.x1, c.y1, c.z1], [c.x0, c.y1, c.z1], [c.x0, c.y1, c.z0]])
// muchii: silueta + muchia verticală din față-dreapta (închise); muchiile de sus din față și din dreapta prind lumina (deschise)
const boxEdges = (c: Cu): string => fSil(c) + " " + line([c.x1, c.y0, c.z0], [c.x1, c.y1, c.z0])
const boxHi = (c: Cu): string => line([c.x0 + 4, c.y1, c.z0], [c.x1, c.y1, c.z0]) + " " + line([c.x1, c.y1, c.z0], [c.x1, c.y1, c.z1 - 4])

const EDGE = { stroke: KRAFT_LN, strokeWidth: 0.7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const }
const HI = { stroke: "#FFFFFF", strokeOpacity: 0.5, strokeWidth: 0.8, strokeLinecap: "round" as const, fill: "none" }
const cssv = (o: object): React.CSSProperties => o as React.CSSProperties

// umbră de contact: elipsă cu gradient radial, întinsă pe amprenta (X × Z) de la înălțimea Y — fără filtre (ieftin la desenare)
function Shadow({ x0, x1, z0, z1, y, k = 1, id = "rp-sh" }: { x0: number; x1: number; z0: number; z1: number; y: number; k?: number; id?: string }) {
    const hw = ((x1 - x0) / 2) * k, hd = ((z1 - z0) / 2) * k
    const cx = sx((x0 + x1) / 2, (z0 + z1) / 2), cy = sy(y, (z0 + z1) / 2)
    return <ellipse cx="0" cy="0" rx="1" ry="1" fill={`url(#${id})`} transform={`matrix(${r1(K * hw)} 0 ${r1(A * hd)} ${r1(-B * hd)} ${r1(cx)} ${r1(cy)})`} />
}

// umbra de contact (AO) sub un strat așezat pe altul: trei benzi tot mai slabe, pe fața din față și/sau pe cea din dreapta a stratului de dedesubt
const AO_BANDS: [number, number][] = [[0, 0.16], [7, 0.09], [14, 0.04]]
function aoFront(x0: number, x1: number, y: number, z: number): React.ReactNode[] {
    return AO_BANDS.map(([o, a]) => <path key={"f" + o} d={fFront(cu(x0, x1, y - o - 7, y - o, z, z))} fill={SHADE} fillOpacity={a} />)
}
function aoRight(x: number, y: number, z0: number, z1: number): React.ReactNode[] {
    return AO_BANDS.map(([o, a]) => <path key={"r" + o} d={fRight(cu(x, x, y - o - 7, y - o, z0, z1))} fill={SHADE} fillOpacity={a} />)
}

// ——— paletul EUR 1200 × 800 × 144 mm. Piesele care nu se suprapun în desen sunt unite într-o singură cale pe culoare (mai puține noduri).
const COLS: [number, number][] = [[0, 145], [527.5, 672.5], [1055, 1200]] // calupuri și traverse, pe lungime
const ROWS: [number, number][] = [[700, 800], [327.5, 472.5], [0, 100]] // calupuri și scânduri de jos, din spate în față
const DECK: [number, number][] = [[655, 800], [513.75, 613.75], [327.5, 472.5], [186.25, 286.25], [0, 145]] // 3 × 145 + 2 × 100 mm, din spate în față
type PalGroup = { parts: Cu[]; top: boolean }
const PAL: PalGroup[] = [
    { parts: ROWS.map(([z0, z1]) => cu(0, 1200, 0, 22, z0, z1)), top: true }, // 3 scânduri jos
    ...ROWS.map(([z0, z1]): PalGroup => ({ parts: COLS.map(([x0, x1]) => cu(x0, x1, 22, 100, z0, z1)), top: false })), // calupuri, pe rânduri (capacul lor e sub traverse)
    { parts: COLS.map(([x0, x1]) => cu(x0, x1, 100, 122, 0, 800)), top: true }, // 3 traverse
    ...DECK.map(([z0, z1]): PalGroup => ({ parts: [cu(0, 1200, 122, 144, z0, z1)], top: true })), // 5 scânduri sus
]
const PAL_GRAIN = [
    line([40, 136, 0], [520, 136, 0]), line([610, 131, 0], [1150, 131, 0]), line([180, 128, 0], [430, 128, 0]),
    line([60, 8, 0], [380, 8, 0]), line([700, 14, 0], [1120, 14, 0]),
    line([30, 144, 48], [610, 144, 48]), line([700, 144, 96], [1170, 144, 96]), line([90, 144, 230], [540, 144, 230]),
].join(" ")

function Pallet() {
    const st = { stroke: WOOD_LN, strokeWidth: 0.5, strokeLinejoin: "round" as const }
    return (
        <g>
            {/* golul de sub punte: umbra văzută prin deschiderile pentru furcă și printre scânduri */}
            <path d={fSil(cu(0, 1200, 0, 122, 0, 800))} fill="url(#rp-void)" />
            {PAL.map((g, i) => (
                <React.Fragment key={i}>
                    {g.top && <path d={g.parts.map(fTop).join(" ")} fill={WOOD_T} {...st} />}
                    <path d={g.parts.map(fRight).join(" ")} fill={WOOD_S} {...st} />
                    <path d={g.parts.map(fFront).join(" ")} fill={WOOD_F} {...st} />
                </React.Fragment>
            ))}
            <path d={PAL_GRAIN} stroke={GRAIN} strokeWidth=".5" strokeLinecap="round" fill="none" />
        </g>
    )
}

// codul de bare: lățimi fixe (desen, nu un cod real)
const BARS = [2, 1, 1, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 1, 2, 1, 3, 1, 2, 1, 1, 2]

// seed: alt cod pe fiecare cutie (șirul rotit cu un număr par de poziții, ca barele să rămână bare)
function Barcode({ x, y, w, h, anim, seed = 0 }: { x: number; y: number; w: number; h: number; anim?: boolean; seed?: number }) {
    const total = BARS.reduce((a, b) => a + b, 0) * 2
    const k = w / total
    const rot = (seed * 6) % BARS.length
    const bars = BARS.slice(rot).concat(BARS.slice(0, rot))
    let cx = x
    const out: React.ReactNode[] = []
    let d = ""
    bars.forEach((b, i) => {
        // cele animate (cutia din prim-plan) rămân bare separate; celelalte = o singură cale
        if (i % 2 === 0 && anim) out.push(<rect key={i} className="rp-bar" style={cssv({ "--i": i })} x={r1(cx)} y={r1(y)} width={r1(b * k * 1.6)} height={r1(h)} fill="var(--ink)" />)
        else if (i % 2 === 0) d += `M${r1(cx)} ${r1(y)}h${r1(b * k * 1.6)}v${r1(h)}h${r1(-b * k * 1.6)}Z`
        cx += b * k * 2
    })
    return anim ? <g>{out}</g> : <path d={d} fill="var(--ink)" />
}

// ——— cutia închisă (600 × 400 × 300 mm), cu banda pe îmbinare și eticheta EAN (120 × 72 mm) pe față, jos-dreapta
const BW = 600, BD = 400, BH = 300
const LW = 36, LH = 21.6 // eticheta, în unități
function BoxLabel({ x, y, z, anim, seed = 0 }: { x: number; y: number; z: number; anim?: boolean; seed?: number }) {
    const lx = sx(x + 440, z), ly = sy(y + 102, z)
    return (
        <g className={anim ? "rp-lab" : undefined}>
            <rect x={r1(lx)} y={r1(ly)} width={LW} height={LH} rx="1.2" fill={LABEL} stroke={LABEL_LN} strokeWidth=".5" />
            <Barcode x={lx + 4} y={ly + 3.4} w={28} h={11.2} anim={anim} seed={seed} />
            <path d={`M${r1(lx + 4)} ${r1(ly + 17.7)}h28`} stroke="var(--ink2)" strokeWidth="1.2" strokeDasharray="1.9 1" />
            {anim && <rect className="rp-scan" x={r1(lx + 2.4)} y={r1(ly + 2)} width="1.4" height="17.6" rx=".7" fill="var(--acc)" />}
        </g>
    )
}
const tapeTop = (x: number, y: number, z: number): string => poly([[x, y + BH, z + 176], [x + BW, y + BH, z + 176], [x + BW, y + BH, z + 224], [x, y + BH, z + 224]])
const tapeSide = (x: number, y: number, z: number): string => poly([[x + BW, y + BH, z + 176], [x + BW, y + BH, z + 224], [x + BW, y + BH - 70, z + 224], [x + BW, y + BH - 70, z + 176]])
const tapeHi = (x: number, y: number, z: number): string => line([x + 6, y + BH, z + 206], [x + BW - 6, y + BH, z + 206])

// l = stratul (0 jos): fețele stratului de jos sunt puțin mai închise (lumina vine de sus) — vezi gradientele rp-kf0…2 / rp-ks0…2
function Box({ x, y, z, l, seed }: { x: number; y: number; z: number; l: number; seed: number }) {
    const c = cu(x, x + BW, y, y + BH, z, z + BD)
    return (
        <>
            <path d={fRight(c)} fill={`url(#rp-ks${l})`} />
            <path d={fTop(c)} fill={KRAFT_T} />
            <path d={tapeTop(x, y, z)} fill={TAPE} />
            <path d={tapeSide(x, y, z)} fill={TAPE_S} />
            <path d={fFront(c)} fill={`url(#rp-kf${l})`} />
            <path d={fFront(c) + " " + fRight(c)} fill="url(#rp-fl)" />
            <path d={boxHi(c) + " " + tapeHi(x, y, z)} {...HI} />
            <path d={boxEdges(c)} fill="none" {...EDGE} />
            <BoxLabel x={x} y={y} z={z} seed={seed} />
        </>
    )
}

// ——— cutia din prim-plan: deschisă, cu clapele (200 mm) care se pliază în 3D
const HY = 144, HT = HY + BH // cutia stă pe palet (y = 144 mm); capătul de sus al pereților
type FlapDef = { a: P3; b: P3; dir: P3; open: number; mid: string; far: string; t0: number; t1: number; swap: boolean }
const hex = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function mix(a: string, b: string, t: number): string {
    const x = hex(a), y = hex(b)
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, "0")).join("")
}
// swap: clapa e în spatele pânzelor cât stă deschisă (> 90°) și deasupra lor când se închide — două copii în desen, JS o arată pe cea potrivită
// clapa din față atârnă la 214°: în umbra ei proprie, deci mai închisă decât fața din față (critica 1)
const FLAPS: FlapDef[] = [
    { a: [0, HT, 0], b: [0, HT, BD], dir: [1, 0, 0], open: 116, mid: KRAFT_D, far: KRAFT_D, t0: 1.36, t1: 1.72, swap: true }, // stânga (scurtă)
    { a: [BW, HT, 0], b: [BW, HT, BD], dir: [-1, 0, 0], open: 116, mid: KRAFT_D, far: KRAFT_D, t0: 1.42, t1: 1.78, swap: false }, // dreapta (scurtă)
    { a: [0, HT, BD], b: [BW, HT, BD], dir: [0, 0, -1], open: 106, mid: KRAFT_F2, far: KRAFT_F2, t0: 1.62, t1: 2.0, swap: true }, // spate (lungă)
    { a: [0, HT, 0], b: [BW, HT, 0], dir: [0, 0, 1], open: 214, mid: KRAFT, far: mix(KRAFT_F2, KRAFT_D, 0.5), t0: 1.8, t1: 2.26, swap: false }, // față (lungă)
]
function flapD(f: FlapDef, deg: number): string {
    const t = (deg * Math.PI) / 180, c = Math.cos(t) * 200, s = Math.sin(t) * 200
    const add = (p: P3): P3 => [p[0] + f.dir[0] * c, p[1] + s, p[2] + f.dir[2] * c]
    return poly([f.a, f.b, add(f.b), add(f.a)])
}
const flapFill = (f: FlapDef, deg: number): string => (deg <= 90 ? mix(KRAFT_T, f.mid, deg / 90) : mix(f.mid, f.far, (deg - 90) / (f.open - 90)))
type FlapRefs = { open: (SVGPathElement | null)[]; shut: (SVGPathElement | null)[]; shade: SVGPathElement | null }
const ease = (p: number): number => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
/** Pune clapele la momentul t (s de la pornirea camerei; t < 0 = deschise). Întoarce true cât mai e ceva de mișcat. */
function setFlaps(r: FlapRefs, t: number): boolean {
    let busy = false
    FLAPS.forEach((f, i) => {
        const p = t < 0 ? 0 : Math.max(0, Math.min(1, (t - f.t0) / (f.t1 - f.t0)))
        if (p < 1) busy = true
        const deg = f.open * (1 - ease(p)), d = flapD(f, deg), fill = flapFill(f, deg)
        const shut = r.shut[i], open = r.open[i]
        if (shut) { shut.setAttribute("d", d); shut.setAttribute("fill", fill); shut.style.visibility = f.swap && deg > 90 ? "hidden" : "visible" }
        if (open) { open.setAttribute("d", d); open.setAttribute("fill", fill); open.style.visibility = deg > 90 ? "visible" : "hidden" }
        // umbra clapei din față pe peretele din față, cât atârnă
        if (i === 3 && r.shade) r.shade.style.opacity = String(Math.round(Math.max(0, Math.min(1, (deg - 120) / 94)) * 100) / 100)
    })
    return busy
}

// o pânză pe șasiu, învelită separat: fața mare cu țesătura (urzeală și bătătură, „peste-sub”), folia ca un luciu alb,
// muchia de sus (pânza întinsă pe șipcă) caldă, muchia din față mai închisă
function CanvasPiece({ i }: { i: number }) {
    const x = 35 + i * 56, c = cu(x, x + 26, HY, HY + 290, 25, 375)
    return (
        <g className="rp-cv" style={cssv({ "--i": i })}>
            <path d={fRight(c)} fill={CANVAS} />
            <path d={fRight(c)} fill="url(#rp-weave)" />
            <path d={fRight(c)} fill="url(#rp-film)" />
            <path d={fTop(c)} fill="url(#rp-cvt)" />
            <path d={fFront(c)} fill="#E4DCCC" />
            <path d={fSil(c)} fill="none" stroke={LABEL_LN} strokeOpacity=".6" strokeWidth=".45" strokeLinejoin="round" />
        </g>
    )
}

function HeroBox({ fl }: { fl: React.MutableRefObject<FlapRefs> }) {
    const c = cu(0, BW, HY, HT, 0, BD)
    const set = (k: "open" | "shut", i: number) => (el: SVGPathElement | null) => { fl.current[k][i] = el }
    const shut = (i: number) => <path ref={set("shut", i)} className="rp-fp" d={flapD(FLAPS[i], 0)} fill={KRAFT_T} {...EDGE} />
    return (
        <g className="rp-hx">
            <g className="rp-hero">
                {/* gura cutiei: interiorul și, cât stă deschisă, clapele din spate și din stânga */}
                <path d={fTop(c)} fill="url(#rp-in)" {...EDGE} />
                <path ref={set("open", 0)} className="rp-fp" d={flapD(FLAPS[0], 0)} fill={KRAFT_T} visibility="hidden" {...EDGE} />
                <path ref={set("open", 2)} className="rp-fp" d={flapD(FLAPS[2], 0)} fill={KRAFT_T} visibility="hidden" {...EDGE} />
                {Array.from({ length: 10 }, (_, i) => <CanvasPiece key={i} i={i} />)}
                <path d={fRight(c)} fill="url(#rp-ks0)" />
                <path d={fFront(c)} fill="url(#rp-kf0)" />
                <path d={fFront(c) + " " + fRight(c)} fill="url(#rp-fl)" />
                {/* conturul pereților cât e deschisă (sub clapa din față care atârnă); la închidere îl înlocuiește conturul cutiei închise */}
                <path className="rp-wo" d={fFront(c) + " " + fRight(c)} fill="none" {...EDGE} />
                <path ref={(el) => { fl.current.shade = el }} d={fFront(cu(0, BW, HT - 60, HT, 0, 0))} fill="url(#rp-fsh)" opacity="0" />
                {/* clapele închise: întâi cele scurte, apoi cele lungi peste ele */}
                {shut(0)}{shut(1)}{shut(2)}{shut(3)}
                <g className="rp-hl">
                    <path d={boxHi(c)} {...HI} />
                    <path d={boxEdges(c)} fill="none" {...EDGE} />
                </g>
                <path className="rp-tape" d={tapeTop(0, HY, 0)} fill={TAPE} />
                <path className="rp-tape" d={tapeHi(0, HY, 0)} {...HI} />
                <path className="rp-tape-s" d={tapeSide(0, HY, 0)} fill={TAPE_S} />
                <BoxLabel x={0} y={HY} z={0} anim />
            </g>
        </g>
    )
}

// ——— eticheta paletului: pe latura din dreapta a încărcăturii (planul Y–Z), desenată în mm și proiectată cu o matrice
function PalletLabel() {
    const X = 2 * BW, Y = HY + BH + 260, Z = 70 // colțul de sus-față al etichetei (260 × 170 mm)
    const m = `matrix(${A} ${-B} 0 ${K} ${r1(sx(X, Z))} ${r1(sy(Y, Z))})`
    const total = BARS.reduce((a, b) => a + b, 0) * 2, k = 216 / total
    let u = 22
    const bars: React.ReactNode[] = []
    BARS.forEach((b, i) => { if (i % 2 === 0) bars.push(<rect key={i} x={r1(u)} y="66" width={r1(b * k * 1.6)} height="72" fill="var(--ink)" />); u += b * k * 2 })
    return (
        <g className="rp-pl">
            <g transform={m}>
                <rect x="10" y="8" width="260" height="170" rx="10" fill={SHADE} fillOpacity=".16" />
                <rect x="0" y="0" width="260" height="170" rx="10" fill={LABEL} stroke={LABEL_LN} strokeWidth="2" />
                <rect x="22" y="20" width="130" height="10" rx="5" fill="var(--ink)" />
                <rect x="22" y="40" width="88" height="8" rx="4" fill="var(--ink2)" fillOpacity=".6" />
                {bars}
                <rect x="22" y="148" width="216" height="8" rx="4" fill="var(--ink2)" fillOpacity=".45" />
                <rect className="rp-pscan" x="14" y="56" width="12" height="92" rx="6" fill="var(--acc)" />
            </g>
        </g>
    )
}

// ——— „camera”: prim-plan pe cutia de la masa de ambalare → plan larg pe palet → apropiere lentă până la cadrul final.
// cam(s, cx, cy): punctul (cx, cy) al scenei ajunge în centrul cadrului (320, 220), cu scara s. Transformul e pe <svg> (184 %), deci în procente
// din cutia lui și cu scara împărțită la S_MAX; în cadrul final (s = 1) svg-ul are exact mărimea cartelei.
const S_MAX = 1.84
const p5 = (n: number): string => String(Math.round(n * 1e5) / 1e5)
function cam(s: number, cx: number, cy: number): string {
    const tx = 320 - s * cx + (s - 1) * VB.x, ty = 220 - s * cy + (s - 1) * VB.y
    return `translate(${p5((tx / (VB.w * S_MAX)) * 100)}%,${p5((ty / (VB.h * S_MAX)) * 100)}%) scale(${p5(s / S_MAX)})`
}
const ST_X = -1200 // masa de ambalare: 1200 mm la stânga paletului, pe podea
const ST = { dx: K * ST_X, dy: K * HY } // deplasarea cutiei (unități) față de locul ei pe palet
const CLOSE = { x: OX + ST.dx + 111, y: 300, y2: 322 } // y2: camera coboară puțin cât se închide cutia (cutia închisă e mai joasă)
const DROPS: [number, number, number][] = [ // [coloană, rând (0 = față, 1 = spate), strat] — ordinea în care sosesc
    [0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 1, 1], [1, 1, 1], [0, 0, 1], [1, 0, 1], [0, 1, 2], [1, 1, 2], [0, 0, 2], [1, 0, 2],
]
const DROP0 = 4.55, DROP_STEP = 0.16
const LIT: [number, number][] = [[0.05, 0.1], [0.025, 0.055], [0, 0.02]] // umbrirea fețelor pe straturi (sus, jos), spre palet mai închis
const CAM_T = 7.8 // s; prim-plan până la 3,55 s, retragere până la 5,05 s, apoi apropiere lentă
const pct = (t: number): string => `${Math.round((t / CAM_T) * 1000) / 10}%`

const RP_CSS = `
.rp{background:var(--paper)}
.rp-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);grid-template-areas:"head fig" "facts fig";gap:48px 64px;align-items:center}
.rp-head{grid-area:head;align-self:end}
.rp-head .ra-lead{text-wrap:pretty}
.rp-fig{grid-area:fig;align-self:stretch;display:grid;place-items:center;margin:0;min-width:0;position:relative;border-radius:24px;overflow:hidden;isolation:isolate;
 background:var(--bg);background:radial-gradient(ellipse 78% 72% at 50% 36%,var(--bg) 0%,color-mix(in srgb,var(--bg) 62%,var(--paper)) 55%,color-mix(in srgb,var(--bg) 34%,var(--paper)) 100%)}
.rp-st{position:relative;width:100%;aspect-ratio:720/495}
.rp-st>svg{display:block;width:100%;height:auto;overflow:visible}
.rp-facts{grid-area:facts;align-self:start;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 32px}
.rp-facts div{display:grid;gap:4px;align-content:start;padding-top:16px;border-top:1px solid var(--paper-line)}
.rp-facts dt{font-weight:600}
.rp-facts dd{color:var(--ink2);text-wrap:pretty}
.rp-tape,.rp-tape-s,.rp-bar,.rp-pl{transform-box:fill-box}
.rp-tape{transform-origin:0 50%}
.rp-tape-s{transform-origin:50% 0}
.rp-bar{transform-origin:50% 100%}
.rp-pl{transform-origin:50% 50%}
.rp-scan,.rp-pscan,.rp-shs,.rp-shm,.rp-wo{opacity:0}
.rp-cv{visibility:hidden}
.rp-fp{stroke-opacity:0}
@container (max-width:1100px){.rp-grid{grid-template-columns:minmax(0,7fr) minmax(0,5fr);grid-template-areas:"head head" "fig facts";gap:48px 40px}.rp-head{max-width:640px}.rp-facts{align-self:center;grid-template-columns:minmax(0,1fr);gap:16px}}
@container (max-width:809.98px){.rp-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "fig" "facts";gap:32px}.rp-facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}}
@container (max-width:560px){.rp-facts{grid-template-columns:minmax(0,1fr);gap:16px}}
@media (prefers-reduced-motion:no-preference){
 .rp-arm .rp-st>svg{position:absolute;left:0;top:0;width:${Math.round(S_MAX * 100)}%;max-width:none;transform-origin:0 0;transform:${cam(1.74, CLOSE.x, CLOSE.y)}}
 .rp-arm .rp-hx,.rp-arm .rp-shx,.rp-arm .rp-hsx{transform:translateX(${r1(ST.dx)}px)}
 .rp-arm .rp-hero{transform:translateY(${r1(ST.dy)}px)}
 .rp-arm .rp-shs,.rp-arm .rp-shm,.rp-arm .rp-wo{opacity:1}
 .rp-arm .rp-fp{stroke-opacity:1}
 .rp-arm .rp-hl,.rp-arm .rp-hs,.rp-arm .rp-hs2,.rp-arm .rp-bs{opacity:0}
 .rp-arm .rp-cv{transform:translateY(-330px);visibility:visible}
 .rp-arm .rp-tape{transform:scaleX(0)}
 .rp-arm .rp-tape-s{transform:scaleY(0)}
 .rp-arm .rp-lab{opacity:0;transform:translateY(4px)}
 .rp-arm .rp-bar{transform:scaleY(0)}
 .rp-arm .rp-bx{transform:translateY(var(--h))}
 .rp-arm .rp-pl{opacity:0;transform:scale(.86)}
 .rp-go .rp-st>svg{animation:rp-cam ${CAM_T}s linear both;will-change:transform}
 .rp-done .rp-st>svg{will-change:auto}
 .rp-go .rp-cv{animation:rp-cv .62s calc(.15s + var(--i) * 75ms) both;visibility:hidden;transition:visibility 0s linear 2.3s}
 .rp-go .rp-wo{opacity:0;transition:opacity .3s linear 2.24s}
 .rp-go .rp-fp{stroke-opacity:0;transition:stroke-opacity .3s linear 2.24s}
 .rp-go .rp-hl{opacity:1;transition:opacity .3s linear 2.24s}
 .rp-go .rp-tape{transform:none;transition:transform .32s cubic-bezier(.45,0,.2,1) 2.22s}
 .rp-go .rp-tape-s{transform:none;transition:transform .16s cubic-bezier(.2,.7,.2,1) 2.5s}
 .rp-go .rp-lab{opacity:1;transform:none;transition:transform .34s cubic-bezier(.2,.7,.2,1) 2.56s,opacity .22s linear 2.56s}
 .rp-go .rp-bar{transform:none;transition:transform .28s cubic-bezier(.2,.7,.2,1) calc(2.62s + var(--i) * 12ms)}
 .rp-go .rp-scan{animation:rp-scan .44s cubic-bezier(.45,0,.55,1) 3.12s 1 both}
 .rp-go .rp-hero{animation:rp-my 1.2s 3.62s both}
 .rp-go .rp-hx,.rp-go .rp-shx,.rp-go .rp-hsx{animation:rp-mx 1.1s cubic-bezier(.5,0,.25,1) 3.7s both}
 .rp-go .rp-shs{opacity:0;transition:opacity .6s linear 3.8s}
 .rp-go .rp-shm{animation:rp-shm .9s linear 3.62s both}
 .rp-go .rp-hs{animation:rp-shd .6s cubic-bezier(.3,0,.6,1) 4.12s both}
 .rp-go .rp-hs2{animation:rp-shd .3s linear 4.62s both}
 .rp-go .rp-bx{animation:rp-drop .8s var(--d) both}
 .rp-go .rp-bs{animation:rp-shd .8s cubic-bezier(.6,0,.9,.5) var(--d) both}
 .rp-go .rp-pl{opacity:1;transform:none;transition:transform .42s cubic-bezier(.2,.8,.25,1) 6.95s,opacity .25s linear 6.95s}
 .rp-go .rp-pscan{animation:rp-pscan .6s cubic-bezier(.45,0,.55,1) 7.22s 1 both}
}
@keyframes rp-cam{
 0%{transform:${cam(1.74, CLOSE.x, CLOSE.y)};animation-timing-function:cubic-bezier(.35,0,.65,1)}
 ${pct(3.55)}{transform:${cam(1.84, CLOSE.x, CLOSE.y2)};animation-timing-function:cubic-bezier(.62,0,.28,1)}
 ${pct(5.05)}{transform:${cam(0.93, 320, 220)};animation-timing-function:cubic-bezier(.3,0,.25,1)}
 100%{transform:${cam(1, 320, 220)}}
}
@keyframes rp-my{
 0%{transform:translateY(${r1(ST.dy)}px);animation-timing-function:cubic-bezier(.33,0,.3,1)}
 45%{transform:translateY(-12px);animation-timing-function:cubic-bezier(.4,0,.6,1)}
 70%{transform:translateY(-14px);animation-timing-function:cubic-bezier(.45,0,.35,1)}
 100%{transform:translateY(0px)}
}
@keyframes rp-mx{0%{transform:translateX(${r1(ST.dx)}px)}100%{transform:translateX(0px)}}
@keyframes rp-shm{0%{opacity:1}45%{opacity:.5}100%{opacity:0}}
@keyframes rp-cv{0%{transform:translateY(-330px);animation-timing-function:cubic-bezier(.32,.6,.35,1)}86%{transform:translateY(-3px);animation-timing-function:cubic-bezier(.45,0,.4,1)}100%{transform:translateY(0px)}}
@keyframes rp-drop{0%{transform:translateY(var(--h));animation-timing-function:cubic-bezier(.3,.6,.35,1)}84%{transform:translateY(-5px);animation-timing-function:cubic-bezier(.45,0,.4,1)}100%{transform:translateY(0px)}}
@keyframes rp-shd{0%{opacity:0}100%{opacity:1}}
@keyframes rp-scan{0%{opacity:0;transform:translateX(0px)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateX(31px)}}
@keyframes rp-pscan{0%{opacity:0;transform:translateX(0px)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateX(220px)}}
`

const Drawing = React.memo(function Drawing({ fl }: { fl: React.MutableRefObject<FlapRefs> }) {
    // ordinea de desenare = ordinea de adâncime: rândul din spate (toate straturile), apoi rândul din față; în rând, de jos în sus, de la stânga la dreapta
    const slot = (c: number, r: number, l: number) => ({ x: c * BW, y: HY + l * BH, z: r * BD })
    const order: [number, number, number][] = []
    for (const r of [1, 0]) for (const l of [0, 1, 2]) for (const c of [0, 1]) order.push([c, r, l])
    const delay = (c: number, r: number, l: number): string => `${(DROP0 + DROPS.findIndex((d) => d[0] === c && d[1] === r && d[2] === l) * DROP_STEP).toFixed(2)}s`
    // fiecare cutie pornește de deasupra cartelei: marginea ei de jos ajunge la y = −163 în scenă, oricare i-ar fi stratul
    const lift = (r: number, l: number): string => `${-(520 - 90 * l - 25 * r)}px`
    const deck = poly([[0, HY, 0], [1200, HY, 0], [1200, HY, 800], [0, HY, 800]])
    return (
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} role="img" aria-label="Drawing: stretched canvases, each wrapped on its own, go into a cardboard box; the box is closed, taped and labelled with an EAN code, then stacked with other boxes on a EUR pallet, which carries its own EAN label.">
            <defs>
                <radialGradient id="rp-sh"><stop offset="0" stopColor={SHADE} stopOpacity=".34" /><stop offset=".55" stopColor={SHADE} stopOpacity=".15" /><stop offset="1" stopColor={SHADE} stopOpacity="0" /></radialGradient>
                <radialGradient id="rp-shf"><stop offset="0" stopColor={SHADE} stopOpacity=".24" /><stop offset=".6" stopColor={SHADE} stopOpacity=".09" /><stop offset="1" stopColor={SHADE} stopOpacity="0" /></radialGradient>
                <radialGradient id="rp-pool"><stop offset="0" stopColor="var(--paper-line)" stopOpacity=".5" /><stop offset=".6" stopColor="var(--paper-line)" stopOpacity=".22" /><stop offset="1" stopColor="var(--paper-line)" stopOpacity="0" /></radialGradient>
                {LIT.map(([a, b], l) => (
                    <React.Fragment key={l}>
                        <linearGradient id={`rp-kf${l}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(KRAFT, SHADE, a)} /><stop offset="1" stopColor={mix(KRAFT_F2, SHADE, b)} /></linearGradient>
                        <linearGradient id={`rp-ks${l}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={mix("#BA9563", SHADE, a)} /><stop offset="1" stopColor={mix("#A9844F", SHADE, b)} /></linearGradient>
                    </React.Fragment>
                ))}
                <linearGradient id="rp-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={KRAFT_D} /><stop offset="1" stopColor={KRAFT_IN} /></linearGradient>
                <linearGradient id="rp-void" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5C4A34" stopOpacity=".75" /><stop offset="1" stopColor="#5C4A34" stopOpacity=".45" /></linearGradient>
                <linearGradient id="rp-fsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SHADE} stopOpacity=".3" /><stop offset="1" stopColor={SHADE} stopOpacity="0" /></linearGradient>
                <linearGradient id="rp-cvt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F3EFE7" /><stop offset="1" stopColor="#E8E1D3" /></linearGradient>
                {/* folia: alb translucid cu o bandă lucioasă în diagonală */}
                <linearGradient id="rp-film" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#FFFFFF" stopOpacity=".3" /><stop offset=".42" stopColor="#FFFFFF" stopOpacity=".1" />
                    <stop offset=".5" stopColor="#FFFFFF" stopOpacity=".5" /><stop offset=".58" stopColor="#FFFFFF" stopOpacity=".12" />
                    <stop offset="1" stopColor="#FFFFFF" stopOpacity=".24" />
                </linearGradient>
                {/* ondularea cartonului: dungi verticale abia vizibile */}
                <pattern id="rp-fl" width="2.5" height="10" patternUnits="userSpaceOnUse">
                    <path d="M.6 0V10" stroke={SHADE} strokeOpacity=".07" strokeWidth=".9" />
                    <path d="M1.85 0V10" stroke="#FFFFFF" strokeOpacity=".07" strokeWidth=".6" />
                </pattern>
                {/* țesătura pânzei: celulă 3 × 3 cu forfecarea fețelor laterale (panta 0,6), fire „peste-sub” */}
                <pattern id="rp-weave" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="matrix(1 -0.6 0 1 0 0)">
                    <path d="M0 .75H1.5M1.5 2.25H3M.75 1.5V3M2.25 0V1.5" stroke="#B9AE9A" strokeOpacity=".45" strokeWidth=".62" />
                    <path d="M1.5 .75H3M0 2.25H1.5M.75 0V1.5M2.25 1.5V3" stroke="#B9AE9A" strokeOpacity=".16" strokeWidth=".5" />
                </pattern>
                <clipPath id="rp-deck"><path d={deck} /></clipPath>
            </defs>
            {/* lumina de pe podea: o „baltă” moale sub palet și una sub masa de ambalare (dispare odată cu cutia) */}
            <ellipse cx={r1(sx(600, 400))} cy={r1(sy(0, 400) + 14)} rx="330" ry="34" fill="url(#rp-pool)" />
            <g className="rp-shs"><ellipse cx={r1(sx(ST_X + BW / 2, BD / 2))} cy={r1(sy(0, BD / 2) + 6)} rx="150" ry="20" fill="url(#rp-pool)" /></g>
            <Shadow x0={-40} x1={1240} z0={-30} z1={830} y={0} k={1.06} id="rp-shf" />
            <Shadow x0={0} x1={1200} z0={0} z1={800} y={0} k={0.98} />
            {/* umbra cutiei din prim-plan pe podea: o urmează pe orizontală și se stinge când cutia trece peste palet */}
            <Shadow x0={-30} x1={1230} z0={-70} z1={170} y={0} k={1} />
            <g className="rp-shx"><g className="rp-shm">
                <Shadow x0={0} x1={BW} z0={0} z1={BD} y={0} k={1.08} />
                <Shadow x0={-20} x1={BW + 20} z0={-60} z1={140} y={0} k={1} />
            </g></g>
            <Pallet />
            {order.map(([c, r, l]) => {
                const p = slot(c, r, l)
                const sh = <Shadow x0={p.x} x1={p.x + BW} z0={p.z} z1={p.z + BD} y={p.y} k={0.92} />
                if (c === 0 && r === 0 && l === 0) return (
                    <React.Fragment key="hero">
                        {/* umbra pe punte: urmează cutia pe orizontală, tăiată la conturul punții */}
                        <g clipPath="url(#rp-deck)"><g className="rp-hsx"><g className="rp-hs">{sh}</g></g></g>
                        <g className="rp-hs2">{aoFront(0, BW, HY, 0)}</g>
                        <HeroBox fl={fl} />
                    </React.Fragment>
                )
                const d = delay(c, r, l)
                return (
                    <React.Fragment key={`${c}${r}${l}`}>
                        <g className="rp-bs" style={cssv({ "--d": d })}>
                            {sh}
                            {r === 0 && aoFront(p.x, p.x + BW, p.y, 0)}
                            {c === 1 && l > 0 && aoRight(2 * BW, p.y, p.z, p.z + BD)}
                        </g>
                        <g className="rp-bx" style={cssv({ "--d": d, "--h": lift(r, l) })}><Box x={p.x} y={p.y} z={p.z} l={l} seed={1 + c + 2 * r + 4 * l} /></g>
                    </React.Fragment>
                )
            })}
            <PalletLabel />
        </svg>
    )
})

export default function RaPacking() {
    const ref = React.useRef<HTMLElement>(null)
    const fl = React.useRef<FlapRefs>({ open: [], shut: [], shade: null })
    const [st, setSt] = React.useState("")
    const still = useIsStaticRenderer()
    // armarea: doar dacă cartela e în întregime sub marginea ecranului (altfel rămâne cadrul final, fără salt la hidratare)
    React.useEffect(() => {
        const el = ref.current
        if (still || !el || typeof IntersectionObserver === "undefined") return
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
        if (el.getBoundingClientRect().top < (window.innerHeight || 800)) return
        setSt("rp-arm")
        setFlaps(fl.current, -1)
        const io = new IntersectionObserver((es) => {
            if (!es.some((e) => e.isIntersecting)) return
            io.disconnect()
            setSt("rp-arm rp-go")
        }, { rootMargin: "0px 0px -12% 0px", threshold: 0.45 })
        io.observe(el)
        return () => io.disconnect()
    }, [still])
    // clapele merg pe ceasul animației CSS a camerei (un singur ceas); bucla se oprește când clapele s-au închis
    const go = st.indexOf("rp-go") >= 0
    React.useEffect(() => {
        if (!go) return
        const svg = ref.current ? ref.current.querySelector("svg") : null
        const an: Animation | undefined = svg && typeof svg.getAnimations === "function" ? svg.getAnimations()[0] : undefined
        const t0 = performance.now()
        let raf = 0, alive = true, timer = 0
        const tick = (now: number) => {
            const ct = an ? an.currentTime : null
            const t = typeof ct === "number" ? ct / 1000 : (now - t0) / 1000
            const busy = setFlaps(fl.current, t)
            if (busy && !(an && an.playState === "finished")) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        const done = () => { if (alive) setSt("rp-arm rp-go rp-done") }
        if (an) an.finished.then(done, () => undefined)
        else timer = window.setTimeout(done, CAM_T * 1000 + 200)
        return () => { alive = false; cancelAnimationFrame(raf); window.clearTimeout(timer) }
    }, [go])
    return (
        <section className={`ra-sec rp ${st}`} aria-labelledby="pack-h">
            <style dangerouslySetInnerHTML={{ __html: RP_CSS }} />
            <div className="ra-wrap">
                <div className="rp-grid">
                    <div className="ra-stack rp-head">
                        <p className="ra-muted">Packing</p>
                        <h2 id="pack-h" className="ra-d">Packed for the road, easy to store.</h2>
                        <p className="ra-lead">Every canvas is wrapped on its own, then boxed 10 or 20 to a carton, depending on the size.</p>
                    </div>
                    <figure className="rp-fig" ref={ref}><div className="rp-st"><Drawing fl={fl} /></div></figure>
                    <dl className="rp-facts">{FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                </div>
            </div>
        </section>
    )
}
