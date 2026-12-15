# DR-1887: The probe's clock is not a clock — DR-1807's cadence re-review, measured on a six-day outage

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (a record and a dated promise; no code, no workflow line, no surface)
**Type:** orchestration (the site witness's cadence)
**Area:** `.github/workflows/site-health.yml` (its `schedule:`), the DR-1807 re-review due today
**Pairs with:** DR-1807 (the probe does not call a stale build fresh — this closes its dated promise), DR-0125 §31 (GitHub throttles scheduled crons under load; the cadence is "up to ~10 min, not guaranteed"), DR-0975 (a saturated witness is more dangerous than an absent one), DR-0107 (uptime outranks velocity), DR-1875 (a timeout does not kill the witness)
**Session note:** `docs/99-session-notes/2026-12-15-the-sweep-read-the-wrong-tree.md`

## Context

DR-1807 fixed the probe's wording and left one thing open with a date: the runs were 9–11 hours apart against a design of roughly ten minutes, `re-review: 2026-12-15`. That date is today, and in between the site went down for six days — which is the condition the cadence was always going to be judged on.

## What was measured

| what | measured |
| --- | --- |
| design | the `schedule:` fires about every 10 minutes |
| scheduled runs, 2026-12-11 → 12-15 | 09:52 → 02:59 (17h 06m) → 17:54 (14h 55m) → 07:15 (13h 21m) → 22:54 (15h 39m) → 10:23 (11h 29m) |
| the gap across the recovery | **21h 27m** — 2026-12-14T10:23Z to 2026-12-15T07:50Z, not one scheduled run between |
| since the last one | 3h 14m at 11:04Z, still no second run |
| what covered that 21h gap | nothing scheduled. Two `workflow_dispatch` runs, both mine, at 23:48 and 00:59 |
| so, during a six-day sign-in outage | the only outside-in witness fired **once** on its own clock in the final 21 hours, and the site's recovery at 07:50 was caught by that single run |
| worse than DR-1807's finding | yes: 9–11h then, 11–21h now |
| the cause, already on record | DR-0125 §31 — GitHub throttles scheduled crons under load. This account's Actions queue held 48 runs at 01:00 and 29 at 07:00; the probe queues behind them like anything else |

## Decision

1. **The promise is closed, not re-dated: the cron is not a clock, and the record now says so in numbers.** DR-1807 left this open hoping the cadence was incidental. It is not — it degrades exactly when the queue is busy, which is exactly when a deploy is in flight and a witness matters most.
2. **No fix is shipped in this change, and the reason is a ceiling rather than a judgement.** The obvious second clock is a `workflow_run` trigger on the runs that fire constantly anyway (CI, deploy), which would cost the probe a handful of lines. `workflow-register` holds `.github/workflows` at **23964 lines, down only** — it is exactly at the ceiling today. Paying for a trigger means taking those lines out of another workflow in the same change, which is a different piece of work and should not ride in on this one.
3. **What a reader should expect in the meantime is written down**: between `workflow_dispatch` runs, a gap of many hours is normal, not a fault, and "no recent failing run" is NOT evidence the site is up. During any incident the probe is dispatched by hand, which is what happened here five times.
4. `re-review: 2026-12-22` — on the line budget, not the cadence. The question to answer then is which workflow gives up the lines, not whether the cadence is bad.

## Impact

The team stops reading the probe's silence as good news. For six days the instrument that exists to say "the family cannot sign in" fired on its own clock roughly once a day, and the recovery was caught by a single run that happened to land.

## Verification

Measured from the GitHub API on 2026-12-15 at 11:04Z: the ten most recent `site-health.yml` runs with their `event` and `created_at`, filtered to `schedule`, gaps computed from those timestamps; queue depth from `actions/runs?status!=completed` at 01:00 and 07:00. No code changed, so there is nothing to gate: this record is a measurement and a dated promise, and asserting a cron's cadence in a test would pin GitHub's scheduler rather than our own behaviour.
