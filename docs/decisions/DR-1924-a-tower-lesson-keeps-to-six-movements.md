# DR-1924: A tower lesson keeps to six movements

- **Status:** accepted
- **Date:** 2026-12-15
- **Decided by:** Darrell (standing direction: the tower writes lessons first, with no Claude call)

## Context

The staged writer (DR-1893) asks the tower for an outline of "6 to 8" movements and accepted up to ten. Each
movement becomes a part of the adult lesson and a part of each reader's telling.

## What was measured

Build `de4fb321`, 2026-12-16 02:48 UTC, `tower-left`: an outline of eight movements, 98 calls, 1,849 seconds.
Every part was written and every Python gate passed. The repo's own `fullLevels` gate refused it: the child's
telling held 1,160 own words, a share of 0.33 of the adult lesson, where the floor is 0.5. Youth, teen and senior
held 0.74, 0.78 and 0.89.

The child's telling is also held under 2,000 words by the app. An adult lesson of eight movements runs past
3,400 words, so half of it and the ceiling leave almost no room. Every tower lesson that passed all gates
(trials of 2026-12-15 and 2026-12-16) had six movements.

## Impact

Thirty minutes of the one tower seat were spent on a lesson that could not pass. With one seat (DR-1920) that is
a queued teaching waiting behind a build that was lost from its outline.

## Decision

1. The outline prompt asks for exactly six movements and tells the tower to fold a smaller point into its
   neighbour.
2. `MOVEMENTS_MAX` is 6: an outline that still returns more is read as its first six.
3. Five remains the floor.

## Verification

- `test_PROVEN_TO_CATCH_an_outline_of_eight_is_read_as_its_first_six` fails with the old limit of ten.
- 302 builder and staged tests pass.
- Not yet proven: a live build after this change passing `fullLevels`. re-review: 2026-12-22, on the build
  records of that week.
