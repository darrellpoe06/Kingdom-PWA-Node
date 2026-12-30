# DR-2288: Our home is ours alone, and never a door

- **Date:** 2026-12-24
- **Status:** Accepted
- **Holds to:** 0156, DR-1169, DR-0897. **Corrects:** the last note on DR-2273**
- **re-review:** 2026-12-31

## Context

Darrell: *"One house is mine and should not be showing for others... Where else would our home belong? Use the DRs. Stop guessing."*

## What was measured

Overview counted the family's home as a door that is lived in. That came from a guess on 2026-12-23, when DR-1169 already said the home is named separately and never counted. The same reading found that a person given "every door" was given the home with it. Nobody holding such an invitation had signed in.

## Impact

The counts were wrong, and a manager or worker would have seen the address the family sleeps at.

## Decision

1. Overview counts rental doors only and says how many are rented. The home is one line of its own, shown to the owner.
2. In the database, "every door" means every rental door (0365). A job at the home still reaches the worker it is sent to, and opens nothing else.
3. Its mortgage and value stay in Real Estate; its rooms, papers and repairs stay on its own page.

## Verification

`0365-our-home-and-responsibility-smoke.sql`: the owner reads both, a manager and a worker of every door read the rental alone. `our-home-and-who-is-responsible.test.jsx`.
