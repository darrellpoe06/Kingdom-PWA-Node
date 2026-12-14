# DR-1812: A lesson that updates the Learn search index still skips the walls

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A (which CI legs a branch push runs; the required check and the aggregator are unchanged)
**Type:** lane
**Area:** `scripts/ci-legs.mjs`, `app/src/__tests__/ci-runs-only-the-legs-a-change-needs.test.js`
**Sent in by:** Darrell, 2026-12-08: find out why the GitHub runners are backed up and fix it; and
whether the earlier records on this were reviewed.
**Pairs with:** DR-1601 (the rule this repairs), DR-1604 and DR-1760 (the same saturation, remedies
proposed and not taken), DR-1810 (the house runners)

## Context

DR-1601 lets a lesson-only branch skip the 12 PostgreSQL wall legs, the door journeys and, when the
course is not one the layout probe opens, the layout leg. Since the Learn search index became a
committed file, every lesson PR regenerates `app/src/lib/learn-discover-index.json`. The classifier
did not know that path, so it answered "not lesson-only: every leg runs" for every lesson.

## What was measured

2026-12-08, 10:20 AM Central. The account's hosted pool is 20 jobs at once and stood at 19 to 20
from about 8:30 AM. CI was about 2,474 of 2,800 runner-minutes since 7:30 AM. Of 108 CI runs since
midnight: 49 cancelled, 23 failed, 21 succeeded, 15 waiting. A finished lesson run is 26 jobs and
115 to 120 runner-minutes (vitest about 65, the surface sweep 13, the layout probe 12, the 13 wall
and door legs about 15), and a median 94 minutes on the clock.

The driver is the train, not one job. Thirteen lesson PRs were open. Each time one lands, the
others conflict in the shared files (the index, the lesson dates, INDEX, the ledger), each is
merged with main again, and each push cancels its own run in flight and starts another. Branch
`lesson-1a1e4ef0` started seven runs today; five were cancelled. Classifier logs on #3048, #3055
and #3035 all read "not lesson-only (app/src/lib/learn-discover-index.json)".

The earlier records were read. DR-1604 proposed six reductions and DR-1760 left the remedy as the
Governor's call; neither was applied, and both re-review dates (2026-11-26, 2026-12-04) passed.

## Impact

Every lesson run held 13 more job slots than it needed, in a pool of 20, during a train of
thirteen. Lessons and the deploy on main waited behind them (a main deploy waited 34 minutes).

## Decision

1. `LIGHT` gains `app/src/lib/learn-discover-index.json` and `learn-discover-reviewed.js`. No wall,
   door journey or layout sweep reads either; the discover journey runs in the surface sweep, which
   is never gated. The code that reads the index (`learn-discover-*.js`) stays heavy.
2. Not done here, with why: the train itself. Its cure is fewer conflicts between lessons in flight
   (the derived files) or more runners (DR-1810, which needs a token only Darrell can grant).
   Narrowing the freshness and auto-merge triggers (DR-1604 items) was measured at under 10 percent
   of today's minutes and changes the deploy lane, so it waits for a proof of deploy.
   `re-review: 2026-12-10`.

## Verification

- Four real lesson PR file lists (#3048, #3055, #3035, #3041) replayed through the classifier: all
  now skip the 13 wall and door legs; #3055 (Sovereign A.I.) also skips layout.
- The suite passes 19 of 19. PROVEN TO CATCH: with the old classifier the new #3048 case fails.
- Saving: 13 of 26 jobs and about 15 of 117 runner-minutes per lesson run. It is a part of the
  backlog, not all of it; the measured share is stated so nothing here is over-claimed.
