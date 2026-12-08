# DR-1829: A row waits for a trigger, never a counter

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** B -- the home lesson builder's retry rules; the brakes (budget, lock, kill-switch) are unchanged
**Type:** ways
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (eligibility, Build.fail, Service), its tests, migration 0352, `infra/nas-loops/lesson-queue-census.py` (prose)
**Pairs with:** DR-1202, DR-1710 (the backoff and the requeue door), DR-0248 (budget + lock), DR-0621 (hold the hand of the process), DR-1828

## Context

Darrell, 2026-12-08: *"Why should we need a counter that isn't continuously
clearing the road?!"*, *"Trigger based?!"* and *"Only run when they are
transcription is done."* The public census counted 120
waiting rows, every one build-failed at a retry ceiling: 64 on the weekly model
limit, 13 transient, 26 refused by the gates, the rest crashed or other. Twice a
hand-written migration (0347, 0348) named ids to re-offer them. That was the
manual step the workflow should never have needed.

## What was measured

- **One limit, many rows.** Each row waited the machine's limit out alone, so
  one limit spent 13 tries on every row it met.
- **Counters strand, they do not brake.** The brakes are the build's wall
  clock, the row lock and `kill_state`; the 13/12 ceilings only left rows dead.
- **Unstamped is not unknown.** Every failure path stamps its code, so an
  unstamped row failed before stamping existed, under a different code.

## Impact

No row is stranded by a count; a row is offered when something changes, and a
failure never re-offers itself, so there is no tight loop.

## Decision

1. **One limit pauses the house.** A rate-limited or transient failure writes
   `model-limited.json` until the day the limit names, else a doubling backoff
   capped at a day. No build starts while it holds; a publish clears it.
2. **Triggers, not counters.** A row the machine failed is offered on the
   first wake after its failure: service start, the pause ending (the listen
   loop sleeps exactly until then and sweeps), or a publish clearing it. A row
   the gates refused keeps its 5 immediate tries, then waits for the builder's
   code to change, once per change. No numeric ceiling remains.
3. The requeue door (DR-1710) stays. The 120 waiting rows need no requeue:
   the first wake under this code offers them; the pause absorbs the limit.
4. **The words arriving ring the builder (0352).** 0243 rang only on an insert
   or a tag change; now an empty body becoming words rings too.
   `re-review: 2026-12-15`: read the census and record how many became lessons.

## Verification

- `OneLimitPausesTheHouse` (9 cases): the reset day is read, else backoff; a
  gate refusal never pauses; nothing is claimed while paused; a publish wakes.
- Proven to catch: with the wake rule disabled, a row's own failure re-offered
  it (`[['r1']] != []`).
- 0352 on a scratch Postgres 16: it applies twice cleanly. Words arriving ring;
  an edit, a non-lesson row and a building row do not. Under 0243 the same
  words arriving rang nothing.
- Pins rewritten from "stranded" to the trigger rules. All 222 builder tests
  pass, plus `test_fill_versions` and `test_why_the_builds_failed`.
