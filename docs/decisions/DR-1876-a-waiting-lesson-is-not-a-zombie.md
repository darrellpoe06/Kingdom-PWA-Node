# DR-1876: A waiting lesson is not a zombie

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B
**Type:** lane
**Area:** `.github/workflows/keep-prs-current.yml` (the idle rule), `app/src/__tests__/a-waiting-lesson-is-not-a-zombie.test.js`
**Sent in by:** Darrell, 2026-12-15: get the waiting lessons merged now. The processes must work together so this is practical without assistance. AI is extra, for building and perfecting, and need not always be on.
**Pairs with:** DR-0644, DR-1819, DR-1805, DR-1810, DR-1874, DR-0076

## Context

26 lesson PRs were open, written days ago, each with auto-merge on. Getting them moving took a session merging main into each branch by hand. Darrell asked that the house's own processes do this.

## What was measured

Read from `keep-prs-current` run 49429793404, 2026-12-15 00:31 UTC:

- **8 lesson PRs were skipped as "idle > 72h; left for its owner / pr-janitor."** They were not abandoned. They had waited over 72 hours on the runner queue, so the lane built to keep them mergeable stopped touching them.
- 10 were skipped as "budget reached (2 attempts); next run". The budget of 2 is DR-1819's, measured against a 20-job pool.
- 2 were refused because `learn-integrity-baseline.json` and `vite.config.js` conflicted. The resolver does not own the baseline. Resolved by hand tonight, the baseline needed a re-measure (+28, -13 lines on #3074).
- The push credential line read "GITHUB_TOKEN (CI is dispatched)".

Done by hand tonight: main merged into 14 lesson branches and pushed; 5 were already current; 2 Sovereign A.I. lessons conflict in the class file and remain.

## Impact

A lesson PR is never dropped for having waited. The budget still bounds how many are re-pushed per run, so the pool is not flooded.

## Decision

1. The idle rule exempts `claude/lesson-*` branches. One condition on the existing line; the budget, the lock and the deadline are unchanged.
2. Not changed here: the budget of 2 (DR-1819 stands until the house runners carry CI, DR-1805), and the resolver's file set.

## Verification

The new test pins the exemption inside the idle condition. `keep-prs-current-lane.test.js` still passes (14 tests in the two files): its 26 `claude/idle-*` branches are still left alone. `workflow-register`: 23,964 lines, at the ceiling, not over. Not yet proven on a live run.

re-review: 2026-12-17: read the next runs for lesson PRs skipped as idle (expect none); decide whether the resolver should own the integrity baseline; raise the budget once CI runs on the house machine.
