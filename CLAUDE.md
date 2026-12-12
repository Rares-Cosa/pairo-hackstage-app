@AGENTS.md

# Brand Partnership Hackaton — reguli pentru chaturile paralele

Regulile de cod, stil și vot sunt în `AGENTS.md` (în engleză, pentru toată echipa). Aici: cine unde scrie.

Proiectul are 4 foldere, fiecare cu branch-ul lui (git worktree):

| Folder   | Branch | Chat          | Zona lui (scrie doar aici) | Port |
|----------|--------|---------------|----------------------------|------|
| `main/`  | main   | integrator    | `contract/`, `AGENTS.md`, `CLAUDE.md`, configurări (`package.json`, `tsconfig.json`…), `docs/DECISIONS.md`, `docs/PRODUCT.md`, unirea branch-urilor | — |
| `ui/`    | ui     | interfață     | `src/ui/`, `src/app/` (pagini, layout) — fără `src/app/api/` | 3000 |
| `api/`   | api    | API + date    | `src/api/`, `src/app/api/`, `db/migrations/` | 3001 |
| `demo/`  | demo   | demo + pitch  | `demo/`                    | 3002 |
| `onboarding/` | onboarding | onboarding + module demo (chat e5) | `src/app/onboarding/**`, `src/ui/onboarding/**`, `src/ui/modules/**`, `src/app/{centru,ce-face,voce,videograf,artist,eveniment}/**`, câte un rând de link în `src/ui/components/app-shell.tsx` | 3003 |
| `engine/` | engine | motor M8/M9 (chat 2a) | `src/engine/` (bibliotecă pură, fără rute/UI) | — |

Pornire în worktree: `npm install`, apoi `npx next dev -p <portul tău>`. O dependență nouă se cere chatului `main/`. Oricine adaugă un rând în `docs/AI-TOOLS.md` (unealta AI sau biblioteca pe care o folosește).

## Înainte de orice
0. Deschide `~/brand-partnership-hackaton/CHATURI.md`. Ia un folder trecut „liber”, scrie-te
   acolo, apoi lucrează DOAR în el. Un folder = un singur chat. Fără folder liber → chatul
   `main/` face un worktree nou: `git worktree add ../<nume> -b <nume>` (+ rând în registru).
   La final pui „liber” înapoi.

## Reguli
1. Lucrezi DOAR în folderul tău și DOAR în zona ta. Restul îl citești, nu-l modifici.
2. `contract/` (tipuri, rute API) îl modifică doar chatul `main/`.
3. Commit des, pe bucăți mici, pe branch-ul tău, și `git push`. Nu faci merge singur.
4. Unirea în `main` o face doar chatul `main/`: `git merge ui` / `api` / `demo`.
5. Ca să iei ce s-a unit: `git merge main` în branch-ul tău.
6. Fiecare worktree are propriul `npm install`. Fiecare pornește serverul pe portul lui.
7. Nicio cheie în git: valori în `.env`, doar numele în `.env.example`.
8. Jurnalul din iCloud: fiecare chat scrie în fișierul lui,
   `jurnal/AAAA-LL-ZZ hackaton-<folder>.md`.
9. Înainte să schimbi un fișier, `git status` + `git pull`: dacă e modificat de altcineva, te oprești și spui.
10. Repo-ul e PRIVAT pe GitHub `sales379/brand-partnership-hackaton`. Nu-l faci public, nu-l muți
    pe alt cont, nu inviți pe nimeni fără acordul lui Rafael.
