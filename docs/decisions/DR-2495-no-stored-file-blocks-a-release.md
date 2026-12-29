# DR-2495: No stored file that a machine makes blocks a release

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, the same day, on work that kept waiting: find what holds us back and fix it (7:15 AM CT, "your job is to find issues and fix them")
- **Extends:** DR-1889 (the Discover index is made, not committed), DR-0644
- **Word:** Hebrews 12:1

## Context

A release he had waited on since morning passed every check at 1:55 PM and could not merge.

## What was measured

- One file stood in the way: `app/src/lib/legibility-health.json`, a contrast report a script writes from the screens. Any two changes to any screens' colors both rewrite it.
- The helper that joins such files (DR-0644) leaves a note and does not push, unless it is given a key of its own.
- The cost was a second full round of checks, about 40 minutes, on code that had not changed by one letter.

- The second round then sat 42 minutes on one machine that had frozen while it fetched the code. That job had no time limit, and nobody was told.

## Impact

Every session and every release that touches a screen.

## Decision

1. The report is made before each run, build and test (`ensure-legibility-health.mjs`), and is not committed.
2. The joiner lets the old copies go, on branches cut before this.
3. The gate itself is the same: a new page that cannot be read fails the build.

4. Fetching the code for a test job stops after 4 minutes, and the job after 35, so a frozen machine is seen and tried again.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: Quality & Throughput, the accessibility statement | read a stored copy | closed: read one made the same minute |
| Every person: other sessions with open work | their branch holds a copy | closed: the joiner drops it |
| Not in the app yet: a fresh checkout | had a copy | closed: made by the first dev, build or test |
| What was already there: the gate and its baseline | there | closed: unchanged |
| What could be lost: the history of the number | in the file's history | closed: the baseline keeps it, and it only goes down |
| Every road in: build, dev server, tests | n/a | closed: each makes it, and a test holds each |
| When it fails: the script cannot run | n/a | closed: the build stops and says so |
| Who watches it | a test | closed: the same test, against a fresh reading |
| A stopped job is started again by hand | n/a | open: have the lane start it again once by itself; re-review: 2026-12-30 |
| Two more machine-made files are still stored: the endpoint and workflow registers | joined by hand | open: the same way; re-review: 2026-12-30 |

## Verification

`legibility-guard.test.js` holds each place that makes it. `resolve-ledger-conflicts.test.js` passes unchanged for repositories that still store it.
