import * as React from "react"
import { useIsStaticRenderer } from "framer"
import { im, srcSet, tone, parseProfile } from "./RaSystem.tsx"

// Modelul 3D al unei pânze pe șasiu, construit piesă cu piesă din dimensiunile reale (cm), ca în pozele produselor:
//   fața grunduită cu muchii rotunjite · laturile pe care pânza e întinsă · banda de pânză îndoită pe spatele ramei, cu capse
//   și colțurile pliate · rama de brad (lată cât profilul) · penele din colțuri · pânza crudă văzută prin ramă
//   · la formatele mari, o bară de rigidizare la mijloc (vizual; regula exactă e de confirmat, design/date/DE-CONFIRMAT.md).
// Texturile NU sunt imagini generate: se calculează în browser din poza macro reală a fiecărei pânze
// (o bucată din fața grunduită și una din fața crudă → culoare cu balansul de alb corectat + hartă de relief pentru țesătură),
// la mărimea reală a țesăturii (o bucată ≈ 1,5 cm, fără cusături), deci de la distanță fața pare netedă, ca în realitate.
// Culoarea spatelui (pânza crudă) = raportul crud / grunduit măsurat pe poza principală a produsului (`back_tint`).
// Lumina = studio foto: softbox față-stânga la distanță finită, umplere, contur, „Khronos PBR Neutral” (culoare fidelă).
// Umbra pe podea e calculată în shader (fără hărți de umbră): închisă și precisă la bază, moale și stinsă spre vârf.
// three.js (0.169.0, ~170 KB) se încarcă doar când modelul se apropie de ecran, după încărcarea paginii. Până atunci (și în editor,
// la „reduced motion” fără interacțiune, sau fără WebGL) se vede poza reală a produsului.

const THREE_URL: string = "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js"
let threeP: Promise<any> | null = null
const loadThree = () => (threeP = threeP || import(/* @vite-ignore */ THREE_URL))
const TILE = 1.5 // cm de pânză într-o bucată de textură
// calibrare de lumină: fața grunduită albă iese ~(223,222,217), puțin peste poza reală a produsului (~212), cu laturile mai închise
const EXPO = 1, KEY = 2.7

type ModelImg = { src: string; alt: string; fit?: string }

function loadImg(src: string): Promise<HTMLImageElement> {
    return new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src })
}
function crop(img: HTMLImageElement, cx: number, cy: number, s: number, size: number) {
    const c = document.createElement("canvas"); c.width = c.height = size
    c.getContext("2d")!.drawImage(img, cx - s / 2, cy - s / 2, s, s, 0, 0, size, size)
    return c
}
function stats(c: HTMLCanvasElement) {
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data
    const n = c.width * c.height, lum = new Float32Array(n)
    let r = 0, g = 0, b = 0, m = 0
    for (let i = 0; i < n; i++) { const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2]; r += R; g += G; b += B; lum[i] = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255; m += lum[i] }
    // filtru „trece-sus”: scade media locală (fereastră ~1/8 din pătrat), rămâne doar țesătura; altfel lumina inegală din poză
    // devine dungi regulate când textura se repetă pe toată pânza
    const s = c.width, R = s >> 4, I = new Float64Array((s + 1) * (s + 1))
    for (let y = 0; y < s; y++) for (let x = 0, row = 0; x < s; x++) { row += lum[y * s + x]; I[(y + 1) * (s + 1) + x + 1] = I[y * (s + 1) + x + 1] + row }
    const box = (x0: number, y0: number, x1: number, y1: number) => I[y1 * (s + 1) + x1] - I[y0 * (s + 1) + x1] - I[y1 * (s + 1) + x0] + I[y0 * (s + 1) + x0]
    const hp = new Float32Array(n)
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const x0 = Math.max(0, x - R), x1 = Math.min(s, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(s, y + R + 1)
        hp[y * s + x] = lum[y * s + x] - box(x0, y0, x1, y1) / ((x1 - x0) * (y1 - y0)) + m / n
    }
    // fără cusături: amestec cu propria copie decalată cu jumătate de pătrat, ponderat spre margini (contrastul păstrat);
    // se repetă normal, fără liniile regulate pe care le dădea repetarea în oglindă
    const half = s >> 1, mean = m / n, tl = new Float32Array(n)
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const t = Math.min(x + 0.5, s - x - 0.5, y + 0.5, s - y - 0.5) / half, u = Math.min(1, t / 0.5), w = u * u * (3 - 2 * u)
        const o = hp[((y + half) % s) * s + ((x + half) % s)]
        tl[y * s + x] = mean + ((hp[y * s + x] - mean) * w + (o - mean) * (1 - w)) / Math.hypot(w, 1 - w)
    }
    return { avg: [r / n, g / n, b / n], lum: tl, mean, size: c.width }
}
// culoarea reală (albedo) × variația fină a țesăturii
function albedo(st: ReturnType<typeof stats>, base: number[], amp: number) {
    const s = st.size, c = document.createElement("canvas"); c.width = c.height = s
    const ctx = c.getContext("2d")!, out = ctx.createImageData(s, s)
    for (let i = 0; i < s * s; i++) {
        const k = 1 + (st.lum[i] - st.mean) * amp
        out.data[i * 4] = Math.max(0, Math.min(255, base[0] * k)); out.data[i * 4 + 1] = Math.max(0, Math.min(255, base[1] * k)); out.data[i * 4 + 2] = Math.max(0, Math.min(255, base[2] * k)); out.data[i * 4 + 3] = 255
    }
    ctx.putImageData(out, 0, 0); return c
}
// harta de relief (normal map) din luminozitatea țesăturii reale (Sobel)
function normals(st: ReturnType<typeof stats>, strength: number) {
    const s = st.size, L = st.lum, c = document.createElement("canvas"); c.width = c.height = s
    const ctx = c.getContext("2d")!, out = ctx.createImageData(s, s)
    const at = (x: number, y: number) => L[((y + s) % s) * s + ((x + s) % s)]
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1))
        const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1))
        let nx = -dx * strength, ny = -dy * strength, nz = 1
        const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l
        const i = (y * s + x) * 4
        out.data[i] = (nx * 0.5 + 0.5) * 255; out.data[i + 1] = (ny * 0.5 + 0.5) * 255; out.data[i + 2] = (nz * 0.5 + 0.5) * 255; out.data[i + 3] = 255
    }
    ctx.putImageData(out, 0, 0); return c
}
// lemn de brad: culoare din pozele ramei + fibră fină (desenată, nu fotografie)
function woodCanvas(base: number[]) {
    const w = 128, h = 512, c = document.createElement("canvas"); c.width = w; c.height = h
    const ctx = c.getContext("2d")!, out = ctx.createImageData(w, h)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        // inelele anuale ale bradului: linii lungi, ușor ondulate, de-a lungul barei
        const ring = Math.sin((x + Math.sin(y * 0.018) * 6 + Math.sin(y * 0.05) * 1.5) * 0.42)
        const late = Math.pow(Math.max(0, ring), 6) // lemnul de toamnă, mai închis
        const k = 1 - 0.16 * late - 0.04 * Math.sin(x * 0.11) - Math.random() * 0.025
        const i = (y * w + x) * 4
        out.data[i] = base[0] * k; out.data[i + 1] = base[1] * (k - 0.02 * late); out.data[i + 2] = base[2] * (k - 0.05 * late); out.data[i + 3] = 255
    }
    ctx.putImageData(out, 0, 0); return c
}

// umbra pe podea, calculată (fără hărți de umbră): pentru fiecare punct al podelei se verifică dacă raza spre lumină trece prin pânză.
// Lângă bază umbra e închisă și precisă, spre vârf se înmoaie și se stinge (ca sub un softbox mare); plus ocluzia de contact.
// O = deplasarea pe podea pentru 1 cm de înălțime (direcția luminii); tălpa = W × a, rotită cu pânza.
const SHADOW_DIR = [-70, 160, 170] // lumina „de umbră”, puțin mai sus decât cheia: umbră scurtă, ca în fotografia de produs
function floorShadow(T: any, lite: boolean) {
    const N = lite ? 16 : 32
    const m = new T.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uCS: { value: new T.Vector2(1, 0) }, uHalf: { value: new T.Vector2(30, 2) }, uO: { value: new T.Vector2(0, 0) }, uH: { value: 80 }, uSoft: { value: 3 } },
        vertexShader: "varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: `uniform vec2 uCS; uniform vec2 uHalf; uniform vec2 uO; uniform float uH; uniform float uSoft; varying vec2 vP;
vec2 rot(vec2 q){ return vec2(uCS.x*q.x - uCS.y*q.y, uCS.y*q.x + uCS.x*q.y); }
float cov(vec2 m, float s){ vec2 k = smoothstep(0.0, 1.0, (uHalf - abs(m)) / (2.5*s) + 0.5); return k.x*k.y; }
void main(){
  vec2 m = rot(vP), om = rot(uO);
  float ao = cov(m, 0.35)*0.5 + cov(m, uSoft)*0.28;
  // doar porțiunea razei (înălțimile h) care poate atinge pânza, cu marginea estompării: restul podelei nu calculează nimic
  vec2 hm = uHalf + 1.25 * (0.5 + uH*0.13) + 1.0;
  float h0 = 0.0, h1 = uH;
  for (int k = 0; k < 2; k++) {
    if (abs(om[k]) < 1e-4) { if (abs(m[k]) > hm[k]) h1 = -1.0; }
    else { float t1 = (m[k] - hm[k]) / om[k], t2 = (m[k] + hm[k]) / om[k]; h0 = max(h0, min(t1, t2)); h1 = min(h1, max(t1, t2)); }
  }
  float c = 0.0, j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); // decalaj diferit pe pixel: fără trepte în umbră
  if (h1 > h0) {
    float st = (h1 - h0) * length(uO) / ${N}.0;
    for (int i = 0; i < ${N}; i++) { float h = h0 + (h1 - h0) * (float(i) + j) / ${N}.0; c = max(c, cov(m - om*h, max(st*1.1, 0.5 + h*0.13)) * (1.0 - 0.8*h/uH)); }
  }
  float a = 1.0 - (1.0 - ao) * (1.0 - c*0.3);
  if (a < 0.004) discard;
  gl_FragColor = vec4(0.0, 0.0, 0.0, a + (j - 0.5) / 255.0);
}`,
    })
    const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), m); mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 1
    return mesh
}
// ocluzia de pe spatele pânzei: lângă bare pânza crudă e mai umbrită (lumina ajunge greu în colțul dintre bară și pânză)
function innerShade(T: any, w: number, h: number, depth: number) {
    const s = Math.max(0.5, depth * 0.35), cw = 256, ch = Math.max(16, Math.round(256 * h / w))
    const c = document.createElement("canvas"); c.width = cw; c.height = ch
    const ctx = c.getContext("2d")!, out = ctx.createImageData(cw, ch)
    const f = (d: number, half: number) => Math.min(1, Math.max(0, (half - Math.abs(d)) / (2.5 * s)))
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
        const x = ((i + 0.5) / cw - 0.5) * w, y = ((j + 0.5) / ch - 0.5) * h, k = (j * cw + i) * 4
        const v = 255 * 0.32 * (1 - Math.sqrt(f(x, w / 2) * f(y, h / 2)))
        out.data[k] = out.data[k + 1] = out.data[k + 2] = v; out.data[k + 3] = 255
    }
    ctx.putImageData(out, 0, 0)
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: 0x000000, alphaMap: new T.CanvasTexture(c), transparent: true, depthWrite: false }))
}

async function makeTextures(T: any, macro: ModelImg, split: string, blackFront: boolean, tint?: number[]) {
    const img = await loadImg(im(macro.src, 1024))
    const w = img.width, h = img.height
    const lr = split === "lr"
    const s = lr ? Math.min(w / 2, h) * 0.7 : Math.min(w, h / 2) * 0.7
    const pri = stats(crop(img, lr ? w * 0.75 : w * 0.5, lr ? h * 0.5 : h * 0.75, s, 256))
    const raw = stats(crop(img, lr ? w * 0.25 : w * 0.5, lr ? h * 0.5 : h * 0.25, s, 256))
    // balansul de alb: grundul alb e alb în realitate; aceeași corecție se aplică și feței crude
    const white = [242, 241, 236]
    const f = blackFront ? [1.04, 1.02, 1] : white.map((v, i) => v / Math.max(30, pri.avg[i]))
    // spatele (pânza crudă) rămâne mai închis decât grundul: aceeași corecție de lumină, dar fără să-l albească
    const fr = blackFront ? f : [235, 233, 226].map((v, i) => v / Math.max(30, pri.avg[i]))
    // culoarea spatelui: raportul crud / grunduit măsurat pe poza produsului (`back_tint`, din construieste_date.py), aplicat pe albul grundului;
    // macro-ul dă doar țesătura (în macro spatele e luminat mult mai tare decât în realitate)
    const rawCol = tint && tint.length === 3 ? white.map((v, i) => v * tint[i]) : raw.avg.map((v, i) => Math.min(220, v * fr[i] * 0.9))
    const priCol = blackFront ? [30, 30, 31] : white
    const tex = (c: HTMLCanvasElement, srgb: boolean, tile = TILE) => {
        const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / tile, 1 / tile); t.anisotropy = 8
        if (srgb) t.colorSpace = T.SRGBColorSpace
        return t
    }
    const woodTex = (base: number[], rot: boolean) => { const t = new T.CanvasTexture(woodCanvas(base)); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(1 / 6, 1 / 24); if (rot) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2 } t.anisotropy = 4; return t }
    return {
        priMap: tex(albedo(pri, priCol, blackFront ? 0.22 : 0.2), true), priNormal: tex(normals(pri, 2.6), false),
        rawMap: tex(albedo(raw, rawCol, 0.08), true), rawNormal: tex(normals(raw, 1.2), false),
        woodV: woodTex([228, 203, 156], false), woodH: woodTex([228, 203, 156], true), keyWood: woodTex([196, 152, 98], false),
    }
}

function buildModel(T: any, tx: any, W: number, H: number, a: number, b: number, lite = false) {
    const g = new T.Group()
    // pe telefon: material standard (luciul țesăturii nu se vede la mărimea aia, iar shaderul fizic e mai scump)
    const Phys = (o: any) => { if (lite) { delete o.sheen; delete o.sheenRoughness; delete o.sheenColor; return new T.MeshStandardMaterial(o) } return new T.MeshPhysicalMaterial(o) }
    // pânza: material fizic cu „sheen” (luciul fin al țesăturii la lumină razantă)
    const canvasM = Phys({ map: tx.priMap, normalMap: tx.priNormal, normalScale: new T.Vector2(0.8, 0.8), roughness: 0.86, metalness: 0, sheen: 0.35, sheenRoughness: 0.8, sheenColor: new T.Color(0xffffff) })
    const creaseM = Phys({ map: tx.priMap, normalMap: tx.priNormal, normalScale: new T.Vector2(0.9, 0.9), roughness: 0.9, color: 0xeceae5, sheen: 0.35, sheenRoughness: 0.8, side: T.DoubleSide })
    const foldEdgeM = new T.MeshStandardMaterial({ color: 0xb9b6ae, roughness: 0.95, side: T.DoubleSide })
    const rawM = Phys({ map: tx.rawMap, normalMap: tx.rawNormal, normalScale: new T.Vector2(0.35, 0.35), roughness: 0.95, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new T.Color(0xf2e6cc), side: T.FrontSide })
    const woodVM = new T.MeshStandardMaterial({ map: tx.woodV, roughness: 0.7 })
    const woodHM = new T.MeshStandardMaterial({ map: tx.woodH, roughness: 0.7 })
    const keyM = new T.MeshStandardMaterial({ map: tx.keyWood, roughness: 0.65 })
    const steelM = new T.MeshStandardMaterial({ color: 0xb4b7bc, roughness: 0.3, metalness: 0.9 })
    let part = "skin"
    const hide: string[] = (typeof window !== "undefined" && (window as any).__raHide) || []
    const add = (geo: any, mat: any, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.name = part; m.visible = !hide.includes(part); g.add(m); return m }

    // 1. pânza întinsă: bloc cu muchii rotunjite (fața + laturile + pliul spre spate), fără capacul din spate
    const r = Math.min(0.45, a * 0.28)
    const sh = new T.Shape()
    sh.moveTo(-W / 2 + r, -H / 2 + r); sh.lineTo(W / 2 - r, -H / 2 + r); sh.lineTo(W / 2 - r, H / 2 - r); sh.lineTo(-W / 2 + r, H / 2 - r); sh.closePath()
    const ex = new T.ExtrudeGeometry(sh, { depth: Math.max(0.05, a - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 8, curveSegments: 1 })
    const pos = ex.getAttribute("position"), uv = ex.getAttribute("uv"), nor = ex.getAttribute("normal")
    const keepP: number[] = [], keepU: number[] = [], keepN: number[] = []
    for (let i = 0; i < pos.count; i += 3) {
        const z0 = pos.getZ(i), z1 = pos.getZ(i + 1), z2 = pos.getZ(i + 2)
        if (Math.max(z0, z1, z2) < -r + 1e-4) continue // capacul din spate: rama se vede prin el
        for (let k = 0; k < 3; k++) { keepP.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k)); keepU.push(uv.getX(i + k), uv.getY(i + k)); keepN.push(nor.getX(i + k), nor.getY(i + k), nor.getZ(i + k)) }
    }
    const skin = new T.BufferGeometry()
    skin.setAttribute("position", new T.Float32BufferAttribute(keepP, 3)); skin.setAttribute("uv", new T.Float32BufferAttribute(keepU, 2)); skin.setAttribute("normal", new T.Float32BufferAttribute(keepN, 3))
    const skinMesh = add(skin, canvasM, 0, 0, -(a - r))

    // 1b. pliurile din colțuri pe laturile de sus și de jos (cum se văd pe stiva de pânze): un triunghi de pânză culcat pe latură,
    //     de la muchia din față a colțului spre spate, cu linia pliului la ~45°. Stă pe latură (y = ±H/2), deci nu se vede din față.
    part = "folds"
    const tri = (pts: number[], mat: any) => {
        const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3))
        geo.setAttribute("uv", new T.Float32BufferAttribute([pts[0], pts[2], pts[3], pts[5], pts[6], pts[8]], 2)); geo.computeVertexNormals(); return add(geo, mat)
    }
    {
        const L = Math.min(a * 0.9, 4), z0 = -r - 0.05, z1 = -a + r * 0.5
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            const y = sy * (H / 2 + 0.035), cx = sx * (W / 2 - r * 0.6)
            tri([cx, y, z0, cx, y, z1, cx - sx * L, y, z1], creaseM)
            // muchia pliului: o fâșie îngustă, puțin mai închisă, de-a lungul diagonalei
            const ux = -sx * L, uz = z1 - z0, len = Math.hypot(ux, uz), nx = (-uz / len) * 0.07, nz = (ux / len) * 0.07, y2 = y + sy * 0.005
            tri([cx, y2, z0, cx - sx * L, y2, z1, cx - sx * L + nx, y2, z1 + nz], foldEdgeM)
        }
    }

    part = "strip"
    // 2. banda de pânză îndoită pe spatele ramei (fața grunduită în afară), lată ~1,8 cm, cu colțurile pliate
    const strip = Math.min(1.8, b * 0.62), zb = -a - 0.02
    const ring = new T.Shape()
    ring.moveTo(-W / 2 + r, -H / 2 + r); ring.lineTo(W / 2 - r, -H / 2 + r); ring.lineTo(W / 2 - r, H / 2 - r); ring.lineTo(-W / 2 + r, H / 2 - r); ring.closePath()
    const hole = new T.Path()
    hole.moveTo(-W / 2 + strip, -H / 2 + strip); hole.lineTo(-W / 2 + strip, H / 2 - strip); hole.lineTo(W / 2 - strip, H / 2 - strip); hole.lineTo(W / 2 - strip, -H / 2 + strip); hole.closePath()
    ring.holes.push(hole)
    const ringMesh = add(new T.ExtrudeGeometry(ring, { depth: 0.06, bevelEnabled: false }), canvasM, 0, 0, zb)
    ringMesh.rotation.y = Math.PI; ringMesh.scale.x = -1 // privește spre spate
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { // pliurile din colțuri: un triunghi ridicat
        const t = new T.Shape(); const c = strip * 1.25
        t.moveTo(0, 0); t.lineTo(c, 0); t.lineTo(0, c); t.closePath()
        const m = add(new T.ExtrudeGeometry(t, { depth: 0.08, bevelEnabled: false }), creaseM, sx * (W / 2 - r), sy * (H / 2 - r), zb - 0.1)
        m.rotation.y = Math.PI; m.scale.set(sx, -sy, 1) // spre interiorul ramei
    }

    part = "bars"
    // 3. rama de brad (lată cât profilul, adâncă cât pânza), puțin în interiorul pânzei
    // rama stă cu ≥ 1 cm în spatele feței: la 5–6 mm îmbinarea de 45° din colț „străbătea” prin pânză în randarea de pe telefon (verificat 9 oct)
    const d = a - Math.max(1, a * 0.3), e = 0.08, Wo = W / 2 - e, Ho = H / 2 - e, gap = 0.04
    // fără bevel pe bare: la colțurile de 45° bevel-ul din three.js scoate vârfuri care străpung fața pânzei (verificat 9 oct)
    const bar = (pts: number[][], mat: any) => { const sh2 = new T.Shape(); sh2.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((q) => sh2.lineTo(q[0], q[1])); sh2.closePath(); return add(new T.ExtrudeGeometry(sh2, { depth: d, bevelEnabled: false }), mat, 0, 0, -a + 0.04) }
    bar([[-Wo + gap, Ho], [Wo - gap, Ho], [Wo - b, Ho - b + gap], [-Wo + b, Ho - b + gap]], woodHM) // sus, capete la 45°
    bar([[-Wo + b, -Ho + b - gap], [Wo - b, -Ho + b - gap], [Wo - gap, -Ho], [-Wo + gap, -Ho]], woodHM) // jos
    bar([[-Wo, -Ho + gap], [-Wo + b - gap, -Ho + b], [-Wo + b - gap, Ho - b], [-Wo, Ho - gap]], woodVM) // stânga
    bar([[Wo - b + gap, -Ho + b], [Wo, -Ho + gap], [Wo, Ho - gap], [Wo - b + gap, Ho - b]], woodVM) // dreapta
    if (Math.max(W, H) >= 90) { // bară de rigidizare pe mijloc, paralelă cu latura scurtă
        if (H >= W) add(new T.BoxGeometry(W - 2 * b - 2 * e, b, d), woodHM, 0, 0, -a + 0.04 + d / 2)
        else add(new T.BoxGeometry(b, H - 2 * b - 2 * e, d), woodVM, 0, 0, -a + 0.04 + d / 2)
    }

    part = "membrane"
    // 4. pânza crudă, văzută prin ramă (spatele pânzei)
    const membrane = add(new T.PlaneGeometry(W - 2 * b + 0.4, H - 2 * b + 0.4), rawM, 0, 0, -0.18)
    membrane.rotation.y = Math.PI
    const mu = membrane.geometry.getAttribute("uv"); for (let i = 0; i < mu.count; i++) mu.setXY(i, mu.getX(i) * (W - 2 * b), mu.getY(i) * (H - 2 * b))
    const occ = innerShade(T, W - 2 * (e + b), H - 2 * (e + b), a); occ.position.z = -0.24; occ.rotation.y = Math.PI; occ.name = "occ"; occ.visible = !hide.includes("occ"); g.add(occ)

    // 5. penele din colțuri (câte două, în formă de L, ca în pozele produselor)
    part = "keys"
    // penele: în fiecare colț interior, două blocuri de lemn mai închis, în trepte (cum se văd în pozele produselor)
    const kA = Math.min(b * 0.95, 3.4), kB = Math.min(b * 0.55, 2), kt = 0.55
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cx = sx * (W / 2 - e - b), cy = sy * (H / 2 - e - b) // colțul interior al ramei
        add(new T.BoxGeometry(kA, kA * 0.62, kt), keyM, cx - sx * kA / 2, cy - sy * kA * 0.31, -a + kt / 2 + 0.02)
        add(new T.BoxGeometry(kB * 0.62, kB, kt), keyM, cx - sx * (kA + kB * 0.31), cy - sy * kB / 2, -a + kt / 2 + 0.02)
        add(new T.BoxGeometry(kB, kB * 0.62, kt), keyM, cx - sx * kB / 2, cy - sy * (kA * 0.62 + kB * 0.31), -a + kt / 2 + 0.02)
    }

    part = "staples"
    // 6. capse pe banda din spate, la ~8 cm, paralele cu marginea
    const st = new T.BoxGeometry(1.0, 0.15, 0.06)
    const place = (x: number, y: number, rot: number) => { const m = add(st, steelM, x, y, zb - 0.04); m.rotation.z = rot }
    const off = r + strip * 0.5
    for (let x = -W / 2 + 5; x <= W / 2 - 5; x += 6.5) { place(x, H / 2 - off, 0); place(x, -H / 2 + off, 0) } // paralele cu marginea, ca în poza reală
    for (let y = -H / 2 + 5; y <= H / 2 - 5; y += 6.5) { place(W / 2 - off, y, Math.PI / 2); place(-W / 2 + off, y, Math.PI / 2) }
    return g
}

export type View = "front" | "side" | "back"

/** Pânza pe șasiu, 3D, din dimensiunile reale. `profile` ex. „2 × 4” (adâncime × lățimea barei, cm). */
export default function CanvasModel(props: { w: number; h: number; profile: string; macro: ModelImg; split?: string; blackFront?: boolean; backTint?: number[]; poster: ModelImg; label: string; height?: number }) {
    const { w, h, profile, macro, split = "tb", blackFront = false, backTint, poster, label, height = 420 } = props
    const still = useIsStaticRenderer()
    const host = React.useRef<HTMLDivElement>(null)
    const api = React.useRef<any>(null)
    const [ready, setReady] = React.useState(false)
    const [view, setView] = React.useState<View>("front")
    const [a, b] = parseProfile(profile)

    // pornește three.js doar aproape de ecran, după încărcarea paginii
    React.useEffect(() => {
        if (still || typeof window === "undefined") return
        const el = host.current
        if (!el || typeof IntersectionObserver === "undefined") return
        let disposed = false, started = false
        const start = async () => {
            if (started) return; started = true
            try {
                const T = await loadThree()
                if (disposed) return
                const tx = await makeTextures(T, macro, split, blackFront, backTint)
                if (disposed) return
                api.current = setup(T, tx, el)
                setReady(true)
            } catch { /* fără WebGL / rețea: rămâne poza reală */ }
        }
        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) { api.current?.pause(); return }
            if (api.current) api.current.resume()
            else {
                const idle = () => { const ric = (window as any).requestIdleCallback; if (ric) ric(start, { timeout: 2500 }); else window.setTimeout(start, 600) }
                if (document.readyState === "complete") idle(); else window.addEventListener("load", idle, { once: true })
            }
        }, { rootMargin: "300px" })
        io.observe(el)
        return () => { disposed = true; io.disconnect(); api.current?.dispose(); api.current = null }
    }, [macro.src, split, blackFront, String(backTint), still])

    React.useEffect(() => { api.current?.rebuild(w, h, a, b) }, [w, h, a, b, ready])
    React.useEffect(() => { api.current?.look(view) }, [view, ready])

    return (
        <div className="ra-m3" style={{ height }} role="img" aria-label={label}>
            <div className="ra-m3__poster" style={{ opacity: ready ? 0 : 1 }}>
                <img src={im(poster.src, 640)} srcSet={srcSet(poster.src, 1024)} sizes="420px" alt="" loading="lazy" decoding="async" />
            </div>
            <div className="ra-m3__gl" ref={host} />
            <div className="ra-m3__views" role="group" aria-label="View">
                {(["front", "side", "back"] as View[]).map((v) => (
                    <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v === "front" ? "Front" : v === "side" ? "Side" : "Back"}</button>
                ))}
            </div>
        </div>
    )

    function setup(T: any, tx: any, el: HTMLDivElement) {
        const touch = window.matchMedia?.("(hover: none)").matches
        // varianta ușoară pentru telefoane / ecrane mici: fără hartă de reflexii, umbra cu mai puține eșantioane, densitate mai mică
        const lite = touch || window.innerWidth < 810
        const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" })
        renderer.setPixelRatio(Math.min(lite ? 1.25 : 2, window.devicePixelRatio || 1))
        renderer.outputColorSpace = T.SRGBColorSpace
        // „Khronos PBR Neutral”: redarea făcută pentru produse, păstrează culoarea reală a materialului (albul rămâne alb, nu gri)
        renderer.toneMapping = T.NeutralToneMapping ?? T.ACESFilmicToneMapping; renderer.toneMappingExposure = lite ? EXPO * 0.84 : EXPO // varianta ușoară n-are hartă de mediu: lumina de umplere e mai tare, expunerea mai mică (aceeași culoare)
        el.appendChild(renderer.domElement)
        renderer.domElement.style.touchAction = "pan-y"
        const scene = new T.Scene()
        const cam = new T.PerspectiveCamera(22, 1, 1, 2000) // teleobiectiv, ca la fotografia de produs: perspectivă mai plată
        // mediu de studio (cameră cu patru panouri de lumină), pentru reflexii și lumină moale pe materiale
        const env = new T.Scene()
        const room = new T.Mesh(new T.BoxGeometry(400, 300, 400), new T.MeshBasicMaterial({ color: 0x9a9894, side: T.BackSide })); env.add(room)
        // softbox mare sus-stânga (cheie), panou de umplere în dreapta, contur din spate-sus, plafon alb
        for (const [x, y, z, w2, h2, k] of [[-140, 120, 110, 180, 140, 6], [170, 50, 40, 120, 170, 2.2], [20, 150, -160, 240, 90, 2.6], [0, 149, 0, 220, 220, 1.4]]) {
            const pl = new T.Mesh(new T.PlaneGeometry(w2, h2), new T.MeshBasicMaterial({ color: new T.Color(k, k, k) })); pl.position.set(x, y, z); pl.lookAt(0, 0, 0); env.add(pl)
        }
        if (!lite) { const pmrem = new T.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(env, 0.04).texture; pmrem.dispose() }
        scene.add(new T.HemisphereLight(0xffffff, 0xd9d4ca, lite ? 1.25 : 0.35))
        // lumina principală = softbox în față-stânga, puțin de sus (ca la fotografia de produs): fața iese albă, laturile puțin mai închise
        //   sursă la distanță finită (de ~4× mărimea pânzei): pe fața mare apare gradientul fin al softbox-ului, ca în fotografia reală
        const key = new T.PointLight(0xffffff, KEY, 0, 2), KEY_DIR = new T.Vector3(-70, 100, 170).normalize()
        const rim = new T.DirectionalLight(0xffffff, 0.5); rim.position.set(40, 90, -140); scene.add(rim)
        scene.add(key)
        const fill = new T.DirectionalLight(0xfff1e2, 0.55); fill.position.set(80, 20, -60); scene.add(fill)
        const floor = floorShadow(T, lite); scene.add(floor)
        const sd = SHADOW_DIR, O = new T.Vector2(-sd[0] / sd[1], -sd[2] / sd[1])
        const pivot = new T.Group(); scene.add(pivot)
        let model: any = null, dims = { W: 50, H: 70, a: 4 }
        // pe telefon (varianta ușoară) fără mișcare continuă: se redesenează doar la rotire / schimbarea vederii
        let ry = -0.42, rx = 0.1, tRy = -0.42, tRx = 0.1, camD = 100, camE = 0.2, drag: any = null, idle = !lite, running = true, raf = 0, t0 = performance.now()
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        const fit = () => {
            const r = el.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix()
            const size = Math.max(dims.W, dims.H * cam.aspect * 0.9)
            const dist = (Math.max(dims.H, dims.W / cam.aspect) * 0.5) / Math.tan((cam.fov * Math.PI) / 360) * 1.32 + size * 0.15
            // camera puțin de sus (~9°, laterala ~15°): se vede latura de sus cu pliurile; tragerea pe verticală mută camera, pânza rămâne dreaptă pe podea
            camD = Math.hypot(dist, dims.H * 0.2); camE = Math.atan2(dims.H * 0.2, dist); aim()
            // planurile camerei strânse în jurul obiectului: precizie de adâncime mare și pe GPU-uri cu buffer de 16 biți (fără „z-fighting”)
            cam.near = Math.max(1, dist - Math.max(dims.W, dims.H) * 1.2); cam.far = dist + Math.max(dims.W, dims.H) * 2.5; cam.updateProjectionMatrix()
            const D = Math.max(dims.W, dims.H) * 4.2; key.position.copy(KEY_DIR).multiplyScalar(D); key.intensity = KEY * D * D // aceeași lumină în centru, la orice mărime
            // podeaua cu umbra: acoperă tălpa + umbra cea mai lungă, la 0,2 mm sub pânză
            const ext = Math.max(dims.W, dims.a) + dims.H * O.length() * 2 + 30; floor.scale.set(ext, ext, 1); floor.position.y = -dims.H / 2 - 0.02
            const u = floor.material.uniforms; u.uHalf.value.set(dims.W / 2, dims.a / 2); u.uO.value.copy(O); u.uH.value = dims.H; u.uSoft.value = Math.max(1.6, Math.min(5, Math.max(dims.W, dims.H) * 0.035))
        }
        const aim = () => { const e = camE + rx; cam.position.set(0, Math.sin(e) * camD, Math.cos(e) * camD); cam.lookAt(0, -dims.H * 0.03, 0) }
        const rebuild = (W: number, H: number, a: number, b: number) => {
            if (model) { pivot.remove(model); model.traverse((o: any) => { o.geometry?.dispose?.(); if (o.name === "occ") { o.material.alphaMap.dispose(); o.material.dispose() } }) }
            dims = { W, H, a }; model = buildModel(T, tx, W, H, a, b, lite); model.position.z = a / 2; pivot.add(model)
            fit(); kick()
        }
        const look = (v: View) => { idle = false; tRx = v === "side" ? 0.2 : 0.1; tRy = v === "front" ? -0.32 : v === "side" ? -1.25 : Math.PI - 0.35; kick() }
        let last = 0
        const loop = (t: number) => {
            raf = 0
            const k = 1 - Math.pow(0.92, Math.min(30, (t - (last || t - 16.7)) / 16.7)); last = t
            if (!running) return
            if (idle && t - t0 > 7000) idle = false // după ~7 s de repaus se oprește: modelul nu mai desenează nimic până îl atingi
            if (idle && !drag && !reduced) tRy = -0.42 + Math.sin((t - t0) / 2600) * 0.32
            ry += (tRy - ry) * k; rx += (tRx - rx) * k
            pivot.rotation.set(0, ry, 0); aim()
            floor.material.uniforms.uCS.value.set(Math.cos(ry), Math.sin(ry)) // umbra urmărește rotirea pânzei
            renderer.render(scene, cam)
            if (Math.abs(tRy - ry) > 0.0005 || Math.abs(tRx - rx) > 0.0005 || (idle && !reduced) || drag) raf = requestAnimationFrame(loop)
        }
        const kick = () => { if (!raf && running) { last = 0; raf = requestAnimationFrame(loop) } }
        const cv = renderer.domElement
        const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, ry: tRy, rx: tRx }; idle = false; cv.setPointerCapture?.(e.pointerId); kick() }
        const move = (e: PointerEvent) => { if (!drag) return; tRy = drag.ry + (e.clientX - drag.x) * 0.012; tRx = Math.max(-0.17, Math.min(0.45, drag.rx + (e.clientY - drag.y) * 0.004)); kick() }
        const up = () => { drag = null }
        cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up)
        const ro = new ResizeObserver(() => { fit(); kick() }); ro.observe(el)
        const vis = () => { running = !document.hidden; kick() }
        document.addEventListener("visibilitychange", vis)
        return {
            rebuild, look,
            pause: () => { running = false },
            resume: () => { running = true; t0 = performance.now(); idle = !lite && !reduced; kick() },
            dispose: () => { running = false; ro.disconnect(); document.removeEventListener("visibilitychange", vis); renderer.dispose(); cv.remove() },
        }
    }
}
