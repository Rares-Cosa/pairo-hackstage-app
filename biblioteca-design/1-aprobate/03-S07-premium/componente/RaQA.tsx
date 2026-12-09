import * as React from "react"
import SiteHeader from "./SiteHeader.tsx"

// TEMPORAR — doar pentru verificarea vizuală a stărilor interactive (pagina /qa-tmp, ștearsă după captură).
// Arată meniul de telefon deschis (390 px) și panoul Products deschis (1200 px).

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaQA() {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 40, alignItems: "flex-start", padding: 0, background: "#888" }}>
            <div style={{ width: 390, height: 900, background: "#fff", position: "relative" }}><SiteHeader {...({ initialState: "drawer" } as any)} /></div>
            <div style={{ width: 1200, height: 900, background: "#fff", position: "relative" }}><SiteHeader {...({ initialState: "panel" } as any)} /></div>
        </div>
    )
}
