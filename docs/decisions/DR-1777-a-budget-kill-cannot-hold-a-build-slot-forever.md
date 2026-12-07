# DR-1777: A budget kill cannot hold a build slot forever

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (one function in the NAS lesson builder and its test; the AI-class brakes stay whole)
**Type:** fix
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`run_with_budget`, `DRAIN_SECONDS`), `infra/nas-lesson-builder/test_lesson_builder.py`
**Sent in by:** Darrell's directive "Fix the builder so all 8 become lessons!!!!" (DR-1710), after the census showed claims piling up with nothing built
**Pairs with:** DR-1710, DR-1745, DR-0248, DR-0076

## Context

After DR-1710 merged, the house's own census showed the builder ready on code ba9d9c40 while the rows held in `lesson-building` rose: 30 at 19:02Z, 32 at 20:17Z. No lesson PR had appeared since 11-26, and no row was tagged failed. A database read from the coordinating session found 20 rows at "claimed" only and 7 at "writing", the latest write started at 04:02Z, and none ever written.

## What was measured

Read from `lesson_builder.py` on main:
- Every build waits on a semaphore of `PARALLEL` (3) slots inside `_run_job`. Its row stays in `self.active` while it waits.
- `release_stale()` skips every row in `self.active` by design (a live build is never released). So if the 3 slots never free, every claim queued behind them is held for good.
- `run_with_budget()` kills the build's process group on overrun, then calls `p.communicate()` with no timeout. A helper the writer starts in its own session is outside that group. If it holds stdout, that call never returns.

Reproduced in a test. With today's code a helper living 60 s held the slot for 60.05 s after a 1 s budget; a helper that never exits holds it forever.

## Decision

1. **After a budget kill the pipes drain for at most `DRAIN_SECONDS` (5), then are closed.** The build is reported `timed_out` and its slot frees. `_run_job` then tags the rows `build-failed` with the budget reason, as before.
2. **Nothing else changes.** The budget, the per-row lock, `release_stale`'s respect for live builds, and the attempt ceilings stay as they are.
3. **This is one proven hazard, not the whole diagnosis.** Whether it is what holds the box's slots now is for the builder's own log (journalctl) to show, which has been asked for. DR-1745's database release (0349) is also not yet called from the builder; that wiring is its own change.

## Impact

A writer whose helper outlives a budget kill can no longer stall the lane. The slot frees, the row is tagged failed with its reason, and the queue moves.

## Verification

- `test_PROVEN_TO_CATCH_a_helper_that_escapes_the_group_cannot_hang_the_slot`: fails on main (60.05 s, not under 20). Passes with the fix (about 6 s).
- `python3 -m unittest test_lesson_builder`: 172 OK.
- ruff: no new findings in the touched files.
- After merge: the box takes the code through `services-sync`. The census is read again for rows leaving `lesson-building`.
