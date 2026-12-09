import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { useInView } from "framer-motion"

// A7 — Cifră care crește când apare (V-A3: cifra 40px/600, eticheta 17px). Doar cifre confirmate (seo/fapte-firma.md ✅).
// HTML-ul inițial conține valoarea finală (SEO, fără JS, reduced motion).
interface CountUpProps {
    value: number
    from: number
    prefix: string
    suffix: string
    label: string
    color: string
    labelColor: string
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function CountUp(props: CountUpProps) {
    const { value = 2010, from = 1990, prefix = "", suffix = "", label = "Founded in Bacău", color = "#161616", labelColor = "#5B5B57" } = props
    const isStatic = useIsStaticRenderer()
    const ref = React.useRef<HTMLDivElement>(null)
    const inView = useInView(ref, { once: true, amount: 0.6 })
    const [shown, setShown] = React.useState(value)
    React.useEffect(() => {
        if (isStatic || !inView || typeof window === "undefined") return
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        let raf = 0
        const t0 = performance.now(), d = 1400
        const step = (t: number) => {
            const k = Math.min(1, (t - t0) / d)
            const e = 1 - Math.pow(1 - k, 3)
            setShown(Math.round(from + (value - from) * e))
            if (k < 1) raf = requestAnimationFrame(step)
        }
        setShown(from)
        raf = requestAnimationFrame(step)
        return () => cancelAnimationFrame(raf)
    }, [inView, isStatic, from, value])
    return (
        <div ref={ref} style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", gap: 6, fontFamily: "Inter, system-ui, sans-serif" }}>
            <span style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.8px", color, fontVariantNumeric: "tabular-nums" }}>
                {prefix}
                {shown}
                {suffix}
            </span>
            <span style={{ fontSize: 17, fontWeight: 400, lineHeight: 1.5, color: labelColor }}>{label}</span>
        </div>
    )
}

addPropertyControls(CountUp, {
    value: { type: ControlType.Number, title: "Value", defaultValue: 2010, displayStepper: true },
    from: { type: ControlType.Number, title: "From", defaultValue: 1990, displayStepper: true },
    prefix: { type: ControlType.String, title: "Prefix", defaultValue: "" },
    suffix: { type: ControlType.String, title: "Suffix", defaultValue: "" },
    label: { type: ControlType.String, title: "Label", defaultValue: "Founded in Bacău" },
    color: { type: ControlType.Color, title: "Color", defaultValue: "#161616" },
    labelColor: { type: ControlType.Color, title: "Label color", defaultValue: "#5B5B57" },
})
