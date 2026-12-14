# DR-1814: A lesson row never waits on a writer that is down

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** C (a clock that starts lesson builds; ships with budget, lock, back-pressure and a kill-switch)
**Type:** lane + surface
**Area:** `app/src/lib/research-lessons.js`, `app/src/components/ResearchSection.jsx`, a scheduled task (hourly) bound to the coordinating session
**Sent in by:** Darrell, 2026-12-08, from the Research page: where are these lessons, why are they not created automatically, what does that workflow look like, fix it foolproof.
**Pairs with:** DR-0669 (the NAS lesson builder), DR-1710 (the builder finishes the researched lessons), DR-1635 (a link is always a lesson), DR-1360, DR-0076, DR-1813

## Context

The Research page said every link is researched and then becomes a lesson. A link is fetched on the
NAS, its words written down, a reading made, and a lesson row filed in `agent_inbox`. The NAS
lesson builder then writes the lesson with whichever writer answers, gates it and pushes it.

## What was measured

2026-12-08, 10:50 AM Central, read from `agent_inbox`:
- 47 lesson rows filed from research. None carries a lesson id. 93 of his lesson rows wait in all;
  the oldest is from 2026-09-29.
- The last build stage on any row is 2026-12-04 8:32 AM Central. Nothing has been claimed since.
- Reasons on the rows: the house writer over its weekly limit (12), could not refresh its sign-in
  (8), exited with an error (15), a git error (2), a draft that failed the gates (1). Two claims are
  dead, held since 2026-10-27 and 2026-12-01. Four requeued rows were never taken.
- The builder claims nothing while no writer answers. The hourly Routine, the stated fallback,
  left every row that carried a build attempt to the NAS. So no one was building them.
- The page had no place to say any of this: it showed 41 answered and promised a lesson.

## Impact

Every link he sent for a lesson since 2026-10-22 stopped at a row. The promise on the page was
untrue for all 47, and nothing told him.

## Decision

1. **A second writer with a deadline.** An hourly scheduled task finds his lesson rows that the
   house has not built in 6 hours (a claim whose last stage is older is dead), claims at most two
   teachings with one atomic update, reads their words and hands each to its own fresh session,
   which builds one lesson through the ordinary gated lane. The next tick tags the row
   `lesson-captured` once its branch exists, or releases it with the reason on the row.
2. **Brakes.** Two teachings a tick; the atomic claim; nothing started while six or more lesson
   pull requests are open; it disables itself on six failures in four hours or a missing tool.
3. **The page says what is true.** `research-lessons.js` reads the rows' tags and the Research page
   prints how many lessons were filed, built, being written and waiting, the oldest wait, and each
   reason in plain words. The sentence now says a link is filed to become a lesson.
4. Not done here, with why: the house's own writers (the NAS sign-in and the towers) can only be
   mended on the NAS, which this session cannot reach. `re-review: 2026-12-10`.

## Verification

- `research-lessons.test.js` (7): states and reasons from the real tag shapes; a failed row is
  never counted built and a dead claim never counted as being written (proven to catch).
- `research-section-render.test.jsx`: the strip on screen with counts, the oldest wait and the
  reason; no strip when nothing was filed. 49 of 49 across the Research suites.
- The scheduled task exists and is enabled; its first tick is 11:50 AM Central. No lesson has been
  built by it yet: that is the proof still owed, and it is watched.
