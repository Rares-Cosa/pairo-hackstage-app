// Conținutul comun al machetelor din atlasul de stiluri. DOAR fapte care sunt deja pe site sau cu ✅ în seo/fapte-firma.md
// (F-04, F-09, F-13…F-27). Specificațiile de produs sunt cele afișate acum pe site (P-01…P-07, încă ⏳ la confirmare).
// Pozele sunt fotografiile reale ale firmei, descărcate de pe CDN-ul propriu Framer în ./img (WebP). Fără imagini AI.
window.RA = {
  brand: "Rafaelo Art", mark: "Rafaelo ARTIST", legal: "RAFAELO ART SRL", city: "Bacău, Romania",
  since: "2003", srl: "2010", team: "About 30 people",
  h1: "Stretched canvas and stretcher bars, made in Romania",
  lead: "We make stretched canvas, stretcher bars and canvas on rolls in our own factory in Bacău — for art-supply chains, distributors and private label.",
  motto: "To grow together — stronger, steadier, looking to the future in a world that keeps changing.",
  motto2: "We make art with love and passion. We are not perfect — we aim for it every day.",
  nav: ["Products", "Factory", "Our story", "Contact"],
  cta: "Request samples",
  lines: [
    { n: "Stretched canvas", s: "10 canvas types · 200–430 gsm", f: "Cotton, cotton-blend and linen, stretched on our own bars.", img: "stack", p: "p-canvas" },
    { n: "Stretcher bars", s: "6 profiles · up to 190 × 300 cm", f: "Fir and pine, finger-jointed, in bulk quantities.", img: "bars", p: "d-2x4" },
    { n: "Canvas fabric", s: "10 rolls · 150–210 cm × 10 m", f: "The same canvas we stretch, on rolls.", img: "rolls", p: "m-cotton" },
    { n: "Canvas pads", s: "A3 · A4 · A5 · 10 sheets", f: "Primed three times, acid-free.", img: "p-pads", p: "p-pads" },
    { n: "Round and oval canvas", s: "Ø 20–125 cm", f: "Cotton 280 gsm on an MDF profile.", img: "p-round", p: "p-round" },
    { n: "Frames and easels", s: "3 frames · 5 easels", f: "Wood, for studio, desk and outdoors.", img: "p-frame", p: "p-frame" }
  ],
  canvases: [
    { n: "Studio 250", g: 250, f: "Cotton", m: "m-cotton" },
    { n: "Professional 280", g: 280, f: "75% cotton, 25% polyester", m: "m-linen" },
    { n: "Black 280", g: 280, f: "75% cotton, 25% polyester", m: "m-black" },
    { n: "Verdi 360", g: 360, f: "Cotton", m: "m-linen2" },
    { n: "Pure Cotton 300", g: 300, f: "100% cotton", m: "m-cotton2" },
    { n: "Pure Cotton 310", g: 310, f: "100% cotton", m: "m-coarse" },
    { n: "Cotton Fine 410", g: 410, f: "100% cotton", m: "m-twill" },
    { n: "Extra Fine 200", g: 200, f: "100% cotton", m: "m-olive" },
    { n: "Linen 380", g: 380, f: "100% linen", m: "m-rawlinen" },
    { n: "Linen 430", g: 430, f: "100% linen", m: "m-linen3" }
  ],
  profiles: [
    { n: "1.7 × 3.5 cm", g: "Economy", max: "100 × 100 cm", d: "d-17x35" },
    { n: "2 × 3.3 cm", g: "Studio", max: "100 × 100 cm", d: "d-2x33" },
    { n: "2 × 4 cm", g: "Professional", max: "120 × 120 cm", d: "d-2x4" },
    { n: "2.3 × 5 cm", g: "Professional", max: "120 × 150 cm", d: "d-23x5" },
    { n: "3 × 6 cm", g: "Professional", max: "120 × 150 cm", d: "d-3x6" },
    { n: "4 × 4 cm", g: "Professional", max: "190 × 300 cm", d: "d-4x4" }
  ],
  steps: [
    { n: "The bars", d: "We cut and join the stretcher bars in finger-jointed fir and pine.", img: "bars" },
    { n: "The canvas", d: "Cotton, cotton-blend and linen canvas waits on rolls in our warehouse.", img: "rolls" },
    { n: "Stretching", d: "We stretch the canvas over the bars and fold the corners.", img: "stack" },
    { n: "The back", d: "The canvas is stapled on the back, with wedges at the corners for tension.", img: "back" },
    { n: "Packing", d: "We pack every order at the factory.", img: "packing" }
  ],
  story: [
    { y: "1995", t: "A passion for painting", img: "h-founder" },
    { y: "2003", t: "We start making canvas", img: "h-2003" },
    { y: "2008", t: "A wider range", img: "h-2008" },
    { y: "2010", t: "RAFAELO ART SRL" },
    { y: "2015", t: "Export begins", img: "h-2015" },
    { y: "2020", t: "Cleaner manufacturing", img: "h-2020" },
    { y: "Today", t: "About 30 people, six product lines" }
  ],
  terms: [
    ["First order", "50% before production, 50% when the goods arrive."],
    ["Samples", "Free, so you can judge the canvas in your own hands first."],
    ["Custom", "The canvas you want, in the range you want."],
    ["Prices", "Stable, with a price-to-quality ratio we keep."],
    ["Transport", "Arranged by us, or by you."],
    ["Labelling", "An EAN code on every box and every pallet."]
  ],
  founder: { n: "Adrian Roșu", r: "Founder, plastic artist", q: "In 1995, I discovered my passion for painting." }
};
window.IMG = (k) => "img/" + k + (k === "logo" ? ".png" : ".webp");
