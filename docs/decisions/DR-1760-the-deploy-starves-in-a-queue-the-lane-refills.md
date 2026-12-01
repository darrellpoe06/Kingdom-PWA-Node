# DR-1760: the deploy starves in a queue the lane refills

**Date:** 2026-12-01
**Status:** Accepted — finding recorded; the remedy is a Governor's call, dated
**Type:** orchestration
**Tier:** B — the remedy edits the merge / CI / deploy lane, which DR-0107 forbids shipping unproven
**Area:** `.github/workflows/keep-prs-current.yml`, `ci.yml`, `deploy-cloudflare-pages.yml`
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19
**Pairs with:** DR-0107 (prove the deploy; a stale site is the worst outcome), DR-0125 (the site's own witness), DR-0644 (keep-prs-current), DR-0103, DR-0075

## Context

The last successful deploy is `b1bcf3165` at 09:03Z; the three merges since —
`997eed0ca`, `80f990b7b`, `5a9349464` — did not deploy. It did not silently stop
firing, as on 2026-07-06: it fires every time, queues, and the next merge cancels
it before a runner is reached.

## What was measured

At 10:40Z: **15 CI runs queued, 1 in progress**, 28 queued runs in all, 13 of my
PR's 17 checks still queued 35 minutes after the push. One run's ~23 jobs
saturates the pool, so the lane is single file: about **2.4 CI runs an hour**.

Demand, from the lane's own triggers: `keep-prs-current` runs **on every push to
main** and twice an hour on cron, with a budget of **6 merge attempts per run**
(`keep-prs-current.yml:139`); each merge pushes a PR branch and `ci.yml`'s push
trigger runs a full CI on it. So one merge demands up to six full CI runs, on top
of what each live session pushes — and main merged three times in twenty minutes.

**Demand exceeds capacity by roughly an order of magnitude**, so the queue never
drains: the lane refills it on every merge. The deploy is one job in that same
pool, and main merges faster than the pool can reach it.

## Impact

The served build falls behind main indefinitely while every instrument reports
healthy: CI green, the deploy fires, nothing errors — DR-0107's failure by a
second road. `site-health.yml` (DR-0125) is queued too, so freshness cannot be
read while this holds.

## Decision

1. **Record it; do not ship the remedy blind.** Every candidate fix edits the
   merge / CI / deploy lane, and DR-0107 forbids that without watching a real
   merge produce a real deploy — the very thing the queue is withholding.
2. **The recommended remedy, for the Governor:** take `keep-prs-current` off its
   `push: main` trigger and leave the cron, so a merge stops demanding six CI
   runs; and give the deploy a pool the PR fan-out cannot crowd out.
3. **No unilateral fleet action** — cancelling other sessions' runs or raising
   concurrency is a fleet judgment, not this session's.

## Verification

- Measured, not inferred: queue depths and in-progress counts from the Actions
  API; the trigger and budget read at `keep-prs-current.yml:80-93` and `:139`.
- Honest limit: the served build was NOT read. This sandbox has no route to
  poetech.us (DR-0125) and the runner witness is queued, so "behind" means main's
  tip has no successful deploy, not a measurement of the site; Cloudflare's own
  `pages build and deployment` is queued too and may publish independently.
  `re-review: 2026-12-04` — read a site-health run, then measure or retire this.
