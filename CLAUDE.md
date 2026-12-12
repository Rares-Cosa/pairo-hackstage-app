# Brand Partnership Hackaton — reguli pentru chaturile paralele

Proiectul are 4 foldere, fiecare cu branch-ul lui (git worktree):

| Folder   | Branch | Chat          | Zona lui (scrie doar aici) | Port |
|----------|--------|---------------|----------------------------|------|
| `main/`  | main   | integrator    | `contract/`, unirea branch-urilor | — |
| `ui/`    | ui     | interfață     | `src/ui/`                  | 3000 |
| `api/`   | api    | API + date    | `src/api/`                 | 3001 |
| `demo/`  | demo   | demo + pitch  | `demo/`                    | 3002 |

## Reguli
1. Lucrezi DOAR în folderul tău și DOAR în zona ta. Restul îl citești, nu-l modifici.
2. `contract/` (tipuri, rute API) îl modifică doar chatul `main/`.
3. Commit des, pe bucăți mici, pe branch-ul tău. Nu faci merge singur.
4. Unirea în `main` o face doar chatul `main/`: `git merge ui` / `api` / `demo`.
5. Ca să iei ce s-a unit: `git merge main` în branch-ul tău.
6. Fiecare worktree are propriul `npm install`. Fiecare pornește serverul pe portul lui.
7. Nicio cheie în git: valori în `.env`, doar numele în `.env.example`.
8. Jurnalul din iCloud: fiecare chat scrie în fișierul lui,
   `jurnal/AAAA-LL-ZZ hackaton-<folder>.md`.
