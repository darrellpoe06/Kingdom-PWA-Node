# DR-2414 — The house's own writer opens with King Jesus

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (2026-12-25, on L405: "what does the King Jesus Say?")
- **Extends:** DR-2382 (every new lesson opens this way), DR-1893 (the house writes a lesson in parts)

## Context

Lessons written here open with the issue and then His own words. The house's own writer did not. Our Bible files do not mark who is speaking, so a model choosing for itself could credit Him with another's words.

## What was measured

- 141 of His sayings, each cut from our King James files by code and then read one by one.
- Four carried the storyteller's words around His ("for there were many coming and going"). They were trimmed before anything used them.
- A lesson takes 40 calls instead of 39.

## Impact

Every lesson the towers write from now on. Lessons already written are untouched.

## Decision

1. The model picks a number. Code puts His words there. It never types them.
2. Each reader gets the issue and one plain sentence in their own words: adult, child, youth, teen, senior.
3. When none of the 141 speaks to the issue, the lesson says no saying of His on it is written, and gives the verse it stands on.
4. A lesson is not joined without this part.
5. A check holds every saying to the King James file, word for word, and fails one that carries "Jesus said" or "he saith" inside it.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| No tower has written a lesson this way yet | agent | open: looked 2026-12-29, no lesson landed since says a tower wrote it; read the first one whole; re-review: 2027-01-05 |
| "None is written" means none of the 141; the Gospels hold more | agent | open: add to the list when the first lessons show what is missing; re-review: 2027-01-08 |
| The writers that are not the house's own do not open this way | agent | open: give them the same list; re-review: 2027-01-05 |

## Verification

`test_lesson_king.py`, `test_lesson_staged.py`, in the app's own checks.
