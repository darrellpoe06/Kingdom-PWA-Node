# DR-1936: Capitals are the join's

- **Status:** accepted
- **Date:** 2026-12-16
- **Decided by:** Darrell (standing direction: he queues a teaching; the process writes, checks and ships it)

## Context

Since DR-1922 the builder writes each movement heading in capitals, because the app's presenter and the parity
measure both read a run of words in capitals as a heading. Nothing stopped the tower from writing capitals of its
own inside a movement.

## What was measured

Build `2587b3f6`, 2026-12-16 05:43 UTC, `tower-left`, 84 calls, 1,442 seconds: every builder gate and every repo
gate passed, and it was published as L410, pull request 3176. CI refused it on one test,
`tower-parity-pins`: the lesson scored 0.99 against itself where 1.0 is required. The lesson has six movements;
the measure read ten. Three extra "headings" were phrases the tower had typed in capitals, and one of them was
made only of common words, so it matched nothing, not even itself.

## Impact

A third tower lesson was written whole and refused, 24 minutes of the seat, for capitals in the prose.

## Decision

1. `unshout` runs inside the scrub every part of the tower's words already passes through: a run of two or more
   words in capitals is put in title case.
2. One word in capitals alone is left as written (the LORD, KJV).
3. Headings stay the join's: they are added in code after the scrub.
4. The count is reported as `runs_of_capitals_put_in_title_case`.

## Verification

- `CapitalsAreTheJoins`: the run is put in title case, a lone word stays, and a movement written with a shouted
  phrase reaches the lesson without one.
- 310 builder and staged tests pass.
- Not yet proven: a live build under this change. re-review: 2026-12-22.
