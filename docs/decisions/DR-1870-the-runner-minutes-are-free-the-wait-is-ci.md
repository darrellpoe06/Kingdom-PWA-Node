# DR-1870: The runner minutes are free; the wait is CI's fan-out

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B
**Type:** lane
**Area:** `.github/workflows/deploy-freshness.yml`, `migrate-freshness.yml`, `ci.yml` (measured, not changed)
**Sent in by:** Darrell, 2026-12-14: cut the minutes now, after reviewing the DRs.
**Pairs with:** DR-1604, DR-1012, DR-0107, DR-0076

## Context

Darrell asked for the GitHub Actions minutes to be cut, worried that paid access was used up in one day. The session had reported about 4,666 wall-minutes for 2026-12-14 and pointed at DR-1604 items 1 and 2.

## What was measured

Read on 2026-12-15 through the REST API:

- The repository is **public**. Every job runs on `ubuntu-latest` (`CI_RUNS_ON` and `DEPLOY_RUNS_ON` are unset). Standard GitHub-hosted runners are free and unmetered for public repositories, so this repository spends no paid minutes.
- The 4,666 figure was wall time, including queue time and pending runs that were cancelled. Real runner time, summed from job start to job end for the 126 runs that ran, was about 1,500 minutes. **CI is 1,336 of them** (331 jobs). The four vitest shards are 767 minutes; "every registered surface opens" is 171 minutes.
- Deploy freshness fired 90 times, all on `workflow_run`. 83 were cancelled while pending, and the whole workflow used 6 runner minutes. Migration freshness used 10.
- CI ran 33 times on branches and once on main. A merge made with `GITHUB_TOKEN` starts no CI on main, so a branch's CI finishing is the event that marks a merge (DR-1012).

## Impact

DR-1604 items 1 and 2 rest on the idea that a branch's CI finishing cannot make main's deploy stale. That idea is wrong: it is the merge signal, and a `branches: [main]` filter would cut the hook DR-1012 added. The cut would save about 16 runner minutes a day, which is nothing.

## Decision

1. DR-1604 items 1 and 2 are **declined**, and the measurement above is the reason. The freshness triggers stay as they are.
2. Nothing is cut for cost, because there is no cost. What Darrell feels is the **queue**: one CI run fans out about 10 jobs, so a few pushes fill the account's concurrent-job limit.
3. The lever for the queue is CI's fan-out, chiefly the four vitest shards and the surface probe, together with fewer pushes per PR. It is not the heals.

## Verification

The numbers come from `actions/runs` and per-run `jobs` for runs created on or after 2026-12-14 06:00 UTC, summed by workflow. Repeat the same sum before any lane change made for cost.

re-review: 2026-12-22. Measure whether CI's fan-out queues PR checks for more than 15 minutes. If it does, propose a fan-out change with its own proof.
