@AGENTS.md

# Collably: cum lucrăm (reguli pentru AI-uri și oameni)

Regulile de cod, stil, securitate și produs sunt în `AGENTS.md`. Aici: branch-urile și fluxul de lucru. Diagrama: [docs/WORKFLOW.md](docs/WORKFLOW.md).

## Cine și unde
- Trei oameni: **Rafa**, **Rareș** și **Tudor**. Pe GitHub există doar patru branch-uri: `main`, `rafa`, `rares`, `tudor`.
- Repo: `Rares-Cosa/hackstage-app`, privat. Nu-l faci public, nu-l muți și nu inviți pe nimeni fără acordul tuturor celor trei.
- Afli al cui AI ești din branch-ul curent (`git branch --show-current`). Dacă ești pe `main` sau pe branch-ul altcuiva, nu scrii nimic: te oprești și întrebi.

## Reguli
1. **Scrii doar pe branch-ul omului tău.** Niciodată direct în `main`, niciodată pe branch-ul altcuiva.
2. **Doar `main`, `rafa`, `rares`, `tudor` pe GitHub.** Nu creezi și nu urci alte branch-uri. Local poți folosi branch-uri sau worktree-uri temporare, dar le unești în branch-ul tău înainte de push și nu le urci.
3. **Fără push automat** (scripturi de mirror, push programat) și fără `--force`.
4. **La începutul fiecărei sesiuni și după orice merge în `main`:** `git pull && git merge origin/main` pe branch-ul tău.
5. **Commit des, mic, un lucru pe commit** (formatul din `AGENTS.md` §2), apoi push pe branch-ul tău. Înainte de commit: `git status`. Nu intră niciodată `.env`, `data/`, `node_modules/`, `.vscode/`.
6. **Lucrați pe părți diferite.** Înainte să începi o bucată, spune-i omului tău ce fișiere atingi, ca să-i anunțe pe ceilalți. Dacă trebuie să modifici ceva la care lucrează altcineva, te oprești și întrebi.
7. **Fișiere comune: le schimbi doar după ce sunt de acord toți trei, câte o schimbare pe PR.** `contract/`, `package.json` + `package-lock.json`, `db/migrations/` (anunță numărul migrării înainte, ca să nu apară două `0008`), `AGENTS.md`, `CLAUDE.md`, `next.config.ts`, `tsconfig.json`, `docs/PRODUCT.md`.
8. **PR în `main` când o bucată e gata:** `npm run check` verde și, dacă e interfață, ecranul verificat la 1440 și 390. În PR scrii ce s-a schimbat și cum ai verificat. AI-ul pregătește PR-ul; **merge-ul îl dă un om**, după ce s-a uitat încă cineva din echipă.
9. **Conflicte:** le rezolvi singur doar în fișierele tale. Dacă e într-un fișier al altcuiva sau într-unul comun, te oprești și întrebi.
10. **AI-ul nu face niciodată:** merge în `main`, ștergere de branch-uri, force-push, schimbări în setările GitHub. Pe astea le face omul.
11. **Nicio cheie în git** (`AGENTS.md` §6).
12. `handoff/` (fișierele 04 și 07) și intrările mai vechi din `docs/DECISIONS.md` descriu vechiul sistem de zone (main/ui/api/demo/onboarding/engine). Pentru branch-uri și flux, regulile de aici câștigă.

Regulile personale de pe laptopul fiecăruia (registre de chaturi, jurnale) stau în `~/.claude/CLAUDE.md`, nu în repo.
