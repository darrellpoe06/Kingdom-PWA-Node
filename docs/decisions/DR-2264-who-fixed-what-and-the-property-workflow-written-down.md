# DR-2264: Who fixed what, how fast, and whether it stayed fixed; and the property workflow written down

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (one read-only panel and one document; no table, grant or policy)
**Type:** feature
**Area:** `app/src/modules/properties/fix-report.js`, `WhoFixedWhat.jsx`, `PropertiesApp.jsx`; `docs/02-modules/PROPERTY-WORKFLOW.md`
**Sent in by:** Darrell. 2026-12-22: "see who did the support, how quickly, how well, how long it stayed fixed." 2026-12-23: "Comprehensive workflows?!!!!!!!!!!!" and "Integration Guides?!!!!!!"
**Reserved:** `refs/heads/reserve/dr-2264` on origin.
**Pairs with:** DR-1213 (one queue across every home), DR-2222, DR-2246, DR-2248

## Context

The database has stamped every step of every job since 0262 (filed, sent, fixed, opened again), and nothing added it up. The property steps were each recorded in their own decision, and no page said how they join.

## What was measured

- `door_events` holds filed, assigned and status changes with their time for every job; `loadAllWorkOrders` already reads them, and no screen summed them.
- `docs/02-modules/` held no property document.

## Impact

Choosing whom to call rested on memory, and a repair that failed twice looked like two separate jobs.

## Decision

- **"Who fixed what" sits under the Work board** for the owner and a manager. Each worker: jobs, fixed, open, the usual time to be sent and to be fixed, and whether it stayed fixed. The jobs are listed under the name.
- **It came back** when the same area of the same home is reported again within 30 days, or the job is opened again. That counts against the fix that did not hold.
- **Nothing is called a success early.** Before 30 days it says it is too soon to say. A job from before the clock is counted and not timed.
- **The database decides who reads which jobs.** The panel adds no access, and a tenant or worker is not offered it.
- **One page holds the whole workflow**, step by step, with what is not built named and dated.

## Verification

- `who-fixed-what-and-did-it-stay-fixed.test.jsx`: the times, the repeat charged to the first fix, the too-soon rule, and a failed read that shows no record.

## Not done, and why

- **Cost per job.** No job holds a cost yet, so none is shown. `re-review: 2026-12-30`.
