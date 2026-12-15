# DR-1877: Lessons that share files land together

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B
**Type:** lane
**Area:** the lesson lane (`claude/lesson-*` PRs), `app/src/lib/learn-presentation/learn-integrity-baseline.json`
**Sent in by:** Darrell, 2026-12-15: get the waiting lessons merged now. Test before running. Intuitive design and implementation.
**Pairs with:** DR-0644, DR-1012, DR-1819, DR-1837, DR-1876, DR-0076, DR-0103

## Context

26 lesson PRs were open with auto-merge on. One merged in a day (L382, #3089). The lane was doing what it was built to do and still not landing lessons.

## What was measured

- Every lesson PR edits the same shared files: `ai-usage-ledger.json`, `learn-discover-index.json`, `docs/decisions/INDEX.md`, and for a Living Lesson the integrity baseline (read from the file lists of #3074, #3113, #3061).
- So each lesson that merges puts every other lesson PR back into conflict. Each must take main again, and that push restarts its CI.
- A CI run took 1.5 to 2 hours from push to verdict on 12-14 (six runs read: 22:30 to 00:30, 22:37 to 00:25, 22:43 to 00:28, and three more).
- L385 and L383 went green at 00:25 and 00:28 UTC, L382 merged at 00:30, and both were pushed again by 00:54 to take main.
- At 01:02 UTC 76 runs were queued and two jobs held a runner. GitHub reported Actions operational.
- The merge rule does not require a branch to be current (`strict_required_status_checks_policy: false`). The only thing that blocks a green lesson is the conflict.
- Nothing in the builder reads a lesson PR's merged state; it records the PR link at build time (`lesson_builder.py:2317`).

## Impact

One lesson can land per CI cycle, and each cycle spends a full CI run on every waiting lesson. 26 lessons at that rate is days of runner time for work already written and gated.

## Decision

1. Lessons that are ready at the same time ride one branch: each lesson branch is merged into it as it stands, the ledger files are resolved by `scripts/resolve-ledger-conflicts.mjs`, and the integrity baseline is measured once at the end.
2. The combined branch is tested here before it is pushed: the lesson tests, the full suite, lint, the record guards, a real build and the built-file size guard.
3. A lesson branch that conflicts in code, not in a ledger file, stays off the combined branch and is brought current on its own after it lands.
4. When the combined PR merges, each carried lesson PR is closed with a note naming it. The lesson's commits, record and tests are all on main.
5. This is the hand version. The lasting fix is that a lesson PR stops editing shared files at all: the ledger line, the index row, the Discover entry and the baseline become files main derives after a merge. re-review: 2026-12-17.

## Verification

- 23 lessons carried: 12 Living Lessons and Sovereign A.I. weeks 114 to 124. 18 were carried first; the full local run then failed the ten week-order gates, because weeks 119 and 121 to 124 rode without 116, 117, 118 and 120. Those five came off, then all eleven weeks went on in week order (Darrell 2026-12-15: land 116 to 124 in order). Two disagreements surfaced and were settled: week 123 told the reader what the writer left unread, against the house gate, and now names who counted; week 117's verse check is scoped to earlier weeks, as its title says.
- The 20 test files the carried lessons add or change: 373 tests pass.
- `eslint src --max-warnings 0`: clean. Record, format, citation and interconnect guards: pass.
- `vite build`: passes. `asset-size-guard`: pass; `learn-courses` is 20.84 MiB of the 24 MiB limit.
- Full suite result and the CI verdict are recorded on the PR.
