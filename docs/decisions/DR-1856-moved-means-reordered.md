# DR-1856: In the Learn integrity baseline, "moved" means reordered, not shifted

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A -- a gate's measure; no lesson content, no money, no schema
**Type:** ways
**Area:** `app/src/lib/learn-presentation/integrity.js` (`compareSnapshots`), `app/src/__tests__/integrity-moved-means-reordered.test.js`
**Pairs with:** DR-0076 §2-4 (gates, proven to catch), DR-1830 (a week is its own file), DR-0644 (keep PRs current), DR-0103, DR-0111

## Context

Darrell, 2026-12-09, watching the lesson PRs stall again: *Stupid procedures.*
And: humans are not supposed to be working while the AI is. The lesson lane
was merging main into the same PRs over and over, and a building session
named the cause: every lesson that lands out of order shifts the positions of
the lessons after it.

## What was measured

`compareSnapshots` flagged a lesson as MOVED when its raw index in its course
changed. On 2026-12-09 lessons ll381, ll384, ll391, ll393 and ll396 landed
before ll378 to ll390. Each landing ahead of a baselined lesson shifted every
raw index after it, so `no lesson moved` failed on the next lesson's branch,
its builder re-measured `learn-integrity-baseline.json`, and every sibling
PR then conflicted on that one file (#3072 to #3093). Nothing had actually
moved: the lessons already in the baseline kept their order.

## Decision

MOVED is measured by each lesson's rank among the lessons BOTH snapshots
hold, per course. A new lesson landing anywhere is an addition (already
allowed: the catalog only grows). A real reorder of baselined lessons, a
reorder hidden behind an insertion, or a change of department still fails,
exactly as before. A lesson PR that only adds a lesson no longer needs to
touch the baseline, so sibling lesson PRs stop conflicting on it.

## Impact

The gate keeps its teeth on what it exists for (no original lesson removed,
retitled, rewritten, reordered or re-departmented) and stops firing on the
daily out-of-order landing. Fewer merges of main into lesson PRs; less CI
spent re-running them.

## Verification

Six cases in `integrity-moved-means-reordered.test.js`. Proven to catch: on
main's old `compareSnapshots` the three insertion and removal cases FAIL
(3 failed, 3 passed, run 2026-12-09); on the new one all six pass, and the
three reorder and department cases fail the gate in both. The live
`learn-integrity-baseline.test.js` stays green on main's catalog.
`re-review: 2026-12-16` -- count lesson PRs that still conflict on the
baseline; the expected number is zero.
