# DR-1813: The Learn search index is built, never committed

**Date:** 2026-12-08
**Status:** Superseded by DR-1825 (never merged: main keeps the index committed, one lesson per line; this branch took that road on merge, 2026-12-08)
**Tier:** B (the app build now runs one more step; proven by a local build and by the deploy after merge)
**Type:** lane
**Area:** `scripts/ensure-learn-discover-index.mjs`, `scripts/derive-learn-discover-index.mjs`, `scripts/resolve-ledger-conflicts.mjs`, `app/package.json`, `app/vitest.config.js`, `.gitignore`, `.github/workflows/ci.yml`
**Sent in by:** Darrell, 2026-12-08: fix the re-merge train so lessons stop conflicting.
**Pairs with:** DR-1812 (the measurement), DR-1770 (the index resolved in a merge), DR-1729 (the index is fresh), DR-0107

## Context

DR-1812 measured the runner backlog to a train: each lesson that lands knocks every other open
lesson PR out, each is merged with main again, and each re-merge restarts a 117 runner-minute run.

## What was measured

Every pair of the eleven open lesson branches was merged in memory (`git merge-tree`). Conflicts:
`learn-discover-index.json` in 55 of 55 pairs; then, among the eight Sovereign A.I. lessons only,
`sovereign-ai-class.js`, `lesson-dates.json`, `file-budgets.json` and `course-band-coverage.test.js`
in 31 pairs each, `sovereign-ai-class.test.js` in 25, the coverage baseline in 10. The index is one
2.8 MB line derived from the lessons, so any two lessons collide on it. GitHub runs no merge driver.

## Impact

The index was the only conflict between Living Lessons, and between a Living Lesson and anything
else. With it out of git those never conflict again. The Sovereign A.I. lessons still collide with
each other in their one shared course file and its pinned counts.

## Decision

1. The index leaves git (`.gitignore`). `ensure-learn-discover-index.mjs` builds it when it is
   missing or older than the lessons: before `npm run build`, before `npm run dev`, at the start of
   a test run (vitest global setup), and always in the CI guards step. Budget 5 minutes; a failure
   stops the build with the deriver's own words, and the site keeps its last build.
2. The deriver writes beside the file and moves it into place, so no reader sees half a file.
3. `resolve-ledger-conflicts.mjs` handles the one transition: a branch that changed the index meets
   main's delete once, and the answer is to drop it from git on that branch.
4. Not done here, with why: the Sovereign A.I. course as one file per lesson (as Living Lessons
   are). Eight lessons are in flight on that file today; moving it now would conflict with all
   eight. `re-review: 2026-12-11`, after weeks 109 to 116 land.

## Verification

- The built index is byte-identical to the one that was committed (`cmp`).
- With the file deleted: a test run built it in 23 s and passed; `npm run build` built it and
  finished in 1 min 34 s.
- `the-search-index-is-built-not-committed.test.js`: tracked-file, wiring and staleness cases;
  the stale case is the proof it catches. `the-discover-index-resolves-itself.test.js` gains the
  transition case (4 of 4).
- Cost: about 23 s once per CI job that builds or tests. After merge, the deploy run on main is
  watched to its end (DR-0107).
