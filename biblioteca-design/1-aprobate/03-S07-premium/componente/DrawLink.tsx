import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// H3 — Link cu subliniere care se desenează (V-D2). P1: accent-text #B4470C (5.46:1 pe alb). Text 17px/600 Inter; linia apare de la stânga la dreapta la hover/focus.
interface DrawLinkProps {
    label: string
    link: string
    color: string
}

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function DrawLink(props: DrawLinkProps) {
    const { label = "About our factory →", link = "/about", color = "#B4470C" } = props
    const [on, setOn] = React.useState(false)
    return (
        <a
            href={link}
            onMouseEnter={() => setOn(true)}
            onMouseLeave={() => setOn(false)}
            onFocus={() => setOn(true)}
            onBlur={() => setOn(false)}
            style={{
                position: "relative", display: "inline-block", color, textDecoration: "none", paddingBottom: 4,
                fontFamily: "Inter, system-ui, sans-serif", fontSize: 17, fontWeight: 600, lineHeight: 1.5,
                whiteSpace: "nowrap", minWidth: "max-content",
                backgroundImage: `linear-gradient(${color}, ${color})`, backgroundRepeat: "no-repeat",
                backgroundPosition: "0 100%", backgroundSize: on ? "100% 2px" : "0% 2px",
                transition: "background-size 0.45s cubic-bezier(.2,.7,.2,1)",
            }}
        >
            {label}
        </a>
    )
}

addPropertyControls(DrawLink, {
    label: { type: ControlType.String, title: "Label", defaultValue: "About our factory →" },
    link: { type: ControlType.Link, title: "Link", defaultValue: "/about" },
    color: { type: ControlType.Color, title: "Color", defaultValue: "#B4470C" },
})
