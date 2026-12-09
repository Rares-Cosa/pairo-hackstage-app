import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// X6 — Bandă de produse în mișcare lentă, cu buton Pauză (WCAG 2.2.2). Text 40px/600 (V-A3).
// Lista e în HTML o singură dată (copia pentru buclă e aria-hidden). Cu „reduced motion” stă pe loc.
interface ProductRibbonProps {
    items: string[]
    seconds: number
    color: string
    accent: string
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ProductRibbon(props: ProductRibbonProps) {
    const {
        items = ["Stretched canvas", "Stretcher bars", "Canvas fabric", "Canvas pads", "Round & oval canvas", "Frames & easels"],
        seconds = 40, color = "#161616", accent = "#EB6A1C",
    } = props
    const [paused, setPaused] = React.useState(false)
    const [reduce, setReduce] = React.useState(false)
    React.useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return
        const m = window.matchMedia("(prefers-reduced-motion: reduce)")
        setReduce(m.matches)
        if (m.matches) setPaused(true)
    }, [])
    const id = React.useId().replace(/:/g, "")
    const row = (hidden: boolean) => (
        <ul aria-hidden={hidden || undefined} style={{ display: "flex", gap: 48, margin: 0, padding: "0 24px 0 0", listStyle: "none", flexShrink: 0 }}>
            {items.map((t, i) => (
                <li key={i} style={{ whiteSpace: "nowrap", color: i % 2 ? accent : color }}>{t}</li>
            ))}
        </ul>
    )
    return (
        <div style={{ position: "relative", width: "100%", display: "flex", alignItems: "center", gap: 16, fontFamily: "Inter, system-ui, sans-serif" }}>
            <style dangerouslySetInnerHTML={{ __html: `@keyframes rbn${id}{to{transform:translateX(-50%)}}` }} />
            <div style={{ overflow: "hidden", flex: 1, minWidth: 0, maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)" }}>
                <div
                    style={{
                        display: "flex", width: "max-content", fontSize: 40, fontWeight: 600, letterSpacing: "-0.8px", lineHeight: 1.1,
                        animation: `rbn${id} ${seconds}s linear infinite`, animationPlayState: paused ? "paused" : "running",
                    }}
                >
                    {row(false)}
                    {row(true)}
                </div>
            </div>
            <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                aria-label={paused ? "Play the product ribbon" : "Pause the product ribbon"}
                style={{ flexShrink: 0, width: 44, height: 44, borderRadius: 999, border: `1px solid ${color}55`, background: "transparent", color, cursor: "pointer", fontSize: 15 }}
            >
                {paused ? "▶" : "❚❚"}
            </button>
        </div>
    )
}

addPropertyControls(ProductRibbon, {
    items: { type: ControlType.Array, title: "Items", control: { type: ControlType.String }, defaultValue: ["Stretched canvas", "Stretcher bars", "Canvas fabric", "Canvas pads", "Round & oval canvas", "Frames & easels"] },
    seconds: { type: ControlType.Number, title: "Loop (s)", defaultValue: 40, min: 15, max: 120, step: 5 },
    color: { type: ControlType.Color, title: "Color", defaultValue: "#161616" },
    accent: { type: ControlType.Color, title: "Accent", defaultValue: "#EB6A1C" },
})
