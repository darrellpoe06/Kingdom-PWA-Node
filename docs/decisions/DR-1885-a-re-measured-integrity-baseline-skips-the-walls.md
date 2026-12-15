# DR-1885: A re-measured Learn integrity baseline still skips the walls

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (which CI legs a branch push runs; the required check and the aggregator are unchanged)
**Type:** lane
**Area:** `scripts/ci-legs.mjs`, `app/src/__tests__/ci-runs-only-the-legs-a-change-needs.test.js`
**Sent in by:** the L392 builder (PR #3076), 2026-12-15, reporting a merge loop it could not leave
**Pairs with:** DR-1601 (the classifier), DR-1812 (the same repair for the Learn search index), DR-1877 (the lesson train)

## Context

A lesson that sorts ahead of one already on main must re-measure
`app/src/lib/learn-presentation/learn-integrity-baseline.json` after merging main. The classifier's
baseline pattern matches only files directly under `app/src/lib/`, so this one file was "not
lesson-only" and every such push ran every leg.

## What was measured

2026-12-15. PR #3076 (L392) passed CI in full three times and never merged: each run took about two
hours, and by its end main had landed a higher-numbered lesson, so the baseline conflicted again.
Its re-measure commit c224537409 changes that one file and ran about 25 jobs where a lesson-only
push runs 11. The only readers of the file are vitest (`learn-integrity-baseline.test.js`) and
`learn-presentation-prepare.yml`; no wall, door journey or layout leg reads it. The runner queue
held about 43 to 55 waiting runs through the night.

## Impact

Every lower-numbered lesson re-measured after a merge held 13 or 14 more job slots than it needed,
and its run outlasted the stillness of main, so it conflicted again before it could merge.

## Decision

1. `LIGHT` gains exactly `app/src/lib/learn-presentation/learn-integrity-baseline.json`. The rest of
   `learn-presentation/` stays heavy, so code there still runs every leg.
2. Not done here, with why: `app/src/lib/legibility-health.json` also changes on lesson merges, but
   app components read it (QualityThroughput, PoePropertiesWelcome, the accessibility statement), so
   a layout or door leg may render it. It stays heavy until a reader trace shows otherwise.
   `re-review: 2026-12-22`.

## Verification

- The re-measure commit's real file list now skips all 14 skippable legs; with the L371 lesson list
  it skips the 13 wall and door legs and keeps layout.
- The suite passes 21 of 21. PROVEN TO CATCH: with the old classifier the new DR-1885 case fails
  (1 failed, 20 passed); a sibling case shows other `learn-presentation/` files stay heavy.
