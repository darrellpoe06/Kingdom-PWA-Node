# DR-2538 — The wall has words ready to use

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall), DR-2537 (the words stand above the people)

## Context

He put a countdown on the wall and only the numbers went up. The gray words in the boxes, "Happy New Year in" and "Happy New Year!", were hints and never sent. He asked for things already filled in that anybody working there can use, and for every function to work.

## What was measured

Both boxes were empty with a hint in them. "Your words" opened empty, with nothing to choose. A countdown over a day long broke onto two lines.

## Decision

1. The countdown opens filled in, with real words. Near January 1 it is the New Year; otherwise it is the next service on the church's own schedule.
2. Ready ones are one tap: the next service, 5 minutes, back in 10 minutes, the New Year. The minutes count from the tap.
3. "Your words" has fifteen ready screens a service uses every week. One tap fills the boxes and puts it in Next.
4. Everything can still be changed before it goes up, and nothing goes up until Put it on the wall, as before.

## Impact

Whoever runs the wall, live or planning ahead.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The live controls and Plan ahead share these choices | done |
| Every person | Technician, office and plain member walked with practice people | done |
| Not in the app yet | The words of the songs the choir sings | open; re-review: 2027-01-03 |
| What was already there | Typing your own, keeping them, looks and sizes | kept |
| What could be lost | None | none |
| Every road in | Live, planned, straight to the wall | done |
| When it fails | With no schedule, the other ready ones still show | done |
| Who watches it | A test presses each ready one | done |
| Signed in as them | On the real wall | open: Darrell; re-review: 2026-12-31 |

## Verification

`the-wall-has-words-ready.test.jsx`; the wall walk with practice people, nine steps, all passed.
