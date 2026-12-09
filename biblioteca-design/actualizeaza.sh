#!/bin/bash
# Biblioteca de design: copiază din proiecte tot ce avem (animații, hover, iconițe, stiluri, componente).
# Rulare oricând se schimbă o sursă:  bash "~/claude-code-project/biblioteca-design/actualizeaza.sh"
# Copiile sunt instantanee; sursa adevărată rămâne în proiect (calea e scrisă în CITESTE-MA.md).
# Nu copiază: chei, config cu chei (config.js, .env), date de business (RaData.tsx), poze mari.
set -u
B="$(cd "$(dirname "$0")" && pwd)"
H="$HOME"
FR="$H/Desktop/Dekstop/framer-website-rafaeloart/design"
lipsa=()

c() { # c <sursă> <folder destinație> [nume nou]
  local src="$1" dst="$B/$2"; mkdir -p "$dst"
  if [ -e "$src" ]; then cp -R "$src" "$dst/${3:-}"; else lipsa+=("$src"); fi
}

# curăță doar folderele generate (CITESTE-MA.md și scriptul rămân)
rm -rf "$B"/1-aprobate "$B"/2-aplicatii-in-uz "$B"/3-laborator-neales "$B"/4-respinse "$B"/5-iconite "$B"/6-reguli

# ── 1. APROBATE de Rafael ─────────────────────────────────────────────
D=1-aprobate/01-sticla-lichida-FABRICA
c "$H/.claude/skills/design-rafael/references/sticla-lichida.md" $D
c "$H/fabrica/design/fabrica-panou-glass.html" $D
c "$H/fabrica/app/ui/input.css" $D fabrica-input.css
c "$H/fabrica/app/ui/tailwind.config.js" $D fabrica-tailwind.config.js
c "$H/fabrica/app/static/app.css" $D fabrica-app.css

D=1-aprobate/02-site-rafaeloartist-live
for f in "$FR"/main-cod/*.tsx; do [ "$(basename "$f")" = RaData.tsx ] || c "$f" $D/componente; done
c "$FR/SISTEM-COD.md" $D
c "$FR/REGULI-AFISARE.md" $D
c "$FR/tokens.json" $D

D=1-aprobate/03-S07-premium
for f in "$FR"/componente/*.tsx; do [ "$(basename "$f")" = RaData.tsx ] || c "$f" $D/componente; done

D=1-aprobate/04-pontaj-TV
for f in index.html style.css animations.js messages.js; do c "$H/eleazar-audit-wt/scripts/pontaj-pi/kiosk/$f" $D; done

D=1-aprobate/05-catalog-tipar-rafaelo
c "$H/catalog-rafaelo-ro/v5/SISTEM.md" $D

# ── 2. APLICAȚII ÎN UZ (tehnic) ───────────────────────────────────────
D=2-aplicatii-in-uz/pinohub
c "$H/pinohub-business/src/styles.css" $D
c "$H/pinohub-business/src/components/ui" $D componente-ui
D=2-aplicatii-in-uz/eleazar
c "$H/eleazar-audit-wt/src/index.css" $D
c "$H/eleazar-audit-wt/src/App.css" $D
c "$H/eleazar-audit-wt/tailwind.config.ts" $D
D=2-aplicatii-in-uz/rezervari-ahc
mkdir -p "$B/$D"
if [ -f "$H/Applications/rezervari-ahc-web/index.html" ]; then
  awk '/<style/{f=1;next} /<\/style>/{f=0} f' "$H/Applications/rezervari-ahc-web/index.html" > "$B/$D/stiluri.css"
else lipsa+=("rezervari-ahc-web/index.html"); fi
D=2-aplicatii-in-uz/pinoart-descrieri
c "$H/Downloads/pinoart-design-system.md" $D
c "$H/Downloads/pinoart-design-system-specimen.html" $D
c "$H/pinoart-canvas-description.html" $D

# ── 3. LABORATOR — arătate, neselectate (idei, nu direcții) ───────────
c "$FR/catalog-animatii" 3-laborator-neales animatii-A1-A8
D=3-laborator-neales/atlas-17-stiluri
c "$FR/atlas-stiluri/publicare/." $D
c "$FR/atlas-stiluri/CITESTE-MA.md" $D
D=3-laborator-neales/galerie-5-directii-03.11
for f in aurora cinematic editorial lab soft; do c "$FR/lucru/galerie/$f.html" $D; done

# ── 4. RESPINSE — doar ca să știm ce NU facem ─────────────────────────
D=4-respinse/futurist-V1-V4-29.10
for f in v1 v2 v3 v4; do c "$FR/futurist2/$f.html" $D; done
c "$FR/futurist2/stil-prezentare.css" $D
c "$FR/arhiva/componente-apple-2026-10-30/RaSystem.tsx" 4-respinse/apple-peste-S07-28.10
c "$FR/lucru/galerie/spine.html" 4-respinse/site-2030-material-room-05.11
D=4-respinse/heritage-bej-maro-09
c "$H/rafaelo-export-plan/heritage-library.html" $D
c "$H/rafaelo-export-plan/look-book.html" $D

# ── 5. ICONIȚE — setul Lucide din FABRICA, ca fișiere .svg ────────────
mkdir -p "$B/5-iconite/lucide-fabrica"
python3 -I - "$H/fabrica/app/iconite.py" "$B/5-iconite/lucide-fabrica" <<'PY'
import re, sys, pathlib
src, out = sys.argv[1], pathlib.Path(sys.argv[2])
txt = pathlib.Path(src).read_text()
n = 0
for name, body in re.findall(r"^\s*'([a-z0-9-]+)':\s*'(.*)',\s*$", txt, re.M):
    (out / f"{name}.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>\n')
    n += 1
print(f"iconite: {n} svg")
PY
c "$H/fabrica/app/iconite.py" 5-iconite

# ── 6. REGULI DE GUST ─────────────────────────────────────────────────
c "$H/.claude/skills/design-rafael/SKILL.md" 6-reguli design-rafael-SKILL.md
c "$H/.claude/skills/design-rafael/references/istoric-reactii.md" 6-reguli
c "$H/.claude/skills/site-web-metoda/SKILL.md" 6-reguli site-web-metoda-SKILL.md
c "$H/.claude/skills/design-app/SKILL.md" 6-reguli design-app-SKILL.md
c "$H/.claude/skills/design-app/references/verificare.md" 6-reguli design-app-verificare.md
c "$H/.claude/skills/biblioteca-design/SKILL.md" 6-reguli biblioteca-design-SKILL.md

# ── verificare: nicio cheie în cloud ──────────────────────────────────
tipare='(sk-[A-Za-z0-9_-]{20,}|sk_live_|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}|service_role|SUPABASE_[A-Z_]*KEY|shpat_|ghp_[A-Za-z0-9]{20,}|xox[bp]-|-----BEGIN)'
gasit=$(grep -rlE "$tipare" "$B" --exclude=actualizeaza.sh --exclude=CITESTE-MA.md 2>/dev/null)
if [ -n "$gasit" ]; then
  echo "⛔ POSIBILE CHEI — șterg fișierele:"; echo "$gasit"
  echo "$gasit" | while read -r f; do rm -f "$f"; done
fi

echo "gata: $(find "$B" -type f | wc -l | tr -d ' ') fișiere, $(du -sh "$B" | cut -f1)"
[ ${#lipsa[@]} -gt 0 ] && printf 'LIPSĂ (sursa s-a mutat?): %s\n' "${lipsa[@]}"
exit 0
