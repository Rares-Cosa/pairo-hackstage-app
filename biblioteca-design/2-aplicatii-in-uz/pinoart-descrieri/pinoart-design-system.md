# PinoArt — Design system pentru descrieri (clase de text, culori, iconițe)

> Companion la documentul-master de descrieri. Definește tokenele vizuale: fonturi, clase de text, paletă de culori (cu rapoarte de contrast verificate), și politica de iconițe/emoji. Toate ancorate în WCAG 2.2 și în cercetare, și calibrate pe tema PinoArt (bază albă curată, accent pigment, un singur spark cald).
>
> Regulă generală: tokenele de mai jos se aplică prin CSS variables. Nu hardcoda valori în fiecare produs; folosește variabilele.

---

## 1. Fonturi (regula cheie: moștenește tema)

**Nu hardcoda un font.** Descrierea trebuie să folosească fontul temei PinoArt, ca să fie „în temă" automat și să rămână corectă dacă schimbi tema. Deci pe containerul descrierii: `font-family: inherit;` și lasă textul să ia fontul site-ului.

- Dacă vrei un font de display distinct doar pentru H1, confirmă întâi fontul real al temei (Shopify: Admin → temă → Editează → setări de Typography; sau inspectează `font-family` pe un titlu de pe site). Nu ghici.
- Stack de rezervă, dacă tema nu expune un font (aproximează look-ul geometric-sans observat pe site): `"Inter", "Poppins", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Maxim două familii. Dacă folosești două, fac o distincție clară (una pentru titluri, una pentru corp). Nu mai multe.

---

## 2. Clase de text (scala tipografică)

Bazate pe o scală modulară (Elements of Typographic Style) și pe reguli de lizibilitate: linii de sub ~66 de caractere pentru corp, mai mult line-height la corp decât la titluri. Dimensiunile se adaptează mobile/desktop cu `clamp()` sau container queries.

| Clasă | Rol | Dimensiune | Weight | Line-height | Extra |
|---|---|---|---|---|---|
| `.pa-title` | H1, numele produsului | clamp(23px, 4vw, 30px) | 700 | 1.1 | letter-spacing -0.02em |
| `.pa-lead` | prima propoziție (cârlig) | clamp(17px, 3vw, 19px) | 600 | 1.3 | ls -0.01em |
| `.pa-intro` | restul introducerii | 15.5px | 400 | 1.6 | culoare ink-soft |
| `.pa-h2` | titlu de secțiune | 17px | 700 | 1.25 | ls -0.01em |
| `.pa-h3` | subtitlu | 15px | 600 | 1.3 | |
| `.pa-body` | text curent | 14.5px | 400 | 1.6 | max-width 66ch |
| `.pa-benefit-label` | titlul cardului de beneficiu | 14.5px | 600 | 1.3 | |
| `.pa-benefit-text` | textul cardului | 13.7px | 400 | 1.5 | culoare ink-soft |
| `.pa-spec-key` | cheia din tabelul de specificații | 14.3px | 600 | 1.4 | |
| `.pa-spec-val` | valoarea din tabel | 14.3px | 400 | 1.4 | culoare ink-soft |
| `.pa-faq-q` | întrebarea FAQ | 15px | 600 | 1.35 | |
| `.pa-faq-a` | răspunsul FAQ | 14.5px | 400 | 1.6 | max-width 66ch |
| `.pa-fine` | text mărunt (livrare, note) | 12.5px | 400 | 1.5 | culoare ink-soft |

Reguli de folosire:
- Lungimea liniei de corp: maxim ~66 de caractere (ideal 45–75). Peste 80 devine greu de citit.
- Un singur H1 per pagină (numele produsului). Restul, H2/H3 reale, nu text boldat care imită titluri.
- Nu evidenția un singur cuvânt în titlu (cursiv/altă culoare) — e un tic de pagină generată. Evidențierea o poartă structura (card, tabel, lead), nu bold-ul aleator.
- Fără ALL CAPS pentru etichete (greu de scanat, tic generic). Sentence case.

---

## 3. Culori (tokene + roluri + contrast verificat)

Paletă calibrată pe tema PinoArt: bază albă, un accent pigment (petrol) ca sistem, un singur spark cald (coral) folosit într-un singur loc. Rapoartele de contrast sunt calculate cu formula WCAG (luminanță relativă), pe fundal alb dacă nu se specifică altfel.

| Token | Hex | Rol | Contrast | Verdict |
|---|---|---|---|---|
| `--pa-paper` | `#FFFFFF` | fundal principal | — | bază |
| `--pa-canvas` | `#F7F5F0` | suprafață de card (off-white cald) | — | bază |
| `--pa-ink` | `#191713` | text principal | 17.9:1 pe alb | AAA |
| `--pa-ink-soft` | `#57534B` | text secundar | 7.65:1 pe alb / 7.02:1 pe canvas | AAA |
| `--pa-accent` | `#0D6E5F` | accent sistem: iconițe, puncte, linkuri, buton | 6.15:1 text pe alb | AA (text), trece 3:1 (grafică) |
| `--pa-accent-ink` | `#0A5749` | accent pentru text mai mic pe alb | 8.49:1 pe alb | AAA |
| `--pa-spark` | `#E0603A` | coral: UN singur element decorativ (bara de sub lead) | 3.56:1 pe alb | doar text mare / grafică (trece 3:1). NU pentru text normal |
| `--pa-spark-ink` | `#B8462A` | dacă chiar e nevoie de text în tonul coral | 5.32:1 pe alb | AA (text) |
| `--pa-line` | `#E7E2D8` | linii subțiri decorative (separatoare) | 1.29:1 | doar decorativ |
| `--pa-border-ui` | `#767676` (sau `--pa-accent`) | borduri funcționale: input, focus ring | ≥3:1 pe alb | cerut de 1.4.11 |

Reguli de folosire:
- Text de corp: doar `--pa-ink` sau `--pa-ink-soft`. Coralul (`--pa-spark`) NU se folosește niciodată pentru text normal (pică 4.5:1). Dacă vrei accent cald pe text, folosește `--pa-spark-ink`.
- Butonul principal: text alb pe `--pa-accent` (6.15:1, trece).
- Iconițele care transmit sens sunt „grafică" în WCAG și au nevoie de minim 3:1: `--pa-accent` trece (6.15:1).
- „Cheltuiește îndrăzneala într-un singur loc": accentul de sistem e petrolul; coralul apare o singură dată (bara de sub propoziția-cârlig). Nu transforma pagina în curcubeu de carduri colorate.
- **Confirmă culorile reale ale brandului.** Această paletă e derivată din indiciile vizibile pe site (chrome alb/negru, logo multicolor, gradientul teal/coral/mov de la „Cum este creată"). Dacă tema PinoArt are hexuri de brand definite, înlocuiește `--pa-accent` și `--pa-spark` cu ele și re-verifică contrastul înainte de a publica.

---

## 4. Iconițe vs emoji (decizie ancorată în cercetare)

Aceasta e o decizie, nu o preferință, fiindcă atinge direct autoritatea brandului. Regula ta de brand cere ca autoritatea/competența să vină din precizie (nu din „noi fabricăm"), deci orice element care scade competența percepută e periculos.

Ce spune cercetarea despre emoji în marketing:
- Emoji cresc căldura percepută, dar scad competența percepută a emițătorului (Li et al. 2019, replicat în mai multe studii).
- Sunt mai potrivite pentru produse hedonice; unde contează competența și credibilitatea, pot dăuna.
- Emoji faciale care **reiterează** un cuvânt deja scris reduc ambiguitatea și cresc persuasiunea; cele care **înlocuiesc** un cuvânt cresc ambiguitatea și scad persuasiunea (JAMS 2023).
- Pentru vânzători premium, mai multe emoji non-faciale scad evaluarea mesajului și percepția de competență, indiferent de funcție (JAMS 2023). Materialele PinoArt se poziționează ca produs de calitate, deci intri exact în categoria asta.
- Mai multe emoji substitutive scad fluența de procesare (mesajul se citește mai greu).

Regula PinoArt (conservatoare, justificată):

1. **În corpul descrierii folosește iconițe line (SVG stroke), NU emoji.** Iconițele carduri de beneficiu și punctele din tabel transmit structură fără să atingă competența. Culoare: `--pa-accent`, minim 3:1.
2. **Zero emoji în zonele de competență:** titlu, specificații, afirmații tehnice, comparație de variante. Aici competența e tot, iar emoji o erodează.
3. **Emoji, dacă totuși, doar în zone calde și doar complementar:** cel mult UNUL, care însoțește (nu înlocuiește) un cuvânt, într-un loc cald (ex. subtitlul FAQ „Întrebări frecvente", un mulțumesc într-un răspuns). Niciodată mai multe. Niciodată ca substitut de cuvânt.
4. **La orice îndoială, pune o iconiță line în loc de emoji.** Iconița e neutră pe competență; emoji e un pariu.
5. Nu amesteca emoji cu GIF-uri/animații în același bloc (efecte negative documentate).

Set de iconițe recomandat pentru descriere (line, 1.6px stroke, 18–20px, culoare accent):
- densitate/textură pânză → grilă/țesătură
- grund/straturi → straturi
- șasiu/lemn → cadru/colț
- accesorii/pene → pană/triunghi
- livrare → camion
- retur → săgeată circulară
- garanție/calitate → bifă în cerc

---

## 5. Accesibilitate și mișcare

- **WCAG 2.2 nivel AA** e ținta (baza legală în UE prin European Accessibility Act / EN 301 549): 4.5:1 pentru text normal, 3:1 pentru text mare (≥24px, sau ≥18.66px bold) și pentru iconițe/componente UI. Toate perechile din §3 sunt verificate față de acest prag.
- Nu transmite informație doar prin culoare: fiecare iconiță are și etichetă text.
- Focus vizibil pe elementele interactive (inel de focus în `--pa-accent`, ≥3:1).
- Ținte de atingere pe mobil ≥44px.
- Mișcare doar ca să atragă atenția, un singur moment orchestrat (ex. o singură apariție la încărcare), nu animații de hover pe fiecare card (tic generat de AI). Respectă `prefers-reduced-motion`.
- Nu folosi negru pur pe alb (21:1) pentru texte lungi; `--pa-ink` (17.9:1) e deja confortabil fără să obosească.

---

## 6. Referințe

- **WCAG 2.2 (W3C), Success Criteria 1.4.3 și 1.4.11**, praguri de contrast, verificate cu WebAIM Contrast Checker. Baza legală UE: EN 301 549 / European Accessibility Act.
- Li, Kizilcec et al. (2019) — emoji cresc căldura, scad competența percepută. Replicat.
- „Let's face it: When and how facial emojis increase the persuasiveness of eWOM" (*Journal of the Academy of Marketing Science*, 2023) — emoji care reiterează vs. înlocuiesc cuvinte.
- „Non-face emojis in digital marketing" (*JAMS*, 2023) — vânzători premium, mai multe emoji scad competența; fluență de procesare.
- „Gen Z attitudes toward emojis in digital marketing" (*Young Consumers*, Emerald 2024) — engagement vs. lipsa de beneficiu pe intenția de cumpărare.
- Robert Bringhurst, *The Elements of Typographic Style* — scala tipografică, lungimea liniei, line-height.
