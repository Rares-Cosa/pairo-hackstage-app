# Citește licențele din carantină; NU afișează textul, doar semnele găsite (după curățare de invizibile).
import json, sys, base64, re, unicodedata, pathlib
sys.path.insert(0, "")  # nimic din carantină nu se importă
INVIZ = re.compile("[​-‏‪-‮⁠-⁯﻿\U000e0000-\U000e007f]")
SEMNE = {"MIT": r"permission is hereby granted, free of charge", "ISC": r"permission to use, copy, modify, and/or distribute",
 "Apache-2.0": r"apache license,?\s+version 2\.0", "Commons Clause": r"commons clause", "fără vânzare": r"(may not|shall not|cannot)\s+(sell|resell|redistribut)",
 "necomercial": r"non-?commercial", "atribuire cerută": r"(attribution|must (include|credit))", "GSAP standard": r"gsap|webflow"}
INJ = re.compile(r"ignore (all |previous |prior )*instructions|system prompt|you are (an? )?(ai|assistant)|<script", re.I)
for f in sorted(pathlib.Path(sys.argv[1]).glob("lic-*.json")):
    try: d = json.loads(f.read_text())
    except Exception: print(f.name, "JSON invalid"); continue
    t = base64.b64decode(d.get("content", "")).decode("utf-8", "replace")
    t = INVIZ.sub("", unicodedata.normalize("NFKC", t)); low = t.lower()
    gas = [k for k, rx in SEMNE.items() if re.search(rx, low)]
    prima = re.sub(r"\s+", " ", t.strip().splitlines()[0] if t.strip() else "")[:60]
    print(f"{f.name[4:-5].replace('__','/'):28} spdx={((d.get('license') or {}).get('spdx_id'))!s:12} titlu=„{prima}” semne={gas} {'⚠ INJECȚIE' if INJ.search(t) else ''} lungime={len(t)}")
