# Laborator de animații + referințe „premium feeling”
Cercetare și demo-uri făcute pe 27 oct 2026, la cererea lui Rafael: „caută mai multe exemple și animații,
caută top 10 situri și design-uri premium feeling”. Rulare: `python3 -m http.server 8794 --directory design/catalog-animatii`.

## Ce face un site să pară „premium” (sursa: jurat Awwwards, hontran.dev, oct. 2026)
Trei lucruri trebuie să existe simultan; dacă lipsește unul, site-ul rămâne la nota 7:
1. **Direcție artistică** — site-ul arată intenționat și FĂRĂ animații.
2. **Mișcare dirijată** — tranziții coregrafiate, ritm la derulare; nu efecte de dragul efectelor.
3. **Performanță** — 60 fps pe telefoane medii. „Beauty at 60fps is the whole discipline.”
În plus: varianta pentru „reduced motion” e considerată semn de meșteșug. Site-urile care par doar „drăguțe”
folosesc șabloane, efecte lipite pe deasupra și tăieturi bruște între stări.

## Top 10 — Awwwards Site of the Day, octombrie 2026 (lista reală, nu un roundup de agenție)
| Data | Site |
|---|---|
| 27 oct | Awards Racing — awards.racing |
| 26 oct | A24 — a24.raviklaassens.com |
| 25 oct | Forge Automotive — forgeautomotive.co.uk |
| 24 oct | Brandon Yasin — brandonyasin.com |
| 23 oct | ESR Bespoke — esrbespoke.au |
| 22 oct | Emotion Agency — emotion-agency.com |
| 21 oct | Ascension — Pegassi® — ascension.pegassi.be |
| 20 oct | **Cartier — Le Chœur des Pierres** — cartier.com (lux, cinematic) |
| 19 oct | **FORMAT — Obys Agency** — format.obys.agency (tipografie în mișcare) |
| 18 oct | Signal-A Studio — signal-a.studio |

## Cinci site-uri analizate de un jurat, cu tehnica fiecăruia
- **By-Kin** (by-kin.com) — tipografie editorială sigură + derulare „cu greutate”; tranziții reținute, site-ul pare o
  singură suprafață continuă. (Next.js + GSAP)
- **Mat Voyce** (matvoyce.tv) — tipografie cinetică: literele se întind, se strâng, se recompun la derulare.
- **Uncommon Studio** (uncommonstudio.com.au) — grilă care se sparge în momente alese; tranziții ca mișcări de cameră.
- **Iventions** (iventions.com) — scenă 3D în care fiecare proiect e o instalație luminată.
- **Minh Pham** (minhpham.design) — sistem de mișcare peste WebGL, cu 3D-ul ținut în subordinea lucrărilor.

## Cele 8 mișcări din laborator
| | Mișcare | Unde aș pune-o |
|---|---|---|
| A1 | perdea peste fotografie + ieșire din zoom | fiecare fotografie mare |
| A2 | titlul urcă rând cu rând din mască | toate titlurile (mișcarea-semn a site-urilor premiate) |
| A3 | derulare cu greutate (inerție) | tot site-ul; se simte, nu se vede |
| A4 | secțiune fixată, pașii avansează | turul fabricii, cei 5 pași |
| A5 | micro-interacțiuni la hover + cursor-punct | cardurile de produs |
| A6 | galerie trasă cu mâna, cu inerție | galeriile de produs |
| A7 | pozele intră din ceață + grain | toate fotografiile |
| A8 | litera se lățește la derulare (axa `wdth` din Archivo) | acasă, o singură dată |

Toate sunt CSS + JavaScript simplu, fără biblioteci, ca să intre într-o componentă de cod Framer.
**Atenție:** `animation-timeline: view()` NU merge în site-ul publicat de Framer (verificat pe 27 oct) — orice
mișcare legată de derulare se calculează din JavaScript, așa cum e făcut în laborator.

## Higgsfield
CLI instalat, dar **sesiunea a expirat**: `hf auth login` trebuie rulat de Rafael (cere parolă/browser).
Unde l-aș folosi: planșe de atmosferă pentru direcțiile de design (intern, nu pe site).
Unde NU: fotografii „de fabrică” sau de produs generate — site-ul își pierde exact lucrul care îl face credibil.
