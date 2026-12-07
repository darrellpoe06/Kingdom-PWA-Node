# DR-1778: The builder asks 0349 to release dead claims on every wake

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (one call and one database method in the NAS lesson builder, with their tests; 0349's own bounds are unchanged)
**Type:** fix
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`release_dead_claims`, `Service.release_dead`, `DEAD_CLAIM_MINUTES`, `DEAD_CLAIM_MAX`), `infra/nas-lesson-builder/test_lesson_builder.py`
**Sent in by:** the coordinating session (#2930), 2026-12-01: DR-1745's release reached main without its caller. Asked to land it the way DR-1745 states.
**Pairs with:** DR-1745 (completes it), DR-1777 (the budget-drain fix), DR-1710, DR-0771

## Context

DR-1745 decided that a lesson claim that died is released in the database by 0349's `lesson_inbox_release_dead_claims`, "on the every-wake path the alarm already proved". On main, 0349 and its CI smoke exist, but `lesson_builder.py` never calls the function. Meanwhile the census shows 30, then 32, rows held in `lesson-building` with no lesson built.

## What was measured

- `git grep release_dead_claims origin/main` finds the function only in `0349-a-lesson-claim-that-died-is-released.sql` and `scripts/lesson-claim-release-ci-smoke.sql`. There is no caller in `infra/nas-lesson-builder/`.
- The alarm's every-wake path is `Service.sweep_stale()`, called each wake of `listen_forever` and spaced by `STALE_SWEEP_SECONDS` (900).

## Decision

1. **`Service.release_dead()` asks 0349 with `DEAD_CLAIM_MINUTES` (90) and `DEAD_CLAIM_MAX` (3)**, DR-1745's numbers, overridable by environment. It is called from `sweep_stale()` once the spacing allows, so it never runs more often than the alarm.
2. **Each freed row rings the bell and is logged** by id, minutes, release number and outcome, never a word of its body.
3. **A database without 0349 never stops the service.** The fact is said once, and a database object without the method is passed over quietly.
4. 0349's bounds stand as written. It releases only claims held past twice the build budget, and gives a row up with its reason after three releases.

## Impact

Claims that died are freed on the next spaced wake and offered again. A row that keeps dying is given up with its reason instead of looking busy forever.

## Verification

- `test_PROVEN_TO_CATCH_every_wake_releases_dead_claims_through_0349`: with the call removed it fails `[] != [(90, 3)]`, as DR-1745 states. With it, it passes, rings the freed row, and keeps the spacing.
- `test_the_release_never_stops_the_service_when_0349_is_not_applied`: passes.
- `python3 -m unittest test_lesson_builder`: 173 OK. ruff: no new findings in the touched files.
- After merge: the box takes the code through `services-sync`. The census is read for rows leaving `lesson-building`. Whether 0349 is applied live is checked by the first wake's log (`lesson-release:`).
