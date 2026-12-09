#!/bin/bash
# Aduce DOAR JSON în carantină (nu execută nimic din el). Argumente: <carantina> <fișier-repo-uri> <fișier-pachete>
C="$1"; cd /tmp
while read -r r; do [ -z "$r" ] && continue; f="$C/gh-repo-${r//\//__}.json"
  gh api "repos/$r" > "$f" 2>/dev/null || { echo "repo lipsă: $r"; rm -f "$f"; }; done < "$2"
while read -r p; do [ -z "$p" ] && continue; k=${p//\//__}; v=$(curl -s -m 20 "https://registry.npmjs.org/$p/latest")
  if echo "$v" | jq -e .version >/dev/null 2>&1; then echo "$v" > "$C/npm-latest-$k.json"; ver=$(echo "$v" | jq -r .version)
    curl -s -m 20 -H 'Accept: application/vnd.npm.install-v1+json' "https://registry.npmjs.org/$p" | jq '{modified}' > "$C/npm-mod-$k.json"
    curl -s -m 20 "https://api.npmjs.org/downloads/point/last-week/$p" > "$C/npm-dl-$k.json"
    curl -s -m 20 -X POST https://api.osv.dev/v1/query -d "{\"package\":{\"name\":\"$p\",\"ecosystem\":\"npm\"},\"version\":\"$ver\"}" > "$C/osv-$k.json"
  else echo "npm lipsă: $p"; fi; done < "$3"
