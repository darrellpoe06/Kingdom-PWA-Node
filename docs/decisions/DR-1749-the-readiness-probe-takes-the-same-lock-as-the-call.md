# DR-1749: the readiness probe takes the same lock as the call

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** C — the second-largest live cause of failed builds
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_writer.py`, `infra/nas-lesson-builder/test_lesson_builder.py`
**Pairs with:** DR-1232 (the lock this completes), DR-1745 (the same census), the three-brakes concurrency lock (P11)
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01: *"What is wrong with the pipeline?!!!!!!"* The census that
answered him named two live causes. DR-1745 took the first. This is the second.

## What was measured

**9 rows** died with the CLI's own sentence: *"Failed to refresh OAuth token:
another Claude Code process is refreshing it or exited mid-refresh"* — oldest
2026-11-12, and **2 of the 5 builds attempted on 2026-12-01**.

DR-1232 already diagnosed this class on 2026-10-27 and serialized `claude -p`
behind `one_at_a_time(lock_path())`. It left the **readiness probe unlocked**.
`CliLocal.probe()` runs `claude --version` and then `claude auth status`, and
`auth status` reads — and can refresh — the single sign-in file. The service
runs that probe on **its own clock** (`_ready_cached`, a one-minute TTL on every
`consider`), not the build's, so it can fire while a locked build is mid-call.

**The timing says the same thing.** Both of that night's OAuth deaths landed
**8 s and 9 s after `build:writing`** (00:02:57→00:03:05, 00:17:45→00:17:54) —
the start of the call, where a colliding refresh lands. A healthy write on the
same night took **9–11 minutes**.

## Impact

The two services that share this sign-in (`poetech-lesson-builder` and
`poetech-fill-versions`, both on `LESSON_BUILDER_DATA`) now hold one lock across
**every** invocation of the CLI, not only the writing one.

## Decision

1. **`probe()` runs inside `one_at_a_time(self.lock_path())`** — the same box-wide
   lock `transmit()` takes, around both `--version` and `auth status`.
2. **The lock stays a courtesy, never a gate**: where it cannot be made the call
   still runs, and `flock` is released by the kernel if a holder dies.
3. **Not changed:** `LESSON_BUILD_PARALLEL` stays 3. Parallel builds are not the
   fault; an unlocked probe beside them was.

## Verification

- **Proven to catch:** removing the lock from `probe()` turns the case red with
  `['free', 'free'] != ['held', 'held']` — both probe calls running while the
  box-wide lock was free, which is the defect exactly.
- **147 builder cases green**, plus 24 in the sibling Python suites.
- **Honest limit:** this is a code-path diagnosis plus the timing above, not a
  log from the NAS — this session has no tailnet road to its journal (DR-1360).
  The measurement that will settle it is the next OAuth-class row, or its
  absence. `re-review: 2026-12-08`.
