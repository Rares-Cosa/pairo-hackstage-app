import * as React from "react"
import { RaLink, ProfileDrawing, Button, AddSample, Nw } from "./RaSystem.tsx"

// Pagina „Stretcher bars”, partea detaliată (Rafael, 11.10.2026: „mai detaliat… dimensiunile din 5 în 5 cm; traversele; să înțeleagă oamenii”).
// Datele vin din RaData (generat din design/date/sasiu_reguli.py — aceeași regulă de traverse ca randările Blender): profile, lungimi,
// tabelul de traverse codat (xt), imaginile (randări Blender din dimensiunile reale + fotografii reale decupate, pixelii originali).
// Totul e HTML vizibil (fără tab-uri): tabelele sunt <table>, calculatorul are etichete și rezultat aria-live.

const BARS_CSS = `
.rb-anat{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:48px;align-items:center}
.rb-anat__pic{position:relative;margin:0;border-radius:12px;overflow:hidden;aspect-ratio:4/3;background:radial-gradient(70% 80% at 50% 45%,#5E7F88 0%,var(--stage) 70%)}
.rb-anat__pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.rb-dot{position:absolute;transform:translate(-50%,-50%);width:32px;height:32px;border-radius:999px;display:grid;place-items:center;background:#fff;color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums;box-shadow:0 0 0 4px rgba(255,255,255,.28),0 6px 16px rgba(0,0,0,.25)}
.rb-parts{list-style:none;margin:0;padding:0;display:grid;gap:0;border-top:1px solid var(--line)}
.rb-parts li{display:grid;grid-template-columns:40px minmax(0,1fr);gap:4px 12px;padding:16px 0;border-bottom:1px solid var(--line)}
.rb-parts .rb-n{grid-row:span 2;width:32px;height:32px;border-radius:999px;display:grid;place-items:center;background:var(--stage);color:#fff;font-weight:600}
.rb-parts b{font-weight:600}
.rb-parts span:last-child{grid-column:2;color:var(--ink2)}
.rb-prof{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.rb-prof article{min-width:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto 1fr;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg)}
.rb-prof__pic{position:relative;margin:0;aspect-ratio:4/3;background:radial-gradient(70% 80% at 50% 45%,#5E7F88 0%,var(--stage) 72%)}
.rb-prof__pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.rb-prof__draw{min-width:0;padding:12px 24px 0;height:180px;display:grid;place-items:center}
.rb-prof__draw svg{display:block;width:100%;height:100%;max-width:100%}
.rb-prof__body{min-width:0;display:grid;gap:12px;align-content:start;padding:8px 24px 24px}
.rb-prof h3{margin:0}
.rb-spec{display:grid;margin:0;border-top:1px solid var(--line)}
.rb-spec div{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-bottom:1px solid var(--line)}
.rb-spec dt{color:var(--ink2)}
.rb-spec dd{margin:0;font-weight:600;text-align:right}
.rb-len{display:grid;gap:0;border-top:1px solid var(--line)}
.rb-len__row{display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;padding:20px 0;border-bottom:1px solid var(--line)}
.rb-len__row h3{margin:0}
.rb-len__row p{margin:4px 0 0;color:var(--ink2)}
.rb-chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.rb-chips li{min-width:52px;padding:6px 10px;border:1px solid var(--line);border-radius:999px;text-align:center;font-variant-numeric:tabular-nums;background:var(--bg)}
.rb-chips li.is-5{border-color:#C9D3D5;background:#F3F6F6}
.rb-x{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px;list-style:none;margin:0;padding:0}
.rb-x li{display:grid;gap:10px;justify-items:center;text-align:center;padding:20px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
.rb-x svg{width:100%;max-width:140px;height:auto}
.rb-x b{font-weight:600}
.rb-x span{color:var(--ink2)}
.rb-grid{border-collapse:separate;border-spacing:3px;font-variant-numeric:tabular-nums;min-width:640px}
.rb-grid th{font-weight:600;padding:6px 4px;text-align:center;white-space:nowrap}
.rb-grid td{width:44px;height:36px;text-align:center;border-radius:6px;font-weight:600}
.rb-grid td[data-c="0"]{background:#F3F3F1;color:#5B5B57}
.rb-grid td[data-c="1"]{background:#DCE6E8;color:#24343A}
.rb-grid td[data-c="2"]{background:#B9CDD1;color:#1C2B30}
.rb-grid td[data-c="X"]{background:#8EADB4;color:#101C20}
.rb-grid td[data-c="Y"]{background:#4C6971;color:#fff}
.rb-legend{display:flex;flex-wrap:wrap;gap:8px 20px;margin:0;padding:0;list-style:none}
.rb-legend li{display:flex;align-items:center;gap:8px}
.rb-legend i{width:18px;height:18px;border-radius:4px;display:inline-block}
.rb-calc{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:32px;padding:32px;border-radius:12px;background:var(--bg);border:1px solid var(--line);box-shadow:0 1px 2px rgba(22,22,22,.04),0 24px 48px -36px rgba(22,22,22,.28)}
.rb-calc form{display:grid;gap:16px;align-content:start}
.rb-calc label{display:grid;gap:6px;font-weight:600}
.rb-calc select{min-height:48px;padding:0 14px;border:1px solid #BDBDB8;border-radius:8px;background:#fff;font:inherit;color:var(--ink)}
.rb-calc select:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.rb-calc__two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.rb-calc__out{display:grid;grid-template-columns:minmax(0,1fr) 200px;gap:24px;align-items:start}
.rb-calc__out svg{width:100%;height:auto;max-height:260px}
.rb-calc__list{list-style:none;margin:0;padding:0;display:grid;border-top:1px solid var(--line)}
.rb-calc__list li{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
.rb-calc__list li span:last-child{font-weight:600;text-align:right}
.rb-calc__act{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:16px}
.rb-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;counter-reset:s}
.rb-steps li{display:grid;grid-template-rows:auto auto 1fr;gap:12px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg)}
.rb-steps figure{margin:0;aspect-ratio:4/3;position:relative;background:radial-gradient(70% 80% at 50% 45%,#5E7F88 0%,var(--stage) 72%)}
.rb-steps figure img,.rb-steps figure svg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.rb-steps figure img.is-photo{object-fit:cover}
.rb-steps h3{margin:0;padding:0 20px}
.rb-steps p{margin:0;padding:0 20px 20px;color:var(--ink2)}
.rb-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.rb-gal figure{margin:0;display:grid;gap:8px}
.rb-gal__pic{position:relative;aspect-ratio:4/3;border-radius:12px;overflow:hidden;background:radial-gradient(70% 80% at 50% 45%,#5E7F88 0%,var(--stage) 72%)}
.rb-gal__pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.rb-gal__pic img.is-photo{object-fit:cover}
.rb-gal figcaption{color:var(--ink2)}
@container (max-width:1100px){.rb-prof{grid-template-columns:repeat(2,minmax(0,1fr))}.rb-x{grid-template-columns:repeat(3,minmax(0,1fr))}.rb-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.rb-calc{grid-template-columns:1fr}}
@container (max-width:809.98px){
 .rb-anat{grid-template-columns:1fr;gap:24px}
 .rb-dot{width:28px;height:28px}
 .rb-prof{grid-template-columns:1fr}
 .rb-len__row{grid-template-columns:1fr;gap:12px}
 .rb-x{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 .rb-steps{grid-template-columns:1fr}
 .rb-gal{grid-template-columns:1fr}
 .rb-calc{padding:20px}
 .rb-calc__out{grid-template-columns:1fr}
 .rb-calc__out svg{max-height:200px}
}
`

type BImg = { src: string; alt: string; w?: number; h?: number }
type Prof = Record<string, any>
const pic = (x: BImg | undefined, w: number) => (x ? `${x.src}?scale-down-to=${w}` : "")
const set = (x: BImg) => `${x.src}?scale-down-to=512 512w, ${x.src}?scale-down-to=1024 1024w, ${x.src}?scale-down-to=2048 2048w`
const CODES: Record<string, [number, number]> = { "0": [0, 0], "1": [1, 0], "2": [2, 0], X: [1, 1], Y: [2, 1], Z: [3, 2] }

/** Traversele unei rame (din tabelul generat): [peste latura scurtă, peste latura lungă] sau null (de întrebat). */
export function crossbarsOf(p: Prof, W: number, H: number): [number, number] | null {
    const L: number[] = p.bars || [], xt: string = p.xt || ""
    const i = L.indexOf(Math.min(W, H)), j = L.indexOf(Math.max(W, H)), n = L.length
    if (i < 0 || j < 0 || !xt) return null
    return CODES[xt[i * n - (i * (i - 1)) / 2 + (j - i)]] || null
}

/** Rama văzută din spate, la scară: barele, traversele (verticale v, orizontale h). */
function FrameSvg({ W, H, v, h, bar = 4, label }: { W: number; H: number; v: number; h: number; bar?: number; label: string }) {
    const k = 120 / Math.max(W, H), w = W * k, hh = H * k, b = Math.max(4, bar * k), cb = Math.max(3, b * 0.8)
    const ox = (140 - w) / 2, oy = (140 - hh) / 2
    return (
        <svg viewBox="0 0 140 140" role="img" aria-label={label}>
            <rect x={ox + b / 2} y={oy + b / 2} width={w - b} height={hh - b} fill="none" stroke="#C9A877" strokeWidth={b} />
            <rect x={ox} y={oy} width={w} height={hh} fill="none" stroke="#8A6A3D" strokeWidth="1" />
            {Array.from({ length: v }, (_, i) => <rect key={`v${i}`} x={ox + (w * (i + 1)) / (v + 1) - cb / 2} y={oy + b} width={cb} height={hh - 2 * b} fill="#D9BE8F" stroke="#8A6A3D" strokeWidth=".6" />)}
            {Array.from({ length: h }, (_, i) => <rect key={`h${i}`} x={ox + b} y={oy + (hh * (i + 1)) / (h + 1) - cb / 2} width={w - 2 * b} height={cb} fill="#D9BE8F" stroke="#8A6A3D" strokeWidth=".6" />)}
        </svg>
    )
}

const PARTS: [string, string][] = [
    ["The rounded lip", "The canvas rests on a rounded lip along the outer edge, so it never touches the flat face of the bar."],
    ["45° corners", "The bars are cut at 45° and slot together at the corners, with a slot for the wedges."],
    ["Wedges", "Two hardwood wedges in each corner. Tap them in to tighten the canvas, today or years later."],
    ["Crossbars", "Larger frames get crossbars at the back, so the frame stays square and flat."],
    ["Dried fir", "Dried, finger-jointed fir: straight, light and strong."],
]
// [lățime, înălțime, traverse paralele cu latura scurtă, traverse paralele cu latura lungă] — rame verticale, ca în tabel
const CONFIGS: [number, number, number, number, string, string][] = [
    [50, 60, 0, 0, "No crossbar", "Small formats"],
    [60, 100, 1, 0, "1 crossbar", "Parallel to the short side"],
    [50, 140, 2, 0, "2 crossbars", "Long, narrow formats"],
    [100, 100, 1, 1, "Cross", "Large, near-square formats"],
    [100, 140, 2, 1, "2 crossbars + cross", "The largest formats"],
]
const XNAME: Record<string, string> = { "0": "None", "1": "1 crossbar", "2": "2 crossbars", X: "Cross", Y: "2 + cross", Z: "3 + 2" }

export default function BarsGuide({ line, items }: { line: Record<string, any>; items: Prof[] }) {
    const B: Record<string, BImg> = line.bars || {}
    const withBars = items.filter((p) => p.bars)
    const std = items.find((p) => p.id === "p2x4") || withBars[0]
    // calculatorul
    const [pid, setPid] = React.useState<string>(std?.id || "")
    const cur = withBars.find((p) => p.id === pid) || std
    const lens: number[] = cur?.bars || []
    const near = (x: number) => lens.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), lens[0] || x)
    const [W, setW] = React.useState(60), [H, setH] = React.useState(80)
    const w = lens.includes(W) ? W : near(W), h = lens.includes(H) ? H : near(H)
    const xb = cur ? crossbarsOf(cur, w, h) : null
    const lo = Math.min(w, h), hi = Math.max(w, h)
    const [vv, hh] = xb ? (w >= h ? [xb[0], xb[1]] : [xb[1], xb[0]]) : [0, 0]
    const bars = w === h ? [`4 × ${w} cm`] : [`2 × ${w} cm`, `2 × ${h} cm`]
    const xText = !xb ? "Ask us for this size" : xb[0] + xb[1] === 0 ? "None needed" : [xb[0] ? `${xb[0]} × ${lo} cm` : "", xb[1] ? `${xb[1]} × ${hi} cm` : ""].filter(Boolean).join(" + ")
    const option = `frame ${w} × ${h} cm: bars ${bars.join(" and ")}${xb && xb[0] + xb[1] ? `, crossbars ${xText}` : ""}, wedges`
    // tabelul de traverse pentru profilul standard: laturi din 10 în 10, 30–150 cm
    const gl = [30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140].filter((x) => std?.bars?.includes(x))
    const code = (a: number, b: number) => { const c = crossbarsOf(std, a, b); return c ? Object.keys(CODES).find((k) => CODES[k][0] === c[0] && CODES[k][1] === c[1]) || "?" : "?" }
    const pts: Record<string, [number, number]> = line.anat || {}
    return (
        <>
            <style>{BARS_CSS}</style>

            {/* 1. Anatomia unui șasiu */}
            <section className="ra-sec" aria-labelledby="anat-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">How a stretcher frame works</p>
                        <h2 id="anat-h" className="ra-d">Four bars, two wedges per corner.</h2>
                    </div>
                    <div className="rb-anat">
                        <figure className="rb-anat__pic">
                            {B.anatomie && <img src={pic(B.anatomie, 1600)} srcSet={set(B.anatomie)} sizes="(max-width: 809.98px) calc(100vw - 32px), 700px" alt={B.anatomie.alt} loading="lazy" decoding="async" />}
                            {PARTS.map(([t], i) => { const key = ["lip", "corner", "wedge", "crossbar", "wood"][i]; const p = pts[key]; return p ? <span key={t} className="rb-dot" style={{ left: `${p[0]}%`, top: `${p[1]}%` }} aria-hidden="true">{i + 1}</span> : null })}
                        </figure>
                        <ol className="rb-parts">
                            {PARTS.map(([t, d], i) => <li key={t}><span className="rb-n" aria-hidden="true">{i + 1}</span><b>{t}</b><span>{d}</span></li>)}
                        </ol>
                    </div>
                </div>
            </section>

            {/* 2. Cele șase profile */}
            <section className="ra-sec ra-sec--alt" aria-labelledby="prof-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">The profiles</p>
                        <h2 id="prof-h" className="ra-d">Six profiles, drawn to scale.</h2>
                    </div>
                    <div className="rb-prof">
                        {items.map((p) => {
                            const r: BImg | undefined = B[`profil-${p.id}`]
                            return (
                                <article key={p.id} id={p.id} aria-labelledby={`${p.id}-h`}>
                                    {r && <figure className="rb-prof__pic"><img src={pic(r, 1024)} srcSet={set(r)} sizes="(max-width: 809.98px) calc(100vw - 32px), 400px" alt={r.alt} loading="lazy" decoding="async" /></figure>}
                                    <div className="rb-prof__draw ra-draw ra-draw-on"><ProfileDrawing name={p.name} /></div>
                                    <div className="rb-prof__body">
                                        <h3 id={`${p.id}-h`} className="ra-num">{p.name}</h3>
                                        <dl className="rb-spec">
                                            <div><dt>Use</dt><dd>{p.grade}</dd></div>
                                            <div><dt>Single bars</dt><dd><Nw t={p.bars_text || "Complete frames only"} /></dd></div>
                                            <div><dt>Frames up to</dt><dd><Nw t={p.max} /></dd></div>
                                        </dl>
                                        <p><RaLink className="ra-link" href={`/contact?reason=quote&product=${encodeURIComponent("Stretcher bars")}&profile=${encodeURIComponent(p.name.replace(" cm", ""))}`}>Ask about the {p.name} profile{" "}→</RaLink></p>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* 3. Lungimile, din 5 în 5 cm */}
            <section className="ra-sec" aria-labelledby="len-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">Bar lengths</p>
                        <h2 id="len-h" className="ra-d">Every 5 cm, from 16 to 200 cm.</h2>
                        <p className="ra-lead">The length of a bar is the outside size of the frame: for a 60 × 80 cm canvas you need two 60 cm bars and two 80 cm bars.</p>
                    </div>
                    <div className="rb-len">
                        {items.map((p) => (
                            <div key={p.id} className="rb-len__row">
                                <div><h3 className="ra-num">{p.name}</h3><p>{p.bars ? `${p.bars.length} lengths` : "Complete frames"}</p></div>
                                {p.bars ? (
                                    <ul className="rb-chips" aria-label={`Bar lengths for the ${p.name} profile, in cm`}>
                                        {p.bars.map((x: number) => <li key={x} className={x % 5 === 0 ? "is-5" : undefined}>{x}</li>)}
                                    </ul>
                                ) : <p style={{ margin: 0 }}>{p.frames ? `Supplied as complete frames, ${p.frames}.` : p.canvas ? `Used for our stretched canvas, ${p.canvas}.` : "Ask us for lengths."}</p>}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. Traversele */}
            <section className="ra-sec ra-sec--alt" aria-labelledby="x-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">Crossbars</p>
                        <h2 id="x-h" className="ra-d">The bigger the frame, the more crossbars.</h2>
                        <p className="ra-lead">Crossbars sit at the back and keep large frames square and flat. We fit them in production, according to the size.</p>
                    </div>
                    <ul className="rb-x">
                        {CONFIGS.map(([cw, ch, across, along, t, d]) => (
                            <li key={t}><FrameSvg W={cw} H={ch} v={along} h={across} label={`${t}: frame seen from the back`} /><b>{t}</b><span>{d}</span></li>
                        ))}
                    </ul>
                    {std && gl.length > 3 && (
                        <div className="ra-stack">
                            <h3>Crossbars by size, {std.name} profile</h3>
                            <div className="ra-tablewrap" tabIndex={0} role="region" aria-label={`Crossbars by size for the ${std.name} profile`}>
                                <table className="rb-grid">
                                    <thead><tr><th scope="col">cm</th>{gl.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
                                    <tbody>{gl.map((a) => <tr key={a}><th scope="row">{a}</th>{gl.map((b) => { const c = code(a, b); return <td key={b} data-c={c} title={`${a} × ${b} cm: ${XNAME[c] || "ask us"}`}>{c === "0" ? "–" : c === "X" ? "+" : c === "Y" ? "2+" : c}</td> })}</tr>)}</tbody>
                                </table>
                            </div>
                            <ul className="rb-legend">
                                <li><i style={{ background: "#F3F3F1" }} />– no crossbar</li>
                                <li><i style={{ background: "#DCE6E8" }} />1 crossbar</li>
                                <li><i style={{ background: "#B9CDD1" }} />2 crossbars</li>
                                <li><i style={{ background: "#8EADB4" }} />+ cross</li>
                                <li><i style={{ background: "#4C6971" }} />2+ two crossbars and a cross</li>
                            </ul>
                            <p className="ra-muted">The 4 × 4 cm profile is stiffer and needs fewer crossbars. Sizes outside the table: ask us.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* 5. Calculatorul */}
            {cur && (
                <section className="ra-sec" aria-labelledby="calc-h">
                    <div className="ra-wrap ra-stack ra-stack--l">
                        <div className="ra-stack ra-stack--s">
                            <p className="ra-muted">Plan a frame</p>
                            <h2 id="calc-h" className="ra-d">What you need for one frame.</h2>
                        </div>
                        <div className="rb-calc">
                            <form onSubmit={(e) => e.preventDefault()}>
                                <label>Profile
                                    <select value={cur.id} onChange={(e) => setPid(e.target.value)}>
                                        {withBars.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                </label>
                                <div className="rb-calc__two">
                                    <label>Width (cm)
                                        <select value={w} onChange={(e) => setW(+e.target.value)}>{lens.map((x) => <option key={x} value={x}>{x}</option>)}</select>
                                    </label>
                                    <label>Height (cm)
                                        <select value={h} onChange={(e) => setH(+e.target.value)}>{lens.map((x) => <option key={x} value={x}>{x}</option>)}</select>
                                    </label>
                                </div>
                            </form>
                            <div aria-live="polite">
                                <div className="rb-calc__out">
                                    <ul className="rb-calc__list" aria-label={`For one ${w} × ${h} cm frame`}>
                                        <li><span>Bars</span><span>{bars.join(" + ")}</span></li>
                                        <li><span>Crossbars</span><span>{xText}</span></li>
                                        <li><span>Wedges</span><span>8 (2 per corner)</span></li>
                                        <li><span>Profile</span><span>{cur.name}</span></li>
                                    </ul>
                                    <FrameSvg W={w} H={h} v={vv} h={hh} bar={cur.w} label={`${w} × ${h} cm frame seen from the back, ${xb ? xText.toLowerCase() : "crossbars to confirm"}`} />
                                </div>
                                <div className="rb-calc__act">
                                    <AddSample item={{ product: `Stretcher bars ${cur.name}`, option }} />
                                    <Button href="/contact?reason=quote">Request a quote</Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* 6. Montajul */}
            <section className="ra-sec ra-sec--alt" aria-labelledby="as-h">
                <div className="ra-wrap ra-stack ra-stack--l">
                    <div className="ra-stack ra-stack--s">
                        <p className="ra-muted">Assembly</p>
                        <h2 id="as-h" className="ra-d">From four bars to a tight canvas.</h2>
                    </div>
                    <ol className="rb-steps">
                        <li>
                            <figure>{B.colt && <img src={pic(B.colt, 1024)} alt={B.colt.alt} loading="lazy" decoding="async" />}</figure>
                            <h3>1. Join the corners</h3><p>Push the 45° ends together until the corner closes. The rounded lip goes on the front.</p>
                        </li>
                        <li>
                            <figure><svg viewBox="0 0 160 120" role="img" aria-label="Measuring both diagonals of the frame"><rect x="30" y="20" width="100" height="80" fill="none" stroke="#E7D3AE" strokeWidth="8" /><path d="M34 24 L126 96 M126 24 L34 96" stroke="#fff" strokeWidth="2" strokeDasharray="5 4" /><text x="80" y="114" textAnchor="middle" fill="#fff" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600">A = B</text></svg></figure>
                            <h3>2. Check it is square</h3><p>Measure both diagonals. When they are equal, the frame is square.</p>
                        </li>
                        <li>
                            <figure>{B["back-photo"] && <img className="is-photo" src={pic(B["back-photo"], 1024)} alt={B["back-photo"].alt} loading="lazy" decoding="async" />}</figure>
                            <h3>3. Stretch and staple</h3><p>Stretch the canvas over the lip and staple it on the back, from the middle of each side towards the corners.</p>
                        </li>
                        <li>
                            <figure>{B["colturi-real"] && <img src={pic(B["colturi-real"], 1024)} alt={B["colturi-real"].alt} loading="lazy" decoding="async" />}</figure>
                            <h3>4. Tap in the wedges</h3><p>Put two wedges in each corner and tap them lightly. If the canvas slackens later, tap them again.</p>
                        </li>
                    </ol>
                </div>
            </section>

            {/* 7. Fotografii reale */}
            {(B["traverse-real"] || B["colturi-real"]) && (
                <section className="ra-sec" aria-labelledby="gal-h">
                    <div className="ra-wrap ra-stack ra-stack--l">
                        <div className="ra-stack ra-stack--s">
                            <p className="ra-muted">From our factory</p>
                            <h2 id="gal-h" className="ra-d">Real frames, real bars.</h2>
                        </div>
                        <div className="rb-gal">
                            {["traverse-real", "colturi-real", "grup", "pallet"].map((k) => B[k] && (
                                <figure key={k}>
                                    <div className="rb-gal__pic"><img className={k === "pallet" ? "is-photo" : undefined} src={pic(B[k], 1024)} srcSet={set(B[k])} sizes="(max-width: 809.98px) calc(100vw - 32px), 600px" alt={B[k].alt} loading="lazy" decoding="async" /></div>
                                    <figcaption>{B[k].alt}</figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    )
}
