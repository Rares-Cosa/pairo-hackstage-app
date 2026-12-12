# Cum lucrăm: main · rafa · rares

Doi oameni, trei branch-uri. Fiecare lucrează pe branch-ul lui, pe părți diferite ale aplicației.
Când o bucată e gata, face PR în `main`. După fiecare merge, amândoi își iau ultimul `main`.

```mermaid
gitGraph
    commit id: "main = aplicația"
    branch rares
    checkout main
    branch rafa
    checkout rares
    commit id: "Rareș lucrează"
    checkout rafa
    commit id: "Rafa lucrează"
    checkout rares
    commit id: "Rareș termină"
    checkout main
    merge rares id: "PR rares în main"
    checkout rafa
    merge main id: "Rafa ia ultimul main"
    commit id: "Rafa termină"
    checkout main
    merge rafa id: "PR rafa în main"
    checkout rares
    merge main id: "Rareș ia ultimul main"
```

## Pașii

**1. Începi ziua sau a intrat ceva în `main`: îți iei ultimul `main`**
```bash
git switch rares                          # Rafa: git switch rafa
git fetch origin && git merge origin/main
```

**2. Lucrezi pe branch-ul tău: commit și push des**
```bash
git add -A
git commit -m "feat: ce ai făcut, pe scurt"
git push
```

**3. E gata o bucată: PR în `main`**
1. `npm run check` trebuie să fie verde.
2. GitHub → Pull requests → New pull request → base: `main` ← compare: `rares` (sau `rafa`).
3. Celălalt se uită, apoi Merge.

**4. După merge: amândoi refaceți pasul 1.**

## Reguli
- Nimeni nu scrie direct în `main`. Doar prin PR.
- Lucrați pe părți diferite. Înainte să atingeți același fișier, vă spuneți.
- După `git merge origin/main`: dacă s-a schimbat `package.json` → `npm install`; dacă au apărut fișiere noi în `db/migrations/` → reporniți serverul.
- `.env` nu intră niciodată în git. Cheile vi le dați direct.
- Fără `git push --force` pe branch-uri comune.
