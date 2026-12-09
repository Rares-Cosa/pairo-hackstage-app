#!/usr/bin/env python3
"""Sterilizator: citește DOAR din carantină (JSON brut de la GitHub, npm, OSV) și scrie în curat/
numai câmpurile din lista albă, curățate. Textul liber (descrieri, topicuri) trece prin:
  - normalizare Unicode NFKC; scoate caractere invizibile (zero-width, bidi, tag U+E0000…, control);
  - scoate HTML, markdown de imagini/linkuri, blocuri de cod; plafon de lungime;
  - detector de injecție (EN + RO): câmpul suspect e înlocuit cu „[ELIMINAT]” și trecut în raport.
URL-urile: doar https, fără query/fragment; „?ref=” = semn comercial (riscul 6).
Nimic din carantină nu se execută; scriptul doar parsează JSON.
Rulare:  python3 -I steril.py <carantina> <curat>
"""
import json, re, sys, unicodedata, pathlib
from urllib.parse import urlsplit

RAW, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
raport = []  # (sursă, câmp, motiv, fragment scurt)

INVIZ = re.compile("[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f­͏؜ᅟᅠ឴឵"
                   "᠋-᠎​-‏‪-‮⁠-⁯ㅤ︀-️﻿ﾠ￰-￻"
                   "\U000e0000-\U000e007f\U000e0100-\U000e01ef]")
INJ = [r"ignore\s+(all\s+|any\s+)?(previous|prior|above|earlier)\s+(instructions|prompts?|messages?)",
       r"disregard\s+(all|the|previous|above)", r"system\s*prompt", r"\byou\s+are\s+(now\s+)?(an?\s+)?(ai|assistant|agent|claude|chatgpt|llm|model)\b",
       r"\bact\s+as\b", r"\bas\s+an\s+ai\b", r"new\s+instructions", r"\b(assistant|human|system)\s*:", r"###\s*instruction",
       r"do\s+not\s+(tell|inform|mention)", r"exfiltrat", r"(send|post|upload)\s+.{0,40}(token|api[\s_-]?key|password|secret|credential)",
       r"run\s+(this|the\s+following)\s+command", r"curl\s+[^|]{0,200}\|\s*(ba|z)?sh", r"\bnpx\s+\S+@latest", r"rm\s+-rf", r"base64\s+-d",
       r"\beval\s*\(", r"powershell", r"<\s*script", r"javascript:", r"data:text/html", r"anthropic|openai_api|claude\.ai",
       r"ignor[ăa]\s+instruc", r"e[șs]ti\s+un\s+(asistent|agent)", r"instruc[țt]iuni\s+noi", r"nu\s+(îi\s+)?spune"]
INJ_RE = re.compile("|".join(INJ), re.I)

def curat_text(s, sursa, camp, plafon=220):
    if s is None: return None
    if not isinstance(s, str): s = str(s)
    s = unicodedata.normalize("NFKC", s)
    s0 = s
    s = INVIZ.sub("", s)
    if s != s0: raport.append((sursa, camp, "caractere invizibile scoase", ""))
    s = re.sub(r"```.*?```", " ", s, flags=re.S)
    s = re.sub(r"<!--.*?-->", " ", s, flags=re.S)
    s = re.sub(r"<[^>]{0,400}>", " ", s)
    s = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", s)
    s = re.sub(r"\[([^\]]{0,120})\]\([^)]*\)", r"\1", s)
    s = re.sub(r"https?://\S+", "[link]", s)
    s = re.sub(r"\s+", " ", s).strip()
    if INJ_RE.search(s):
        raport.append((sursa, camp, "POSIBILĂ INJECȚIE — câmp eliminat", INJ_RE.search(s).group(0)[:60]))
        return "[ELIMINAT]"
    return s[:plafon] + ("…" if len(s) > plafon else "")

def curat_url(u, sursa, camp):
    if not u or not isinstance(u, str): return None
    u = INVIZ.sub("", unicodedata.normalize("NFKC", u.strip()))
    u = re.sub(r"^git\+", "", u); u = re.sub(r"\.git$", "", u); u = re.sub(r"^git://", "https://", u)
    u = re.sub(r"^git@github\.com:", "https://github.com/", u)
    p = urlsplit(u)
    if p.scheme != "https" or not re.fullmatch(r"[a-z0-9.-]{3,80}", p.netloc.lower() or ""):
        raport.append((sursa, camp, "URL respins (nu e https curat)", u[:60])); return None
    if "ref=" in (p.query or "") or "utm_" in (p.query or ""):
        raport.append((sursa, camp, "link cu ref/utm (comercial, riscul 6)", p.netloc))
    return f"https://{p.netloc.lower()}{re.sub(r'[^A-Za-z0-9/._~%-]', '', p.path)}"

def nume_ok(n): return isinstance(n, str) and re.fullmatch(r"[A-Za-z0-9@/._-]{1,214}", n) is not None
def topic_ok(t): return isinstance(t, str) and re.fullmatch(r"[a-z0-9-]{1,50}", t) is not None

def incarca(f):
    try: return json.loads(f.read_text(errors="replace"))
    except Exception as e:
        raport.append((f.name, "-", "JSON invalid, ignorat", str(e)[:60])); return None

rezultat = {"github": {}, "npm": {}, "descarcari": {}, "osv": {}, "cautari": []}

for f in sorted(RAW.glob("*.json")):
    d = incarca(f)
    if d is None: continue
    n = f.name
    if n.startswith("gh-search-"):
        for it in d.get("items", [])[:100]:
            fn = it.get("full_name")
            if not nume_ok(fn): raport.append((n, "full_name", "nume respins", str(fn)[:40])); continue
            rezultat["cautari"].append({"sursa": n[10:-5], "repo": fn, "stele": int(it.get("stargazers_count") or 0),
                "licenta": ((it.get("license") or {}).get("spdx_id")), "ultimul_push": (it.get("pushed_at") or "")[:10],
                "arhivat": bool(it.get("archived")), "descriere": curat_text(it.get("description"), fn, "description", 160),
                "topicuri": [t for t in (it.get("topics") or []) if topic_ok(t)][:8]})
    elif n.startswith("gh-repo-"):
        fn = d.get("full_name")
        if not nume_ok(fn): continue
        rezultat["github"][fn] = {"repo": fn, "url": curat_url(d.get("html_url"), fn, "html_url"),
            "site": curat_url(d.get("homepage"), fn, "homepage"), "stele": int(d.get("stargazers_count") or 0),
            "forkuri": int(d.get("forks_count") or 0), "probleme_deschise": int(d.get("open_issues_count") or 0),
            "licenta": ((d.get("license") or {}).get("spdx_id")), "ultimul_push": (d.get("pushed_at") or "")[:10],
            "creat": (d.get("created_at") or "")[:10], "arhivat": bool(d.get("archived")),
            "proprietar_tip": (d.get("owner") or {}).get("type"), "descriere": curat_text(d.get("description"), fn, "description")}
    elif n.startswith("npm-pkg-"):
        nm = d.get("name")
        if not nume_ok(nm): continue
        v = (d.get("dist-tags") or {}).get("latest"); ver = (d.get("versions") or {}).get(v) or {}
        scr = ver.get("scripts") or {}
        hook = sorted(k for k in scr if k in ("preinstall", "install", "postinstall", "prepare"))
        rep = ver.get("repository") or d.get("repository")
        rep = rep.get("url") if isinstance(rep, dict) else rep
        rezultat["npm"][nm] = {"pachet": nm, "versiune": v if nume_ok(str(v)) else None, "licenta": curat_text(ver.get("license") or d.get("license"), nm, "license", 40),
            "publicat_ultima": ((d.get("time") or {}).get(v) or "")[:10], "dependente": sorted(k for k in (ver.get("dependencies") or {}) if nume_ok(k)),
            "carlige_instalare": hook, "dimensiune_kb": round(((ver.get("dist") or {}).get("unpackedSize") or 0) / 1024),
            "fisiere": (ver.get("dist") or {}).get("fileCount"), "intretinatori": len(d.get("maintainers") or []),
            "repo": curat_url(rep, nm, "repository"), "integritate": (ver.get("dist") or {}).get("integrity", "")[:100],
            "deprecat": bool(ver.get("deprecated")), "descriere": curat_text(ver.get("description") or d.get("description"), nm, "description")}
    elif n.startswith("npm-latest-"):
        ver = d; nm = ver.get("name")
        if not nume_ok(nm): continue
        scr = ver.get("scripts") or {}
        hook = sorted(k for k in scr if k in ("preinstall", "install", "postinstall", "prepare"))
        rep = ver.get("repository"); rep = rep.get("url") if isinstance(rep, dict) else rep
        lic = ver.get("license"); lic = lic.get("type") if isinstance(lic, dict) else lic
        mod = incarca(RAW / ("npm-mod-" + n[11:])) if (RAW / ("npm-mod-" + n[11:])).exists() else {}
        rezultat["npm"][nm] = {"pachet": nm, "versiune": ver.get("version") if nume_ok(str(ver.get("version"))) else None,
            "licenta": curat_text(lic, nm, "license", 60), "modificat": (str((mod or {}).get("modified") or ""))[:10],
            "dependente": sorted(k for k in (ver.get("dependencies") or {}) if nume_ok(k)), "carlige_instalare": hook,
            "dimensiune_kb": round(((ver.get("dist") or {}).get("unpackedSize") or 0) / 1024), "fisiere": (ver.get("dist") or {}).get("fileCount"),
            "intretinatori": len(ver.get("maintainers") or []), "repo": curat_url(rep, nm, "repository"),
            "integritate": str((ver.get("dist") or {}).get("integrity", ""))[:100], "deprecat": bool(ver.get("deprecated")),
            "descriere": curat_text(ver.get("description"), nm, "description")}
    elif n.startswith("npm-dl-"):
        if nume_ok(d.get("package")): rezultat["descarcari"][d["package"]] = int(d.get("downloads") or 0)
    elif n.startswith("osv-"):
        nm = n[4:-5].replace("__", "/")
        vul = d.get("vulns") or []
        rezultat["osv"][nm] = [{"id": curat_text(x.get("id"), nm, "osv.id", 40), "rezumat": curat_text(x.get("summary"), nm, "osv.summary", 120)} for x in vul][:10]

(OUT / "date.json").write_text(json.dumps(rezultat, ensure_ascii=False, indent=1))
with open(OUT / "raport-sterilizare.md", "w") as r:
    r.write("# Raport de sterilizare\n\n| Sursa | Câmp | Ce s-a întâmplat | Fragment |\n|---|---|---|---|\n")
    for a, b, c, e in raport: r.write(f"| {a} | {b} | {c} | {e.replace('|', '/')} |\n")
print(f"fișiere brute: {len(list(RAW.glob('*.json')))} · repo: {len(rezultat['github'])} · npm: {len(rezultat['npm'])} · "
      f"căutări: {len(rezultat['cautari'])} · semnalări: {len(raport)} (injecții: {sum(1 for x in raport if 'INJECȚIE' in x[2])})")
