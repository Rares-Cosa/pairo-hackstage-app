import * as React from "react"
import { RaStyle, Button, RaLink } from "./RaSystem.tsx"
import { RA_DATA } from "./RaData.tsx"

// Pagina 404 în sistemul `ra-*`: un H1, o propoziție, două acțiuni și legăturile spre cele 6 linii (ca vizitatorul să nu rămână blocat).

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RaNotFound() {
    const N = RA_DATA.pages.notfound
    const lines = RA_DATA.order.map((k: string) => RA_DATA.lines[k])
    return (
        <div className="ra">
            <RaStyle />
            <section className="ra-sec" aria-labelledby="nf-h1">
                <div className="ra-wrap ra-stack ra-stack--l" style={{ maxWidth: 800 }}>
                    <div className="ra-stack">
                        <p className="ra-muted">Error 404</p>
                        <h1 id="nf-h1" className="ra-d">{N.h1}</h1>
                        <p className="ra-lead">{N.lead}</p>
                    </div>
                    <div className="ra-actions">
                        <Button href="/">Go to the home page</Button>
                        <Button href="/blog/stretched-canvas/our-products" variant="ghost">See all products</Button>
                    </div>
                    <nav aria-label="Product lines">
                        <ul className="ra-tags">{lines.map((l: any) => <li key={l.slug}><RaLink className="ra-tag" href={l.path}>{l.name}</RaLink></li>)}</ul>
                    </nav>
                </div>
            </section>
        </div>
    )
}
