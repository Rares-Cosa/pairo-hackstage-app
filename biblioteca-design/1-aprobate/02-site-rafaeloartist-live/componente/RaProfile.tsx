import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { im, parseProfile } from "./RaSystem.tsx"
import { RA_DIMS } from "./RaData.tsx"

/*
 * ProfileCinema — secțiunea profilului de șasiu, desenată vectorial la scară, cu pânza înfășurată peste buza rotunjită.
 *
 * API
 *   <ProfileCinema name="2 × 4" />                         profilul ales („înălțime × lățime”, cm; ca în RA_DATA.profiles)
 *   name      string   obligatoriu. Când se schimbă, forma se transformă lin (rAF, 650 ms, apoi se oprește);
 *                       cotele numără odată cu forma.
 *   macro     {src,alt} opțional. Poza macro REALĂ a pânzei: lupa arată fața grunduită (sus) și spatele crud (jos),
 *                       iar banda de pânză din desen e pictată cu aceeași textură (o singură bucată, fără îmbinări).
 *                       Fără ea: culori neutre, fără lupă.
 *   split     "tb"|"lr" opțional (implicit "tb"). Cum e împărțită poza macro: „tb” = crud sus / grunduit jos,
 *                       „lr” = crud stânga / grunduit dreapta (câmpul `macro_split` din RaData).
 *   range     string[] opțional. Profilele între care se poate comuta (ex. it.profiles). Toate se desenează la ACEEAȘI
 *                       scară (cea a celui mai mare), deci trecerea 1.7 × 3.5 → 4 × 4 arată diferența reală de mărime.
 *   options   string[] opțional + onSelect (k:number)=>void. Butoane compacte de profil chiar sub desen, vizibile doar
 *                       când pagina e pe o coloană (≤ 1100 px, @container pe .ra): pe tabletă și telefon schimbarea
 *                       profilului se vede pe loc. Butonul apăsat = options[k] === name.
 *   darkFront boolean  opțional. Fața grunduită e închisă (ex. grund negru). Implicit: „black” în macro.alt.
 *   compact   boolean  opțional. Doar secțiunea și cotele (fără lupă și fără eticheta buzei), pentru carduri mici.
 *   front, back  string opțional. Etichetele de lângă lupă (implicit „Front” / „Back”).
 *   caption   string   opțional. Text sub desen (figcaption).
 *
 * Geometria (ca ProfileDrawing din RaSystem, după desenele fabricii): înălțimea totală = h (cu buza), lățimea = w;
 * buza pe muchia exterioară, sus: 0,7 × 0,3 cm, colțuri de 0,1 cm. Pânza stă doar pe buză și trece la 0,3 cm deasupra
 * feței plate a barei; se întoarce pe latura exterioară și se prinde pe spate (capsă).
 *
 * Lupa: un inel pe bandă + un con fin de lupă duc la ea („pânza aceasta, mărită”). Jumătatea de sus = fața, cea de jos =
 * spatele; între ele o margine ridicată (lumină pe muchie + umbră moale), nu o linie dură. Fața primește o creștere
 * statică de contrast (feComponentTransfer), ca țesătura să se vadă și pe grundul alb.
 *
 * Mișcarea: la intrarea în ecran (IntersectionObserver, o singură dată) secțiunea se așază, banda de pânză se desenează
 * peste buză până pe spate, inelul și lupa apar, cotele se întind (valorile sunt pe ecran în ≤ 1,3 s), capsa se prinde,
 * o lumină caldă trece o dată peste lemn. Doar tranziții CSS pe transform / opacity / stroke-dashoffset; după ~2,7 s
 * clasele de animație se scot și nimic nu mai rulează. La „reduced motion”, în editorul Framer și fără JavaScript se
 * vede direct starea finală, completă. Textul (cote, etichete) e HTML peste SVG, la 17 px, în procente din geometrie.
 *
 * Așezarea (fără JavaScript, din @container pe lățimea desenului):
 *   „wide”: bara în stânga, lupa mare în dreapta (centrată pe verticală, „Front” deasupra, „Back” dedesubt),
 *           conul pleacă din inelul de pe bandă;
 *   „narrow”: lupa sus (≈ 56 % din lățime), conul coboară la inelul de pe bandă, bara dedesubt (lipită de cote).
 *   Pragul se calculează pentru fiecare gamă (KMIN = 0,42 px pe unitate, ca etichetele de 17 px să încapă în margini):
 *   ~490 px pentru profile până la 4 cm lățime, ~590 px când gama ajunge la 6 cm.
 * Ambele scene sunt în HTML (SSR), se vede doar una. Cadrul are raport fix pentru toată gama de profile:
 * la schimbarea profilului nu se mută nimic din pagină, doar desenul din cadru.
 * Etichetele „Front”/„Back” (wide) stau ori pe ACELAȘI rând cu „Rounded lip” / valoarea lățimii, ori la ≥ 24 px de ele
 * (calculat pentru profilul țintă; trec lin, odată cu forma).
 * Componenta e fluidă (lățimea o dă părintele; înălțimea = lățime × raportul cadrului). Raza cadrului: var(--rpc-radius, 24px).
 * Culori: doar jetoanele (ink, ink2, bg2, lineStrong) + culorile kraft de ilustrație #D2B07E / #B48E5C / #9C7748.
 *
 * Exemplu (pagina de produs, secțiunea 3):
 *   <ProfileCinema name={opt.key} range={it.profiles} options={it.profiles} onSelect={setSel}
 *       macro={it.macro} split={it.macro_split} darkFront={/black/i.test(it.front || "")}
 *       caption="Cross-section to scale. The canvas rests on a rounded lip along the outer edge, so it never touches the flat face of the bar." />
 */

type Macro = { src: string; alt: string }
type Props = {
    name: string
    macro?: Macro
    split?: string
    range?: string[]
    options?: string[]
    onSelect?: (k: number) => void
    darkFront?: boolean
    compact?: boolean
    front?: string
    back?: string
    caption?: string
    className?: string
}

const S = 100 // unități pe cm (1 unitate = 0,1 mm)
const LIP_W = 0.7 * S, LIP_H = 0.3 * S, RC = 0.1 * S, FIL = 4
const T = 12 // grosimea desenată a pânzei (îngroșată, ca să se vadă cele două fețe și textura)
const DIM = 60 // distanța cotelor față de bară
const RR = 24 // raza inelului de pe bandă
// rezervele pentru etichetele de 17 px, la cea mai mică scară la care se folosește o așezare (KMIN px pe unitate):
// „1.7 cm” = 57 px lățime, un rând = 22 px înălțime
const KMIN = 0.42
const LBL_H = 54
const ML = DIM + 14 + Math.ceil(70 / KMIN) // stânga: cota de înălțime + valoarea ei + aer (242)
const MLN = 262 // la fel în „narrow” / „compact”: pe telefon gama de 6 cm coboară scara la ≈ 0,39 px pe unitate
const LIP_Y = -70 // baza etichetei „Rounded lip”, față de vârful buzei
const TOP_NEED = -LIP_Y + LBL_H + 44 // deasupra barei: eticheta buzei + aer (≈ 20 px)
const BOT_NEED = DIM + 12 + LBL_H + 40 // sub bară: cota de lățime + aer (≈ 20 px)
const FBG = 18 // de la marginea lupei la „Front” (deasupra) / „Back” (dedesubt), în „wide”
const MRN = 64 // dreapta în „narrow” / „compact”: banda se stinge înainte de margine

const n2 = (v: number) => Math.round(v * 100) / 100
const fmt = (v: number) => String(Math.round(v * 10) / 10)
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`

/** Conturul secțiunii: origine = colțul exterior-față (sus-stânga, vârful buzei). */
function sectionPath(H: number, W: number) {
    const r = RC
    return [
        `M 0 ${r}`, `A ${r} ${r} 0 0 1 ${r} 0`, `H ${LIP_W - r}`, `A ${r} ${r} 0 0 1 ${LIP_W} ${r}`,
        `V ${LIP_H - FIL}`, `A ${FIL} ${FIL} 0 0 0 ${LIP_W + FIL} ${LIP_H}`,
        `H ${n2(W - r)}`, `A ${r} ${r} 0 0 1 ${n2(W)} ${LIP_H + r}`, `V ${n2(H - r)}`, `A ${r} ${r} 0 0 1 ${n2(W - r)} ${n2(H)}`,
        `H ${r}`, `A ${r} ${r} 0 0 1 0 ${n2(H - r)}`, "Z",
    ].join(" ")
}

/** Pânza la distanța o de lemn: de la capătul din dreapta (x0), peste buză, pe latura exterioară, pe spate până la tăietură. */
function wrapPath(H: number, W: number, o: number, x0: number, cut: number) {
    const r = RC + o
    return [`M ${n2(x0)} ${n2(-o)}`, `H ${RC}`, `A ${n2(r)} ${n2(r)} 0 0 0 ${n2(-o)} ${RC}`, `V ${n2(H - RC)}`, `A ${n2(r)} ${n2(r)} 0 0 0 ${RC} ${n2(H + o)}`, `H ${n2(cut)}`].join(" ")
}

type Rings = { late: { d: string; w: number; o: number }[]; early: { d: string; w: number }[] }

/** Capătul de lemn: inele anuale ușor neregulate (lemn târziu = linie fină închisă, lemn timpuriu = bandă moale)
 *  cu centrul fix sub bară; secțiunea le decupează, deci la schimbarea profilului
 *  lemnul rămâne pe loc și doar „fereastra” se mărește. */
function rings(Wm: number, Hm: number): Rings {
    const cx = Wm * 0.66, cy = Hm + 430
    const near = cy - Hm, far = Math.hypot(Math.max(cx, Wm - cx), cy)
    const ring = (r: number, ph: number, a: number, b: number) => {
        const pts: string[] = []
        // doar arcul care atinge secțiunea (restul nu se vede): HTML-ul paginii rămâne mic, inelele arată la fel
        const span = Math.asin(Math.min(1, (Math.max(cx, Wm - cx) + 30) / Math.max(1, r)))
        const n1 = (v: number) => Math.round(v * 10) / 10
        for (let i = 0; i <= 28; i++) {
            const t = Math.PI * 1.5 + (i / 28 - 0.5) * 2 * span
            const rr = r + a * Math.sin(3 * t + ph) + b * Math.sin(8 * t + ph * 1.3)
            pts.push(`${i ? "L" : "M"}${n1(cx + rr * Math.cos(t))} ${n1(cy + rr * Math.sin(t))}`)
        }
        return pts.join("")
    }
    const late: { d: string; w: number; o: number }[] = [], early: { d: string; w: number }[] = []
    let r = near - 30, k = 0
    while (r < far + 20) {
        const step = 12 + ((k * 37) % 17) + (k % 5 === 0 ? 9 : 0) // 0,12–0,38 cm între inele
        const ph = k * 1.7, a = 1.6 + (k % 3) * 0.8, b = 0.6 + ((k * 7) % 5) * 0.3
        late.push({ d: ring(r, ph, a, b), w: 1.6 + ((k * 5) % 4) * 0.55, o: 0.22 + ((k * 3) % 4) * 0.05 })
        early.push({ d: ring(r - step * 0.42, ph, a, b), w: step * 0.55 })
        r += step
        k++
    }
    return { late, early }
}

/** Inelele nu se schimbă în timpul transformării: componentă separată, memorată (un cadru rAF nu le mai compară). */
const WoodRings = React.memo(function WoodRings(p: { rg: Rings }) {
    return (
        <>
            {p.rg.early.map((r, i) => <path key={"e" + i} d={r.d} fill="none" stroke="#B48E5C" strokeOpacity=".1" strokeWidth={n2(r.w)} />)}
            {p.rg.late.map((r, i) => <path key={"l" + i} d={r.d} fill="none" stroke="#9C7748" strokeOpacity={n2(r.o)} strokeWidth={n2(r.w)} />)}
        </>
    )
})

const CSS = `
.rpc{display:grid;gap:16px;align-content:start;min-width:0;margin:0;font-family:Inter,"Inter Placeholder",system-ui,sans-serif;font-size:17px;line-height:1.5;color:var(--ink,#141414)}
.rpc__art{container:rpc/inline-size;min-width:0}
.rpc__stage{position:relative;width:100%;border-radius:var(--rpc-radius,24px);overflow:hidden;isolation:isolate;background:var(--bg2,#F3F3F1)}
.rpc__stage--n{display:none}
.rpc__stage svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.rpc__lbl{position:absolute;margin:0;font-size:17px;line-height:1.3;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--ink2,#4F4F4B);
 pointer-events:none;transform:translate(var(--tx,0),var(--ty,0))}
.rpc__lbl--v{font-weight:600;color:var(--ink,#141414)}
.rpc__cap{color:var(--ink2,#4F4F4B);text-align:center;text-wrap:pretty;max-width:520px;justify-self:center}
.rpc__fbw{position:absolute;inset:0;pointer-events:none;transition:transform .65s cubic-bezier(.65,0,.35,1)}
.rpc__chips{display:none;flex-wrap:wrap;justify-content:center;gap:8px}
@container (max-width:1100px){.rpc__chips{display:flex}}
.rpc__chip{min-height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--line-s,#7E7E79);background:var(--bg,#FFFFFF);color:var(--ink,#141414);
 font:inherit;font-weight:600;font-variant-numeric:tabular-nums;cursor:pointer;display:inline-flex;align-items:center;
 transition:background-color .2s ease,border-color .2s ease,color .2s ease,transform .15s ease}
.rpc__chip:hover{border-color:var(--ink,#141414)}
.rpc__chip:active{transform:scale(.97)}
.rpc__chip[aria-pressed="true"]{background:var(--ink,#141414);border-color:var(--ink,#141414);color:var(--bg,#FFFFFF)}
.rpc svg .rpc__bar,.rpc svg .rpc__lens,.rpc svg .rpc__staple,.rpc svg .rpc__dl,.rpc svg .rpc__ring{transform-box:fill-box;transform-origin:50% 50%}
.rpc svg .rpc__lead{transform-box:fill-box;transform-origin:50% 100%}
.rpc--arm .rpc__bar{opacity:0;transform:translateY(22px) scale(.985)}
.rpc--arm .rpc__lens{opacity:0;transform:scale(.9)}
.rpc--arm .rpc__band,.rpc--in .rpc__band{stroke-dasharray:1 1}
.rpc--arm .rpc__band{stroke-dashoffset:1}
.rpc--arm .rpc__fade,.rpc--arm .rpc__wit,.rpc--arm .rpc__dot,.rpc--arm .rpc__cone{opacity:0}
.rpc--arm .rpc__ring{opacity:0;transform:scale(.55)}
.rpc--arm .rpc__staple{opacity:0;transform:translateY(10px)}
.rpc--arm .rpc__dl--w{transform:scaleX(0)}
.rpc--arm .rpc__dl--h{transform:scaleY(0)}
.rpc--arm .rpc__lead{transform:scaleY(0)}
.rpc--arm .rpc__lbl{opacity:0;transform:translate(var(--tx,0),calc(var(--ty,0) + 8px))}
.rpc--arm .rpc__sweep{transform:translateX(var(--sx,0))}
.rpc--in .rpc__bar{transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform 1.1s cubic-bezier(.16,1,.3,1)}
.rpc--in .rpc__band{transition:stroke-dashoffset 1.1s cubic-bezier(.65,0,.35,1) .25s}
.rpc--in .rpc__lens{transition:opacity .7s cubic-bezier(.2,.7,.2,1) .35s,transform 1s cubic-bezier(.16,1,.3,1) .35s}
.rpc--in .rpc__ring{transition:opacity .45s ease .5s,transform .7s cubic-bezier(.16,1,.3,1) .5s}
.rpc--in .rpc__cone{transition:opacity .6s ease .6s}
.rpc--in .rpc__wit{transition:opacity .4s ease .4s}
.rpc--in .rpc__dl{transition:transform .7s cubic-bezier(.16,1,.3,1) .45s}
.rpc--in .rpc__dot{transition:opacity .4s ease .9s}
.rpc--in .rpc__lead{transition:transform .5s cubic-bezier(.16,1,.3,1) .95s}
.rpc--in .rpc__fade{transition:opacity .6s ease 1.2s}
.rpc--in .rpc__staple{transition:opacity .35s ease 1.25s,transform .45s cubic-bezier(.3,1.4,.5,1) 1.25s}
.rpc--in .rpc__lbl{transition:opacity .55s ease,transform .7s cubic-bezier(.16,1,.3,1)}
.rpc--in .rpc__lbl--v{transition-delay:.65s}
.rpc--in .rpc__lbl--fb{transition-delay:.75s}
.rpc--in .rpc__lbl--lip{transition-delay:1.05s}
.rpc--in .rpc__sweep{transition:transform 1.5s cubic-bezier(.45,0,.25,1) .8s}
@media (prefers-reduced-motion:reduce){.rpc *{transition:none!important;animation:none!important}}
@media print{.rpc--arm :is(.rpc__bar,.rpc__lens,.rpc__staple,.rpc__dl,.rpc__lead,.rpc__fade,.rpc__wit,.rpc__dot,.rpc__cone,.rpc__ring){opacity:1!important;transform:none!important}.rpc--arm .rpc__band{stroke-dashoffset:0!important}.rpc--arm .rpc__lbl{opacity:1!important;transform:translate(var(--tx,0),var(--ty,0))!important}.rpc__chips{display:none!important}}
`

type Mode = "w" | "n" | "c"
type Tex = { href: string; lr: boolean; IW: number; IH: number; dark: boolean }
type SceneProps = { mode: Mode; uid: string; H: number; W: number; Ht: number; Wt: number; Hm: number; Wm: number; rg: Rings; tex: Tex | null; front: string; back: string; label: string }
type Geo = { VW: number; VH: number; ox: number; oy: number; RL: number; lx: number; ly: number; rx: number; fx1: number; fx2: number }

/** Cadrul (unități) și pozițiile pentru fiecare așezare; scara e aceeași pentru toate profilele din gamă.
 *  lx/ly (centrul lupei), rx (inelul) și fx1/fx2 (stingerea benzii) sunt în coordonatele barei (origine = vârful buzei). */
function geo(mode: Mode, Hm: number, Wm: number, H: number, W: number, loupe: boolean): Geo {
    if (mode === "w") {
        // lupa: ≥ 200 px la 1440 (coloana de 662 px); „Front” deasupra ei, „Back” dedesubt
        const RL = Math.max(190, Math.round(90 + Wm * 0.2)), GL = 92, MR = 42
        const Z = Math.max(Hm, 2 * (RL + 5 + FBG + LBL_H) + 8)
        const MT = Math.max(30, TOP_NEED - (Z - Hm) / 2), MB = Math.max(30, BOT_NEED - (Z - Hm) / 2)
        const VW = ML + Wm + GL + 2 * RL + MR, VH = MT + Z + MB, zc = MT + Z / 2
        const ox = ML + (Wm - W) / 2, oy = zc - H / 2
        return { VW, VH, ox, oy, RL, lx: ML + Wm + GL + RL - ox, ly: zc - oy, rx: W + 36, fx1: W + 62, fx2: W + 92 }
    }
    const VW = MLN + Wm + MRN
    const ox = MLN + (Wm - W) / 2
    if (mode === "n" && loupe) {
        // lupa sus, în dreapta; bara lipită de cote (jos), deci spațiul liber dintre ele îl ocupă conul
        const RL = Math.round(VW * 0.28), lyA = 36 + RL, lxA = VW - 30 - RL
        const ZT = lyA + RL + 128
        const VH = ZT + Hm + BOT_NEED, oy = ZT + (Hm - H)
        return { VW, VH, ox, oy, RL, lx: lxA - ox, ly: lyA - oy, rx: W - 48, fx1: W + 6, fx2: W + MRN - 10 }
    }
    const top = mode === "c" ? 40 : TOP_NEED
    return { VW, VH: top + Hm + BOT_NEED, ox, oy: top + (Hm - H) / 2, RL: 0, lx: 0, ly: 0, rx: 0, fx1: W + 6, fx2: W + MRN - 10 }
}

// „Front”/„Back” (wide) față de eticheta buzei / valoarea lățimii: ori pe ACELAȘI rând, ori la ≥ SNAP unități (≈ 24 px)
const SNAP = 58, ROOM = FBG - 4
/** Etichete ancorate jos (y în jos): n = locul firesc (deasupra lupei), l = linia etichetei buzei. Lupa e dedesubt. */
function snapAbove(n: number, l: number) {
    if (l <= n) return n - l < SNAP ? l : n
    const d = l - n
    return d <= ROOM ? l : d < SNAP ? l - SNAP : n
}
/** Etichete ancorate sus: n = locul firesc (sub lupă), l = linia valorii lățimii. Lupa e deasupra. */
function snapBelow(n: number, l: number) {
    if (l >= n) return l - n < SNAP ? l : n
    const d = n - l
    return d <= ROOM ? l : d < SNAP ? l + SNAP : n
}

/** Tangentele exterioare dintre inel (c1, r) și lupă (c2, R): conul de lupă. */
function cone(x1: number, y1: number, r: number, x2: number, y2: number, R: number): number[][] | null {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy)
    if (d <= R - r + 2) return null
    const th = Math.atan2(dy, dx), al = Math.asin((R - r) / d)
    return [1, -1].map((s) => {
        const f = th + s * (Math.PI / 2 + al), c = Math.cos(f), si = Math.sin(f)
        return [x1 + r * c, y1 + r * si, x2 + R * c, y2 + R * si]
    })
}

/** Poza întreagă, în pixeli naturali; la „lr” rotită −90°, ca jumătatea grunduită (dreapta) să urce deasupra. */
function photo(t: Tex) {
    return <image href={t.href} width={t.IW} height={t.IH} preserveAspectRatio="none" transform={t.lr ? "rotate(-90)" : undefined} />
}

/** Fereastra din lupă: 30 % din latura lungă a pozei, la 10 % distanță de linia reală dintre fețe (care variază 43–53 %). */
function lensWin(t: Tex, side: "pri" | "raw", RL: number) {
    const HX = t.lr ? t.IH : t.IW, PX = t.lr ? t.IW : t.IH
    const cw = 0.3 * HX, ch = cw / 2, m = 0.1 * PX
    const y = t.lr ? (side === "pri" ? -(PX / 2 + m + ch) : -(PX / 2 - m)) : side === "pri" ? PX / 2 + m : PX / 2 - m - ch
    return (
        <svg x={-RL} y={side === "pri" ? -RL : 0} width={2 * RL} height={RL} viewBox={`${n2(HX / 2 - cw / 2)} ${n2(y)} ${n2(cw)} ${n2(ch)}`} preserveAspectRatio="xMidYMid slice">
            {photo(t)}
        </svg>
    )
}

/** Textura benzii: O SINGURĂ bucată din jumătatea potrivită a pozei, cât toată banda (fără repetare, deci fără îmbinări). */
function bandPattern(id: string, t: Tex, side: "pri" | "raw", Wm: number, Hm: number) {
    const vb = t.lr
        ? [0.04 * t.IH, side === "pri" ? -0.96 * t.IW : -0.42 * t.IW, 0.92 * t.IH, 0.38 * t.IW]
        : [0.04 * t.IW, side === "pri" ? 0.58 * t.IH : 0.04 * t.IH, 0.92 * t.IW, 0.38 * t.IH]
    return (
        <pattern id={id} patternUnits="userSpaceOnUse" x={-T - 6} y={-T - 6} width={n2(Wm + 200)} height={n2(Hm + 2 * T + 24)}
            viewBox={vb.map(n2).join(" ")} preserveAspectRatio="xMidYMid slice">
            {photo(t)}
        </pattern>
    )
}

function Scene(p: SceneProps) {
    const { mode, H, W, Hm, Wm, rg, tex } = p
    const id = (k: string) => `rpc${p.uid}${mode}${k}`
    const loupe = mode !== "c" && !!tex
    const { VW, VH, ox, oy, RL, lx, ly, rx, fx1, fx2 } = geo(mode, Hm, Wm, H, W, loupe)
    const sec = sectionPath(H, W)
    const cut = Math.min(W * 0.55, W - 45)
    const SW = 56 // capsa: coroană ~5,6 mm, picioarele în lemn
    const st = Math.max(RC + SW / 2 + 16, cut - SW / 2 - 22)
    const leg = Math.min(60, H * 0.36)
    const ry = -T / 2
    const cn = loupe ? cone(rx, ry, RR, lx, ly, RL + 5) : null
    const dark = !!tex && tex.dark
    const priPaint = tex ? `url(#${id("pp")})` : "#FFFFFF"
    const rawPaint = tex ? `url(#${id("pr")})` : "#DCD5C6"
    const lipX = LIP_W / 2
    const at = (x: number, y: number, tx: string, ty: string) => ({ left: pct(ox + x, VW), top: pct(oy + y, VH), "--tx": tx, "--ty": ty }) as React.CSSProperties
    const edge = (o: number, a: string) => (
        <path className="rpc__band" d={wrapPath(H, W, o, fx2, cut)} pathLength={1} fill="none" stroke="#141414" strokeOpacity={a} strokeWidth="1" vectorEffect="non-scaling-stroke" />
    )
    const fbLeft = mode === "n"
    // wide: decalajul lui „Front”/„Back” se calculează pentru profilul ȚINTĂ și se mișcă lin (transform pe un strat cât cadrul)
    let dF = 0, dB = 0
    if (loupe && !fbLeft) {
        const gt = geo(mode, Hm, Wm, p.Ht, p.Wt, true)
        const zc = gt.oy + gt.ly, nF = zc - RL - 5 - FBG, nB = zc + RL + 5 + FBG
        dF = snapAbove(nF, gt.oy + LIP_Y) - nF
        dB = snapBelow(nB, gt.oy + p.Ht + DIM + 12) - nB
    }
    const shift = (d: number) => ({ transform: `translateY(${((d / VH) * 100).toFixed(3)}%)` }) as React.CSSProperties
    return (
        <div className={`rpc__stage rpc__stage--${mode === "n" && loupe ? "n" : "w"}`} role="img" aria-label={p.label} style={{ aspectRatio: `${n2(VW)} / ${n2(VH)}` }}>
            <svg viewBox={`0 0 ${n2(VW)} ${n2(VH)}`} aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id={id("wd")} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#D2B07E" />
                        <stop offset="1" stopColor="#B48E5C" />
                    </linearGradient>
                    <linearGradient id={id("lt")} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#FFFFFF" stopOpacity=".42" />
                        <stop offset=".3" stopColor="#FFFFFF" stopOpacity="0" />
                        <stop offset=".75" stopColor="#141414" stopOpacity="0" />
                        <stop offset="1" stopColor="#141414" stopOpacity=".1" />
                    </linearGradient>
                    <linearGradient id={id("sw")} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="#F4F0E8" stopOpacity="0" />
                        <stop offset=".35" stopColor="#F4F0E8" stopOpacity=".1" />
                        <stop offset=".5" stopColor="#F4F0E8" stopOpacity=".22" />
                        <stop offset=".65" stopColor="#F4F0E8" stopOpacity=".1" />
                        <stop offset="1" stopColor="#F4F0E8" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id={id("gp")} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#141414" stopOpacity=".1" />
                        <stop offset=".6" stopColor="#141414" stopOpacity=".02" />
                        <stop offset="1" stopColor="#141414" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id={id("fg")} gradientUnits="userSpaceOnUse" x1={n2(fx1)} y1="0" x2={n2(fx2)} y2="0">
                        <stop offset="0" stopColor="#FFFFFF" />
                        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                    <mask id={id("fm")} maskUnits="userSpaceOnUse" x="-300" y="-300" width={n2(W + 700)} height={n2(H + 700)}>
                        <rect x="-300" y="-300" width={n2(W + 700)} height={n2(H + 700)} fill={`url(#${id("fg")})`} />
                    </mask>
                    <filter id={id("bl")} x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
                    <clipPath id={id("cs")}><path d={sec} /></clipPath>
                    {loupe && tex && (
                        <>
                            <clipPath id={id("ct")}><path d={`M ${-RL} 0 A ${RL} ${RL} 0 0 1 ${RL} 0 Z`} /></clipPath>
                            <clipPath id={id("cb")}><path d={`M ${-RL} 0 A ${RL} ${RL} 0 0 0 ${RL} 0 Z`} /></clipPath>
                            <clipPath id={id("cc")}><circle r={RL} /></clipPath>
                            <radialGradient id={id("sh")} cx=".5" cy=".5" r=".5">
                                <stop offset=".6" stopColor="#141414" stopOpacity=".18" />
                                <stop offset="1" stopColor="#141414" stopOpacity="0" />
                            </radialGradient>
                            <linearGradient id={id("gl")} x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stopColor="#FFFFFF" stopOpacity=".7" />
                                <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id={id("sm")} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0" stopColor="#141414" stopOpacity=".2" />
                                <stop offset=".35" stopColor="#141414" stopOpacity=".07" />
                                <stop offset="1" stopColor="#141414" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id={id("cg")} gradientUnits="userSpaceOnUse" x1={n2(rx)} y1={n2(ry)} x2={n2(lx)} y2={n2(ly)}>
                                <stop offset="0" stopColor="#FFFFFF" stopOpacity=".75" />
                                <stop offset="1" stopColor="#FFFFFF" stopOpacity=".25" />
                            </linearGradient>
                            {/* contrast static pe fața grunduită (alb: țesătura iese din alb; negru: iese din negru) */}
                            <filter id={id("lf")} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                                <feComponentTransfer>
                                    <feFuncR type="linear" slope="1.6" intercept={dark ? "-0.18" : "-0.54"} />
                                    <feFuncG type="linear" slope="1.6" intercept={dark ? "-0.18" : "-0.54"} />
                                    <feFuncB type="linear" slope="1.6" intercept={dark ? "-0.18" : "-0.54"} />
                                </feComponentTransfer>
                            </filter>
                        </>
                    )}
                    {tex && bandPattern(id("pp"), tex, "pri", Wm, Hm)}
                    {tex && bandPattern(id("pr"), tex, "raw", Wm, Hm)}
                </defs>

                <g transform={`translate(${n2(ox)} ${n2(oy)})`}>
                    {/* secțiunea de lemn */}
                    <g className="rpc__bar">
                        <path d={sec} fill="#141414" opacity=".14" transform="translate(8 16)" filter={`url(#${id("bl")})`} />
                        <path d={sec} fill={`url(#${id("wd")})`} />
                        <g clipPath={`url(#${id("cs")})`}>
                            <WoodRings rg={rg} />
                            <rect x="-20" y="-20" width={n2(W + 40)} height={n2(H + 40)} fill={`url(#${id("lt")})`} />
                            <rect className="rpc__sweep" x={n2(W + 30)} y="-40" width="120" height={n2(H + 80)} fill={`url(#${id("sw")})`}
                                style={{ "--sx": `${-n2(W + 220)}px` } as React.CSSProperties} />
                        </g>
                        <path d={sec} fill="none" stroke="#FFFFFF" strokeOpacity=".5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" transform="translate(1.4 2)" clipPath={`url(#${id("cs")})`} />
                        <path d={sec} fill="none" stroke="#9C7748" strokeOpacity=".9" strokeWidth="1.1" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                    </g>

                    {/* capsa: picioarele în lemn (sub pânză), sârmă de oțel cu lumină pe mijloc */}
                    <g className="rpc__staple" fill="none" strokeLinecap="round">
                        <path d={`M ${n2(st - SW / 2 + 2)} ${n2(H + T)} V ${n2(H - leg)} M ${n2(st + SW / 2 - 2)} ${n2(H + T)} V ${n2(H - leg)}`} stroke="#7E7E79" strokeWidth="2.6" vectorEffect="non-scaling-stroke" />
                        <path d={`M ${n2(st - SW / 2 + 2)} ${n2(H + T)} V ${n2(H - leg + 3)} M ${n2(st + SW / 2 - 2)} ${n2(H + T)} V ${n2(H - leg + 3)}`} stroke="#FFFFFF" strokeOpacity=".55" strokeWidth=".9" vectorEffect="non-scaling-stroke" />
                    </g>

                    {/* umbra moale sub pânză, în golul de deasupra feței plate */}
                    <rect className="rpc__fade" x={LIP_W + FIL} y="0" width={n2(Math.max(0, W - RC - LIP_W - FIL))} height={LIP_H} fill={`url(#${id("gp")})`} />

                    {/* conul de lupă (sub bandă) */}
                    {cn && (
                        <g className="rpc__cone">
                            <path d={`M ${n2(cn[0][0])} ${n2(cn[0][1])} L ${n2(cn[0][2])} ${n2(cn[0][3])} L ${n2(cn[1][2])} ${n2(cn[1][3])} L ${n2(cn[1][0])} ${n2(cn[1][1])} Z`} fill={`url(#${id("cg")})`} />
                            <path d={`M ${n2(cn[0][0])} ${n2(cn[0][1])} L ${n2(cn[0][2])} ${n2(cn[0][3])} M ${n2(cn[1][0])} ${n2(cn[1][1])} L ${n2(cn[1][2])} ${n2(cn[1][3])}`}
                                fill="none" stroke="#141414" strokeOpacity=".26" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                        </g>
                    )}

                    {/* pânza: fața crudă spre lemn, fața grunduită spre exterior; muchii fine, cusătură între straturi */}
                    <g mask={`url(#${id("fm")})`}>
                        <path className="rpc__band" d={wrapPath(H, W, T * 0.25, fx2, cut)} pathLength={1} fill="none" stroke={rawPaint} strokeWidth={n2(T * 0.5)} />
                        <path className="rpc__band" d={wrapPath(H, W, T * 0.75, fx2, cut)} pathLength={1} fill="none" stroke={priPaint} strokeWidth={n2(T * 0.5)} />
                        {edge(0, ".34")}
                        {edge(T * 0.5, ".3")}
                        {edge(T, ".58")}
                    </g>
                    <path className="rpc__fade" d={`M ${n2(cut)} ${n2(H)} V ${n2(H + T)}`} fill="none" stroke="#141414" strokeOpacity=".5" strokeWidth="1" vectorEffect="non-scaling-stroke" />

                    {/* capsa: coroana, ușor ridicată pe pânză */}
                    <g className="rpc__staple" fill="none" strokeLinecap="round">
                        <path d={`M ${n2(st - SW / 2 + 2)} ${n2(H + T + 4.5)} H ${n2(st + SW / 2 - 2)}`} stroke="#141414" strokeOpacity=".22" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                        <path d={`M ${n2(st - SW / 2 + 2)} ${n2(H + T + 1.5)} H ${n2(st + SW / 2 - 2)}`} stroke="#7E7E79" strokeWidth="3.2" vectorEffect="non-scaling-stroke" />
                        <path d={`M ${n2(st - SW / 2 + 4)} ${n2(H + T + 1)} H ${n2(st + SW / 2 - 4)}`} stroke="#FFFFFF" strokeOpacity=".65" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    </g>

                    {/* inelul de pe bandă: „aici, mărit” */}
                    {cn && (
                        <g className="rpc__ring">
                            <circle cx={n2(rx)} cy={n2(ry)} r={RR} fill="#FFFFFF" fillOpacity=".14" stroke="#FFFFFF" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
                            <circle cx={n2(rx)} cy={n2(ry)} r={RR} fill="none" stroke="#141414" strokeOpacity=".62" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
                        </g>
                    )}

                    {/* lupa: pânza de aproape, fața sus, spatele jos */}
                    {loupe && tex && (
                        <g transform={`translate(${n2(lx)} ${n2(ly)})`}>
                            <g className="rpc__lens">
                                <circle cx="0" cy={n2(RL * 0.1)} r={n2(RL + 28)} fill={`url(#${id("sh")})`} />
                                <circle r={RL + 5} fill="#FFFFFF" />
                                <g clipPath={`url(#${id("ct")})`}><g filter={`url(#${id("lf")})`}>{lensWin(tex, "pri", RL)}</g></g>
                                <g clipPath={`url(#${id("cb")})`}>{lensWin(tex, "raw", RL)}</g>
                                <g clipPath={`url(#${id("cc")})`}>
                                    {/* marginea dintre fețe: fața grunduită e un strat ridicat — muchie luminată, umbră moale pe spate */}
                                    <rect x={-RL} y="0" width={2 * RL} height={n2(RL * 0.12)} fill={`url(#${id("sm")})`} />
                                    <path d={`M ${-RL} 0.4 H ${RL}`} stroke="#141414" strokeOpacity=".22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                    <path d={`M ${-RL} -0.9 H ${RL}`} stroke="#FFFFFF" strokeOpacity=".85" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                    <path d={`M ${n2(-RL * 0.86)} ${n2(-RL * 0.18)} A ${n2(RL * 0.88)} ${n2(RL * 0.88)} 0 0 1 ${n2(RL * 0.18)} ${n2(-RL * 0.86)} A ${n2(RL * 0.97)} ${n2(RL * 0.97)} 0 0 0 ${n2(-RL * 0.86)} ${n2(-RL * 0.18)} Z`} fill={`url(#${id("gl")})`} opacity=".4" />
                                </g>
                                <circle r={RL + 2.5} fill="none" stroke="#FFFFFF" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
                                <circle r={RL + 5} fill="none" stroke="#141414" strokeOpacity=".12" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                            </g>
                        </g>
                    )}

                    {/* buza rotunjită: punct pe pânză, deasupra mijlocului buzei, + linie de reper */}
                    {mode !== "c" && (
                        <>
                            <path className="rpc__dot" d={`M ${lipX} ${-T} h 0`} stroke="#FFFFFF" strokeWidth="8.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                            <path className="rpc__dot" d={`M ${lipX} ${-T} h 0`} stroke="#141414" strokeWidth="5.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                            <path className="rpc__lead" d={`M ${lipX} ${-T - 7} V ${LIP_Y + 6}`} stroke="#141414" strokeOpacity=".6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                        </>
                    )}

                    {/* cotele */}
                    <g stroke="#7E7E79" strokeWidth="1" className="rpc__wit">
                        <path d={`M ${n2(-T - 10)} 0 H ${-DIM - 12} M ${n2(-T - 10)} ${n2(H)} H ${-DIM - 12}`} vectorEffect="non-scaling-stroke" />
                        <path d={`M 0 ${n2(H + T + 10)} V ${n2(H + DIM + 12)} M ${n2(W)} ${n2(H + 10)} V ${n2(H + DIM + 12)}`} vectorEffect="non-scaling-stroke" />
                    </g>
                    <g className="rpc__dl rpc__dl--h" fill="#4F4F4B">
                        <path d={`M ${-DIM} 1 V ${n2(H - 1)}`} stroke="#4F4F4B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                        <path d={`M ${-DIM} 0 l -4.5 14 h 9 Z M ${-DIM} ${n2(H)} l -4.5 -14 h 9 Z`} />
                    </g>
                    <g className="rpc__dl rpc__dl--w" fill="#4F4F4B">
                        <path d={`M 1 ${n2(H + DIM)} H ${n2(W - 1)}`} stroke="#4F4F4B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                        <path d={`M 0 ${n2(H + DIM)} l 14 -4.5 v 9 Z M ${n2(W)} ${n2(H + DIM)} l -14 -4.5 v 9 Z`} />
                    </g>
                </g>
            </svg>

            {/* valorile numără odată cu forma (din geometria interpolată) */}
            <p className="rpc__lbl rpc__lbl--v" style={at(W / 2, H + DIM + 12, "-50%", "0%")}>{fmt(W / S)}{" "}cm</p>
            <p className="rpc__lbl rpc__lbl--v" style={at(-DIM - 14, H / 2, "-100%", "-50%")}>{fmt(H / S)}{" "}cm</p>
            {mode !== "c" && <p className="rpc__lbl rpc__lbl--lip" style={at(lipX, LIP_Y, "-50%", "-100%")}>Rounded lip</p>}
            {loupe && (
                <>
                    <div className="rpc__fbw" style={shift(dF)}>
                        <p className="rpc__lbl rpc__lbl--fb" style={fbLeft ? at(lx - RL - 22, ly - RL * 0.5, "-100%", "-50%") : at(lx, ly - RL - 5 - FBG, "-50%", "-100%")}>{p.front}</p>
                    </div>
                    <div className="rpc__fbw" style={shift(dB)}>
                        <p className="rpc__lbl rpc__lbl--fb" style={fbLeft ? at(lx - RL - 22, ly + RL * 0.5, "-100%", "-50%") : at(lx, ly + RL + 5 + FBG, "-50%", "0%")}>{p.back}</p>
                    </div>
                </>
            )}
        </div>
    )
}

export function ProfileCinema(props: Props) {
    const { name, macro, split = "tb", compact = false, front = "Front", back = "Back", caption, className = "", options, onSelect } = props
    const still = useIsStaticRenderer()
    const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
    const [th, tw] = parseProfile(name)

    // scara comună: cel mai mare profil dintre cele care se pot alege
    const all = (props.range && props.range.length ? props.range : [name]).map(parseProfile)
    const Hm = Math.max(th, ...all.map((q) => q[0])) * S, Wm = Math.max(tw, ...all.map((q) => q[1])) * S

    // transformarea lină între profile (rAF ~650 ms, apoi se oprește)
    const [g, setG] = React.useState<[number, number]>([th, tw])
    const gRef = React.useRef<[number, number]>([th, tw])
    React.useEffect(() => {
        const from = gRef.current
        if (from[0] === th && from[1] === tw) return
        const reduce = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (still || reduce || typeof requestAnimationFrame === "undefined") { gRef.current = [th, tw]; setG([th, tw]); return }
        let raf = 0
        const t0 = performance.now(), D = 650
        const step = (now: number) => {
            const k = Math.max(0, Math.min(1, (now - t0) / D))
            const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
            const v: [number, number] = k >= 1 ? [th, tw] : [from[0] + (th - from[0]) * e, from[1] + (tw - from[1]) * e]
            gRef.current = v
            setG(v)
            if (k < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
        return () => cancelAnimationFrame(raf)
    }, [th, tw, still])

    // intrarea, o singură dată (doar dacă desenul nu e deja în ecran: fără clipire); la final clasele se scot
    const box = React.useRef<HTMLElement>(null)
    const [phase, setPhase] = React.useState<"" | "arm" | "in">("")
    React.useEffect(() => {
        const el = box.current
        if (!el || still || typeof IntersectionObserver === "undefined") return
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const r = el.getBoundingClientRect()
        if (r.top < window.innerHeight * 0.9 && r.bottom > 0) return
        setPhase("arm")
        let tm = 0
        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return
            setPhase("in")
            io.disconnect()
            tm = window.setTimeout(() => setPhase(""), 2700)
        }, { threshold: 0.3 })
        io.observe(el)
        return () => { io.disconnect(); window.clearTimeout(tm) }
    }, [still])

    const rg = React.useMemo(() => rings(Wm, Hm), [Wm, Hm])

    // poza macro: dimensiunile reale (RA_DIMS); 1600 px ajung pentru lupa de pe ecranele 2× (~1,5 px de poză pe px)
    let tex: Tex | null = null
    if (macro && macro.src) {
        const file = (macro.src.split("/").pop() || "").split("?")[0]
        const dm: [number, number] | undefined = RA_DIMS[file]
        const lr = split === "lr"
        const IW = dm ? dm[0] : lr ? 1536 : 2048, IH = dm ? dm[1] : lr ? 2048 : 1536
        const dark = props.darkFront !== undefined ? props.darkFront : /\bblack\b/i.test(macro.alt || "")
        tex = { href: im(macro.src, 1600), lr, IW, IH, dark }
    }
    const label = `Cross-section of the ${name} cm stretcher bar, drawn to scale: ${fmt(tw)} cm wide and ${fmt(th)} cm deep, with the canvas resting on the rounded lip along the outer edge and wrapped around to the back.${macro ? ` Inset: the canvas up close, front and back. ${macro.alt}.` : ""}`
    const common = { uid, H: g[0] * S, W: g[1] * S, Ht: th * S, Wt: tw * S, Hm, Wm, rg, tex, front, back, label }

    // pragul wide → narrow, pentru gama acestei instanțe (stil propriu, fără JavaScript)
    const bp = Math.ceil(geo("w", Hm, Wm, Hm, Wm, true).VW * KMIN)
    const scope = `rpc-${uid}`
    const cq = `@container rpc (max-width:${bp}px){.${scope} .rpc__stage--w{display:none}.${scope} .rpc__stage--n{display:block}}`
    const cls = ["rpc", scope, phase && `rpc--${phase}`, className].filter(Boolean).join(" ")
    return (
        <figure className={cls} ref={box}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            {!compact && tex && <style dangerouslySetInnerHTML={{ __html: cq }} />}
            <div className="rpc__art">
                {/* fără poză macro nu există lupă: o singură scenă, desenul pe toată lățimea */}
                {compact ? <Scene mode="c" {...common} /> : !tex ? <Scene mode="n" {...common} /> : <>
                    <Scene mode="w" {...common} />
                    <Scene mode="n" {...common} />
                </>}
            </div>
            {!compact && onSelect && options && options.length > 1 && (
                <div className="rpc__chips" role="group" aria-label="Stretcher profile shown in the drawing">
                    {options.map((o, k) => (
                        <button key={o} type="button" className="rpc__chip" aria-pressed={o === name} onClick={() => onSelect(k)}>{o}{" "}cm</button>
                    ))}
                </div>
            )}
            {caption && <figcaption className="rpc__cap">{caption}</figcaption>}
        </figure>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaProfile(props: { name: string; compact: boolean; caption: string }) {
    return <ProfileCinema name={props.name || "2 × 4"} compact={props.compact} caption={props.caption || undefined} />
}

addPropertyControls(RaProfile, {
    name: { type: ControlType.Enum, title: "Profile", options: ["1.7 × 3.5", "2 × 3.3", "2 × 4", "2.3 × 5", "3 × 6", "4 × 4"], defaultValue: "2 × 4" },
    compact: { type: ControlType.Boolean, title: "Compact", defaultValue: false },
    caption: { type: ControlType.String, title: "Caption", defaultValue: "Cross-section to scale." },
})
