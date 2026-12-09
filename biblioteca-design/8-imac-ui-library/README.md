# Bibliotecă UI — Clean · Profesional · Industrial

120 de clase de lucru (12 secțiuni × 10), cu specimene live. Un singur fișier HTML
autonom: fără build, fără dependențe, fără request-uri externe.

## Fișiere

- `ui-library.html` — biblioteca completă, gata de deschis în browser (~1,1 MB, imagini incluse ca data URI)
- `assets/01..10.jpg` — cele 10 specimene foto (secțiunea K), generate cu z-image
- `src/` — sursele din care se rebuild-uiește:
  - `clean-industrial-catalog.html` — baza (secțiunile A–D + CSS + JS de bază)
  - `add.css` / `add.js` — stiluri și motor pentru secțiunile E–L
  - `sec-efg.html`, `sec-hij.html`, `sec-kl.html` — conținutul secțiunilor noi
  - `build.py` — asamblează totul în `ui-library.html`

## Secțiuni

| Cod | Secțiune | Prefix unități |
|---|---|---|
| A | Limbaje de design | `DSG-01…10` |
| B | Pictograme | `PIC-01…10` |
| C | Animații | `ANM-01…10` |
| D | Elemente dinamice | `DYN-01…10` |
| E | Tipografie | `TYP-01…10` |
| F | Culoare & token-uri | `COL-01…10` |
| G | Grilă & layout | `LAY-01…10` |
| H | Vizualizare de date | `VIZ-01…10` |
| I | Stări & feedback | `STA-01…10` |
| J | Suprafețe & texturi | `SUR-01…10` |
| K | Foto & art direction | `FOT-01…10` |
| L | Interacțiune & input | `INT-01…10` |

## Cum se folosește

Codurile sunt stabile între revizii — se citează direct în brief-uri și ticket-e:
`PDP nou = DSG-03 + PIC-01 + FOT-04 + ANM-07`.

Culorile vin exclusiv din token-uri (`--accent`, `--surface`, `--rule`, `--ink`).
Nicio componentă nu conține un hex, deci temă nouă = un singur bloc de token-uri.

## Rebuild

```bash
cd src && python3 build.py
```
Editează întâi căile din `build.py` dacă muți directorul. Imaginile se citesc
dintr-un `imgdata.json` cu perechi `{"01": "data:image/jpeg;base64,..."}` —
se regenerează din `assets/` cu:

```bash
python3 -c "
import base64,glob,json,os
print(json.dumps({os.path.splitext(f)[0].split('/')[-1]:
  'data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()
  for f in sorted(glob.glob('assets/*.jpg'))}))" > imgdata.json
```

## Adăugare de clase noi

Următorul număr liber din secțiune, aceeași structură: cod, nume, definiție
operațională (ce face și când o alegi), specimen viu, trei linii de specificație
(dintre care una e riscul sau capcana).
