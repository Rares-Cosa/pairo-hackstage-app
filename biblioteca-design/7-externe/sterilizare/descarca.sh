#!/bin/bash
# Descarcă arhiva npm în carantină, verifică amprenta sha512 față de registru, verifică căile din arhivă, dezarhivează fără linkuri.
# Nu rulează nimic din pachet. Argumente: <dir-carantină> <pachet> <versiune>
K="$1"; P="$2"; V="$3"; k=${P//\//__}; D="$K/$k@$V"; rm -rf "$D"; mkdir -p "$D"
meta=$(curl -s -m 30 "https://registry.npmjs.org/$P/$V") || exit 1
url=$(echo "$meta" | jq -r .dist.tarball); integ=$(echo "$meta" | jq -r .dist.integrity)
case "$url" in https://registry.npmjs.org/*) ;; *) echo "⛔ $P: tarball în afara registrului ($url)"; exit 1;; esac
curl -s -m 120 -o "$D/arhiva.tgz" "$url" || { echo "⛔ $P: descărcare eșuată"; exit 1; }
calc="sha512-$(openssl dgst -sha512 -binary "$D/arhiva.tgz" | base64 | tr -d '\n')"
[ "$calc" = "$integ" ] || { echo "⛔ $P: AMPRENTA NU SE POTRIVEȘTE"; exit 1; }
bad=$(tar -tzf "$D/arhiva.tgz" | grep -E '(^/|(^|/)\.\.(/|$))' | head -3)
[ -z "$bad" ] || { echo "⛔ $P: căi periculoase în arhivă: $bad"; exit 1; }
lnk=$(tar -tvzf "$D/arhiva.tgz" | grep -cE '^[lh]')
[ "$lnk" = "0" ] || { echo "⛔ $P: arhiva conține $lnk linkuri"; exit 1; }
mkdir -p "$D/x"; tar -xzf "$D/arhiva.tgz" -C "$D/x" --no-same-owner --no-same-permissions 2>/dev/null
n=$(find "$D/x" -type f | wc -l | tr -d ' '); echo "✓ $P@$V amprentă ok · $n fișiere · $(du -sh "$D/x" | cut -f1)"
