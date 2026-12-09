#!/usr/bin/env python3
"""Împachetează module ES deja sterilizate (din 7-externe/biblioteci) într-un script clasic, ca să meargă și din file://
(Chrome nu încarcă module ES de pe disc). Codul bibliotecilor rămâne neschimbat: e pus ca text, transformat în Blob la rulare,
iar importurile relative sunt legate între ele. Rulare: python3 -I construieste_module.py <7-externe>"""
import json, re, sys, pathlib, hashlib
E = pathlib.Path(sys.argv[1]); B = E / "biblioteci"
# nume logic -> fișier; importurile din fiecare modul se rescriu spre numele logice
MOD = {
  "esm-env": "esm-env-shim.mjs",
  "nf/ssr": "number-flow@0.6.2/ssr-DvIINv8w.mjs", "nf/plugins": "number-flow@0.6.2/plugins.mjs", "nf/csp": "number-flow@0.6.2/csp.mjs",
  "nf/lite": "number-flow@0.6.2/lite.mjs", "nf/index": "number-flow@0.6.2/index.mjs",
  "auto-animate": "auto-animate@0.11.0/index.mjs",
}
REL = {"./ssr-DvIINv8w.mjs": "nf/ssr", "./plugins.mjs": "nf/plugins", "./csp.mjs": "nf/csp", "./lite.mjs": "nf/lite", "./index.mjs": "nf/index", "esm-env": "esm-env"}
surse, dep = {}, {}
for k, f in MOD.items():
    t = (B / f).read_text()
    found = set()
    def rep(m):
        spec = m.group(2)
        if spec not in REL: raise SystemExit(f"import necunoscut în {f}: {spec}")
        found.add(REL[spec]); return f'{m.group(1)}"@@{REL[spec]}@@"'
    t = re.sub(r'(\bfrom\s*|\bimport\s*)["\']([^"\']+)["\']', rep, t)
    surse[k], dep[k] = t, sorted(found)
amp = {k: hashlib.sha256((B / f).read_bytes()).hexdigest()[:16] for k, f in MOD.items()}
js = f"""/* GENERAT de sterilizare/construieste_module.py — nu se editează de mână.
   Conține, ca text, module ES verificate din 7-externe/biblioteci (number-flow 0.6.2, @formkit/auto-animate 0.11.0) + shim esm-env.
   Amprente SHA-256 (primele 16): {json.dumps(amp)} */
(function () {{
  var S = {json.dumps(surse)}, D = {json.dumps(dep)}, U = {{}};
  function url(k) {{
    if (U[k]) return U[k];
    var t = S[k]; D[k].forEach(function (d) {{ t = t.split('"@@' + d + '@@"').join('"' + url(d) + '"'); }});
    return (U[k] = URL.createObjectURL(new Blob([t], {{ type: "text/javascript" }})));
  }}
  window.ModuleGalerie = {{
    numberFlow: function () {{ return import(url("nf/index")); }},
    autoAnimate: function () {{ return import(url("auto-animate")); }}
  }};
}})();
"""
(B / "module-galerie.js").write_text(js)
print("module-galerie.js:", round(len(js) / 1024), "KB ·", amp)
