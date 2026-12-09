# Scanare statică (doar citire) a pachetelor din carantină. Afișează DOAR numărători și nume de fișiere sigure.
import re, sys, pathlib, unicodedata
JS = {"retea": r"\b(fetch\s*\(|XMLHttpRequest|WebSocket\s*\(|sendBeacon|EventSource\s*\()",
      "eval": r"\beval\s*\(|new\s+Function\s*\(", "cookie": r"document\.cookie", "stocare": r"\b(localStorage|sessionStorage|indexedDB)\b",
      "proces": r"child_process|require\(['\"](fs|net|http|https|os)['\"]\)|process\.env", "url_extern": r"https?://(?!www\.w3\.org|gsap\.com|greensock\.com|motion\.dev|animejs\.com|github\.com|lenis\.|open-props|radix-ui|utopia\.fyi|fb\.me|reactjs\.org|developer\.mozilla)[a-z0-9.-]+\.[a-z]{2,}",
      "ascuns": r"[​-‏‪-‮⁠-⁤﻿]|\\x[0-9a-f]{2}(\\x[0-9a-f]{2}){20,}|atob\s*\("}
SVG = {"script": r"<\s*script", "evenimente": r"\son[a-z]+\s*=", "javascript": r"javascript:", "extern": r"(xlink:)?href\s*=\s*['\"]https?:",
       "foreignObject": r"<\s*foreignObject", "data_uri": r"data:[a-z]+/", "ascuns": r"[​-‏‪-‮⁠-⁤﻿]"}
CSS = {"import_extern": r"@import\s+url\(\s*['\"]?https?:", "url_extern": r"url\(\s*['\"]?https?:", "expresie": r"expression\s*\(|behavior\s*:|-moz-binding", "ascuns": SVG["ascuns"]}
ok = re.compile(r"^[A-Za-z0-9@._/ -]+$")
for pk in sorted(pathlib.Path(sys.argv[1]).iterdir()):
    if not pk.is_dir(): continue
    tot, gas, fis = {}, {}, 0
    for f in (pk / "x").rglob("*"):
        if not f.is_file(): continue
        ext = f.suffix.lower(); reg = JS if ext in (".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx") else SVG if ext == ".svg" else CSS if ext == ".css" else None
        if not reg: continue
        fis += 1; t = f.read_text(errors="replace")
        for k, rx in reg.items():
            m = re.findall(rx, t, re.I)
            if m:
                tot[k] = tot.get(k, 0) + len(m)
                nume = str(f.relative_to(pk / "x"))
                if ok.match(nume): gas.setdefault(k, set()).add(nume)
    rez = " · ".join(f"{k}:{v} ({len(gas.get(k, []))} fișiere, ex. {sorted(gas.get(k, ['?']))[0][:60]})" for k, v in sorted(tot.items())) or "curat"
    print(f"{pk.name:34} {fis:5} fișiere scanate → {rez}")
