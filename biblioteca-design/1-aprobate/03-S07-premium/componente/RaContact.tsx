import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import { RaStyle, RaLink, useSamples, removeSample, writeSamples, readReason } from "./RaSystem.tsx"
import type { RaSample } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"

// Pagina Contact, după alegerea lui Rafael CT1 „One form with a reason selector” (M3 §4 și §7).
// Componenta are două părți, puse în jurul formularului Framer real (care trimite mesajele):
//   part="intro": breadcrumb, H1, introducere, motivele (aceleași ca în câmpul Reason al formularului)
//   part="legal": blocul de date legale UE (doar F-01…F-04 ✅; adresa, telefonul și e-mailul apar după confirmare).
// Textele vin din RaData (pages.contact).

const CSS = `
.ct-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:64px;align-items:start;padding:32px 0 48px}
.ct-reasons{display:grid;border-top:1px solid var(--line)}
.ct-reasons div{display:grid;grid-template-columns:160px 1fr;gap:16px;padding:14px 0;border-bottom:1px solid var(--line)}
.ct-reasons dt{font-weight:600}
.ct-reasons dd{color:var(--ink2)}
.ct-legal{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--line)}
.ct-legal div{display:grid;gap:4px;padding:16px 16px 0 0}
.ct-legal dt{color:var(--ink2)}
.ct-legal dd{font-weight:600}
.ct-req{display:grid;gap:4px;padding:16px 20px;border-radius:16px;background:var(--bg2);border:1px solid var(--line)}
.ct-req__list{display:grid;list-style:none;margin:4px 0 0;padding:0}
.ct-req__list li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 16px;padding:4px 0;border-top:1px solid var(--line)}
.ct-req__act{display:flex;gap:20px;align-items:center}
.ct-req__x{border:0;background:none;padding:0;font:inherit;color:var(--ink2);text-decoration:underline;cursor:pointer;min-height:44px}
@container (max-width:1100px){.ct-hero{grid-template-columns:1fr;gap:32px}.ct-legal{grid-template-columns:1fr 1fr}}
@container (max-width:809.98px){.ct-reasons div{grid-template-columns:1fr;gap:2px}.ct-legal div{padding:12px 12px 12px 0}}
`

const REASONS: Record<string, string> = { samples: "Samples", quote: "Quote", "private-label": "Private label", documents: "Documents", other: "Other" }
// Scrie în câmpul formularului Framer ca un vizitator (setter nativ + evenimente), ca formularul să trimită valoarea.
function setField(el: HTMLTextAreaElement | HTMLSelectElement, v: string) {
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLTextAreaElement.prototype
    Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, v)
    el.dispatchEvent(new Event("input", { bubbles: true }))
    el.dispatchEvent(new Event("change", { bubbles: true }))
}
const startText = (l: RaSample[], reason: string) =>
    l.length ? `${reason === "quote" ? "Please send a quote for:" : "I would like samples of:"}\n${l.map((x) => `- ${x.product}${x.option ? `, ${x.option}` : ""}`).join("\n")}\nQuantities: ` : ""

/** Lista de mostre (vezi RaSystem): rezumat cu „Change” / „Remove” pe fiecare produs; Reason și mesajul de început puse în
 *  formularul Framer. Mesajul se rescrie doar dacă vizitatorul n-a scris altceva. După trimitere, lista se golește. */
function SampleList() {
    const list = useSamples()
    const [reason, setReason] = React.useState("")
    const written = React.useRef("")
    React.useEffect(() => { setReason(readReason()) }, [])
    React.useEffect(() => {
        const r = REASONS[reason] || (list.length ? "Samples" : "")
        const text = startText(list, reason)
        let tries = 0, timer = 0
        const fill = () => {
            const sels = document.querySelectorAll<HTMLSelectElement>('select[name="Reason"]')
            const msgs = document.querySelectorAll<HTMLTextAreaElement>('textarea[name="Message"]')
            if (!sels.length && !msgs.length && tries++ < 20) { timer = window.setTimeout(fill, 150); return }
            if (r) sels.forEach((sel) => { if ([...sel.options].some((o) => o.value === r)) setField(sel, r) })
            msgs.forEach((m) => { if (!m.value || m.value === written.current) setField(m, text) })
            written.current = text
        }
        fill()
        return () => window.clearTimeout(timer)
    }, [list, reason])
    React.useEffect(() => {
        const sent = (e: Event) => { if ((e.target as HTMLElement)?.querySelector?.('textarea[name="Message"]')) writeSamples([]) }
        document.addEventListener("submit", sent, true)
        return () => document.removeEventListener("submit", sent, true)
    }, [])
    if (!list.length) return null
    return (
        <div className="ct-req" role="region" aria-label="Your sample list">
            <p className="ra-muted">Your sample list ({list.length})</p>
            <ul className="ct-req__list">
                {list.map((x) => (
                    <li key={x.product + (x.option || "")}>
                        <span><strong>{x.product}</strong>{x.option ? ` · ${x.option}` : ""}</span>
                        <span className="ct-req__act">
                            {x.from && <RaLink className="ra-link" href={x.from}>Change</RaLink>}
                            <button type="button" className="ct-req__x" onClick={() => removeSample(x)} aria-label={`Remove ${x.product} from the list`}>Remove</button>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaContact(props: { part: "intro" | "legal" }) {
    const C = RA_DATA.pages.contact
    if (props.part === "legal") {
        return (
            <div className="ra">
                <RaStyle />
                <style dangerouslySetInnerHTML={{ __html: CSS }} />
                <section className="ra-sec ra-sec--alt" aria-labelledby="ct-legal-h">
                    <div className="ra-wrap ra-stack ra-stack--l">
                        <h2 id="ct-legal-h" className="ra-d">Company details</h2>
                        <dl className="ct-legal">
                            {RA_DATA.pages.about.legal.filter(([k]: string[]) => k !== "Founded").map(([k, v]: string[]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                            {RA_DATA.pages.contact.email && <div><dt>Email</dt><dd><a className="ra-link" href={`mailto:${RA_DATA.pages.contact.email}`}>{RA_DATA.pages.contact.email}</a></dd></div>}
                        </dl>
                        <p className="ra-muted">Looking for a product first? <RaLink className="ra-link" href="/blog/stretched-canvas/our-products">See all products{"\u00a0"}→</RaLink></p>
                    </div>
                </section>
            </div>
        )
    }
    return (
        <div className="ra">
            <RaStyle />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <section className="ra-wrap" aria-labelledby="ct-h1">
                <nav className="ra-crumbs" aria-label="Breadcrumb" style={{ paddingTop: 24 }}>
                    <ol><li><RaLink href="/">Home</RaLink></li><li><span aria-current="page">Contact</span></li></ol>
                </nav>
                <div className="ct-hero">
                    <div className="ra-stack ra-enter">
                        <h1 id="ct-h1" className="ra-d">{C.h1}</h1>
                        <p className="ra-lead">{C.lead}</p>
                        {C.email && <p className="ra-lead">Or write to us at <a className="ra-link" href={`mailto:${C.email}`}>{C.email}</a>.</p>}
                        <SampleList />
                    </div>
                    <dl className="ct-reasons" aria-label="What you can ask us for">
                        {C.reasons.map(([k, v]: string[]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                    </dl>
                </div>
            </section>
        </div>
    )
}

addPropertyControls(RaContact, {
    part: { type: ControlType.Enum, title: "Part", options: ["intro", "legal"], optionTitles: ["Intro", "Legal details"], defaultValue: "intro" },
})
