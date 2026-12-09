import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// X5 — Lupă pe textura pânzei (V-E1 doar poze reale; V-G tastatură). Imaginea e <img alt> în HTML.
// Mouse: lupa urmărește cursorul. Atingere: lupa se mută unde atingi. Tastatură: săgețile mută lupa.
interface TextureLoupeProps {
    image: { src: string; srcSet?: string; alt?: string }
    zoom: number
    lens: number
    radius: number
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function TextureLoupe(props: TextureLoupeProps) {
    const {
        image = { src: "https://framerusercontent.com/images/HgtdR1xvj0WWddpL5iqYiBBgx2A.jpeg", alt: "Close-up of raw linen canvas next to its primed white side" },
        zoom = 3, lens = 160, radius = 24,
    } = props
    const ref = React.useRef<HTMLDivElement>(null)
    const [pos, setPos] = React.useState({ x: 0.55, y: 0.5 })
    const [size, setSize] = React.useState({ w: 0, h: 0 })
    React.useEffect(() => {
        const el = ref.current
        if (!el || typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const move = (clientX: number, clientY: number) => {
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        setPos({ x: Math.min(1, Math.max(0, (clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (clientY - r.top) / r.height)) })
    }
    const onKey = (e: React.KeyboardEvent) => {
        const d = 0.04
        const k: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }
        if (!k[e.key]) return
        e.preventDefault()
        setPos((p) => ({ x: Math.min(1, Math.max(0, p.x + k[e.key][0])), y: Math.min(1, Math.max(0, p.y + k[e.key][1])) }))
    }
    const px = pos.x * size.w, py = pos.y * size.h
    return (
        <div
            ref={ref}
            tabIndex={0}
            role="img"
            aria-label={`${image.alt || "Canvas texture"} — magnifier: use the arrow keys to move it`}
            onPointerMove={(e) => move(e.clientX, e.clientY)}
            onPointerDown={(e) => move(e.clientX, e.clientY)}
            onKeyDown={onKey}
            style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", borderRadius: radius, cursor: "zoom-in", touchAction: "pan-y", outlineOffset: 3 }}
        >
            <img src={image.src} srcSet={image.srcSet} alt={image.alt || ""} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            {size.w > 0 && (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute", left: px, top: py, width: lens, height: lens, borderRadius: "50%",
                        transform: "translate(-50%, -50%)", pointerEvents: "none",
                        border: "3px solid #FFFFFF", boxShadow: "0 12px 32px rgba(22,22,22,0.22)",
                        backgroundImage: `url(${image.src})`, backgroundRepeat: "no-repeat",
                        backgroundSize: `${size.w * zoom}px ${size.h * zoom}px`,
                        backgroundPosition: `${-px * zoom + lens / 2}px ${-py * zoom + lens / 2}px`,
                    }}
                />
            )}
        </div>
    )
}

addPropertyControls(TextureLoupe, {
    image: { type: ControlType.ResponsiveImage, title: "Image" },
    zoom: { type: ControlType.Number, title: "Zoom", defaultValue: 3, min: 1.5, max: 6, step: 0.5 },
    lens: { type: ControlType.Number, title: "Lens", defaultValue: 160, min: 80, max: 320, step: 10 },
    radius: { type: ControlType.Number, title: "Radius", defaultValue: 24, min: 0, max: 48, step: 4 },
})
