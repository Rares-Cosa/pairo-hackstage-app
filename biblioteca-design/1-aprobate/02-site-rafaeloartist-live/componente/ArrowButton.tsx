import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// H4 — Buton cu săgeată în cerc (REGULI-AFISARE v2.0 V-D1, V-F, V-G). Paleta P1: accent #EB6A1C cu text #161616 (5.7:1). Text 17px/600 Inter, înălțime 52px, rază 999.
// La hover/focus cercul alunecă și se rotește; cu „reduced motion” se schimbă doar culoarea.
interface ArrowButtonProps {
    label: string
    link: string
    variant: "primary" | "light" | "outline"
    newTab: boolean
}

const LOOK = {
    primary: { bg: "#EB6A1C", fg: "#161616", circle: "#161616", arrow: "#FFFFFF", border: "transparent" },
    light: { bg: "#FFFFFF", fg: "#161616", circle: "#161616", arrow: "#FFFFFF", border: "transparent" },
    outline: { bg: "transparent", fg: "#161616", circle: "#161616", arrow: "#FFFFFF", border: "#7E7E79" },
}

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function ArrowButton(props: ArrowButtonProps) {
    const { label = "Request samples", link = "/contact", variant = "primary", newTab = false } = props
    const c = LOOK[variant] || LOOK.primary
    const [on, setOn] = React.useState(false)
    const [reduce, setReduce] = React.useState(false)
    React.useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return
        const m = window.matchMedia("(prefers-reduced-motion: reduce)")
        setReduce(m.matches)
        const f = (e: MediaQueryListEvent) => setReduce(e.matches)
        m.addEventListener?.("change", f)
        return () => m.removeEventListener?.("change", f)
    }, [])
    return (
        <a
            href={link}
            target={newTab ? "_blank" : undefined}
            rel={newTab ? "noopener" : undefined}
            onMouseEnter={() => setOn(true)}
            onMouseLeave={() => setOn(false)}
            onFocus={() => setOn(true)}
            onBlur={() => setOn(false)}
            style={{
                position: "relative", display: "inline-flex", alignItems: "center", gap: 16, height: 52,
                padding: "0 6px 0 24px", borderRadius: 999, background: c.bg, color: c.fg,
                border: `1px solid ${c.border}`, textDecoration: "none", whiteSpace: "nowrap",
                fontFamily: "Inter, system-ui, sans-serif", fontSize: 17, fontWeight: 600, lineHeight: 1.5,
                minWidth: "max-content", boxSizing: "border-box", outlineOffset: 3,
            }}
        >
            <span>{label}</span>
            <span
                aria-hidden="true"
                style={{
                    width: 40, height: 40, borderRadius: 999, background: c.circle, color: c.arrow,
                    display: "grid", placeItems: "center", fontSize: 17,
                    transform: on && !reduce ? "translateX(4px) rotate(-45deg)" : "none",
                    transition: reduce ? "none" : "transform 0.35s cubic-bezier(.2,.7,.2,1)",
                }}
            >
                →
            </span>
        </a>
    )
}

addPropertyControls(ArrowButton, {
    label: { type: ControlType.String, title: "Label", defaultValue: "Request samples" },
    link: { type: ControlType.Link, title: "Link", defaultValue: "/contact" },
    variant: { type: ControlType.Enum, title: "Variant", options: ["primary", "light", "outline"], optionTitles: ["Primary", "Light", "Outline"], defaultValue: "primary" },
    newTab: { type: ControlType.Boolean, title: "New tab", defaultValue: false },
})
