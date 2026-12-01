# DR-1760: the deploy waits an hour for a runner, so deployed stops equalling recorded

**Date:** 2026-12-01
**Status:** Accepted — finding recorded; the remedy is a Governor's call, dated
**Type:** orchestration
**Tier:** B — the remedy edits the merge / CI / deploy lane, which DR-0107 forbids shipping unproven
**Area:** `.github/workflows/keep-prs-current.yml`, `ci.yml`, `deploy-cloudflare-pages.yml`
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19
**Pairs with:** DR-0107 (prove the deploy), DR-0125 (the site's own witness), DR-0054 (one lane, merge = deploy), DR-0644, DR-0075

## Context

A deploy waits about an hour for a runner, so the served build trails main by
that plus whatever merges in the window. It did not silently stop firing as on
2026-07-06 — it fires every time and runs eventually; it is slow enough that the
lane's own promise stops holding.

## What was measured

**Latency, end to end:** the deploy for `997eed0ca` was created 10:17:14Z by its
push and succeeded **11:14:44Z — 57 minutes queued**. Before it landed the site
served `b1bcf3165` (09:03Z) through SIX merges; of that window's deploys three
were cancelled by a later one and two sat queued.

**Why:** 15 CI runs queued at 10:40Z (17 by 11:00) against **1 in progress** —
one run's ~23 jobs saturates the pool, so the lane is single file at about **2.4
CI runs an hour**. Against that, `keep-prs-current` fires on every push to main
with a budget of **6 merge attempts** (`keep-prs-current.yml:139`), each merge
pushing a PR branch whose push trigger runs a full CI. One merge demands up to
six runs; main merged three times in twenty minutes, so the queue never drains
between merges and the deploy joins the back of it.

## Impact

The served build trails main while every instrument reads healthy: CI green, the
deploy fires and succeeds, nothing errors. DR-0054's rule is intact — one lane,
no post-merge human step — but its promised consequence, deployed = recorded,
does not hold; DR-0054 §3 names the symptom a reader meets, the header BUILD
stamp, the first question of every bug report.

## Decision

1. **Record it; do not ship the remedy blind.** Every candidate fix edits the
   merge / CI / deploy lane, and DR-0107 forbids that without watching a real
   merge produce a real deploy — an hour per observation.
2. **The recommended remedy, for the Governor:** take `keep-prs-current` off its
   `push: main` trigger and leave the cron, so a merge stops demanding six CI
   runs; give the deploy a pool the PR fan-out cannot crowd out. **No unilateral
   fleet action** — that call is the Governor's, not this session's.

## Verification

- Measured: the 57 minutes from the run's own `created_at` / `updated_at`, queue
  depths from the Actions API, the budget in `keep-prs-current.yml`.
- **This record's first draft was wrong and is corrected here:** it said the
  deploy "is never reached" — then `997eed0ca` deployed. Slow is not deadlocked,
  and DR-0076 §1 cuts against over-claiming as hard as under-claiming.
- Honest limit: the served build was not read from here. `curl https://poetech.us/`
  answers `CONNECT tunnel failed, response 403` — verified, not cited — so
  freshness comes from the deploy record, never the site. `re-review: 2026-12-04`.
