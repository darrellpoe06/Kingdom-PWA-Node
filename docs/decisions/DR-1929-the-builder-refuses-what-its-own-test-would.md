# DR-1929: The builder refuses what its own test would

- **Status:** accepted
- **Date:** 2026-12-15
- **Decided by:** Darrell (standing direction: he queues a teaching; the process writes, checks and ships it)

## Context

Build `13d56e83` was the first tower lesson under DR-1922, DR-1924 and DR-1926: `tower-left`, 80 calls,
1,451 seconds, every builder gate and every repo gate passed, published as L408, pull request 3171.

## What was measured

On 3171, `app - lint + guards` passed, the first time for a tower lesson, and three of four test shards passed.
Shard 4 failed on two tests:

1. `every-lesson-has-a-test`: 16 tests with an unexplained question against a ceiling of 15. Four of the six
   explanations in L408 were empty strings. The reader had accepted them; the join's scrub then cut each
   sentence that used the generic name, and nothing was left.
2. The lesson's own generated voice test: a bare search for the generic name outside a quotation. The lesson
   names a congregation by its proper name, which the voice gate lets stand by decision (DR-1672 and the entry
   after it). The gate and the test the builder writes disagreed.

## Impact

A lesson that passed every gate on the NAS still could not merge, and 24 minutes of the tower seat were spent
on it.

## Decision

1. A quiz question is sound only if at least three words of its explanation survive the scrub. An unsound one
   is asked again, as any other is (DR-1908).
2. `quiz_unexplained` joins the depth gate: a question with an empty explanation fails the build on the NAS.
3. The quiz prompt tells the tower to write no percentage and to say Yahweh in an explanation.
4. The generated voice test lets stand the two names the voice gate lets stand, and nothing else.

## Verification

- The three new tests fail on the old code. 307 builder and staged tests pass.
- The regenerated test passes prettier and eslint.
- Not yet proven: a live lesson merged on green. re-review: 2026-12-22.
