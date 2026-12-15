# DR-1908: The builder numbers past every lesson, and its lesson arrives whole

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (the NAS lesson builder's own publish step and join; no gate or floor changes)
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`max_numbers`, `ledger_with`, `_write_files`), `lesson_staged.py` (`assemble`), `lesson_staged_mend.py` (`scrub`, `trim_to`)
**Sent in by:** Darrell, 2026-12-15: "making sure it works end to end until we have it processing with input only from me"
**Pairs with:** DR-1893, DR-1901, DR-1468 (one file per lesson), DR-1347 (the usage ledger), DR-0669, DR-0076

## Context

After DR-1901, build `ee9ef6e9` was the first lesson the tower wrote in parts that passed every gate the builder runs: 67 calls, 1,278 s, 67 of 67 quoted spans verbatim, no vendor asked. The builder pushed it and the lane opened pull request 3146. CI refused it. None of the four causes is in the writing of the Word; all four are in what the builder did around it, and three would have refused a lesson from any writer.

## What was measured

| CI check on pull request 3146 | what it said | cause |
| --- | --- | --- |
| curriculum gates, `living-lessons-id-collision`, `lesson-dates` | "L307: two lessons, one number" | `max_numbers` read lesson ids from `living-lessons-class.js` only (top L306). Since DR-1468 lessons L307 to L401 are one file each under `app/src/lib/living-lessons/`, which it never read |
| `ai-usage-ledger --check` | "DR-1905 landed without a line" | the builder writes a record per lesson and never wrote its usage line (required since DR-1347) |
| `spelled-movement-numbers`: pacing never drops a character | text differs at "TOGETHER. ... Parents" | the model left a run of dots; the app's pacer drops it |
| `new-lessons-keep-a-reader-length` | "child band 2072 words is over 2000" | the builder's gates hold a floor for a child's telling and no ceiling |

## Decision

1. **The next number is past every lesson.** `max_numbers` also reads the names under `app/src/lib/living-lessons/` on main and on every branch in flight.
2. **A lesson's record carries its usage line.** `ledger_with` writes it in the slot `scripts/ai-usage-ledger.mjs` would choose (the same hash, ported), with the measured clock and tokens. A tower lesson is `local`; a vendor's is `unrecorded`.
3. **A run of dots is taken out at the join.** After a word it ends the sentence; alone it goes. Counted in the report.
4. **A child's telling is cut to length at the join.** Whole sentences come off the end of the longest telling until the finished telling is at or under 1,950 words. A sentence carrying a verse is never taken; every telling keeps three sentences. Counted in the report.
5. **A quiz is joined from its attempts.** Build `11dafa85` (38 calls, 735 s) was lost to "3 questions; the standard is 6" on both asks. The sound questions of every attempt are now kept, each once, and the quiz is read once they reach six.

## Impact

A lesson the builder passes can now pass the lane's own checks and merge with no person in between.

## Not covered

- The builder still adds its lesson to `living-lessons-class.js`, not to a file of its own (DR-1468). The budgets pass, but two builder lessons in flight will conflict on merge. `re-review: 2026-12-22`.
- The builder's gates do not run the app's test suite, so another repo test could still refuse a lesson after the push. The two found here are now met in code. `re-review: 2026-12-22`.
- Pull request 3146 stays refused; its row must be built again.

## Verification

`python3 -m unittest test_lesson_builder test_lesson_staged`: 289 pass. New cases, each proven to catch: a real git repository with L306 in the one file and L401 in its own file gives 401; the ported slot equals `placementIndex` on four ids at three sizes, and a builder-made line passes the real `ai-usage-ledger --check`; the dots scrub, run on the published lesson's own closing part, turns the app's pacer from differing to the same; a child telling over the ceiling joins under 2,000 words.
