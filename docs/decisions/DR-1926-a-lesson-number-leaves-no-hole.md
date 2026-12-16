# DR-1926: A lesson number leaves no hole

- **Status:** accepted
- **Date:** 2026-12-15
- **Decided by:** Darrell (standing direction: he queues a teaching; the process writes, checks and ships it)

## Context

The NAS lesson builder numbered a lesson one past the highest number on main and on every branch pushed in three
weeks, and reserved nothing on origin. The app's tests refuse a lesson whose number leaves a hole below it,
unless the hole is reserved as `reserve/ll-NNN` (DR-1468).

## What was measured

2026-12-16: main held lessons up to L407. Pull requests 3165 and 3166, both written by the builder, were numbered
L409 and L410, past branches that never landed. Both failed `living-lessons-numbers-are-unique` and
`living-lessons-id-collision` on the number alone. Only `reserve/ll-312` stood on origin. The next lesson would
have been L411, with three holes under it. 3166 also took DR-1924 without a reservation, the number a session
reserved the same hour.

## Impact

Every lesson after one refused pull request was refused too, whatever its words. One dead branch stopped the lane
for three weeks.

## Decision

1. The lesson number is the lowest number above main's highest that is not reserved on origin and not held by a
   build on the box. Branches are not counted.
2. The builder reserves its lesson number and its record number on origin, with the same write
   `scripts/lib/reserve-ref.mjs` makes. A number another claimant holds is skipped.
3. Numbers are read at the publish step, after a fresh fetch, since a build runs about half an hour.
4. A build that reserved and did not ship gives both numbers back. A shipped lesson keeps them until main holds
   them.

## Verification

- `ALessonNumberLeavesNoHole`: lowest free above main, a lost race takes the next, a failed push gives both back.
- The reservation write was run against origin with a throwaway number: the first push won, the second was
  refused, and the ref was deleted after.
- 304 builder and staged tests pass.
- Not yet proven: a live build reserving its number from the NAS. re-review: 2026-12-22.
