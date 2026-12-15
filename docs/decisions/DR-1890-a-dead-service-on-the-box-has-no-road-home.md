# DR-1890: A dead service on the box has no road home — the measured gap in DR-1828's road order

**Date:** 2026-12-15
**Status:** Accepted (a finding and evidence; the remedy is DR-1828 §4's own dated re-review)
**Tier:** A (a record; no code, no workflow, no surface)
**Type:** orchestration (REVIEW-OUR-WAYS, DR-0108)
**Area:** the road order itself — `.github/workflows/nas-clock.yml`, `inbox-lessons-waiting.yml`, `loops-health.yml`
**Pairs with:** DR-1828 (we do not need Tailscale; this is evidence for its §4 `re-review: 2026-12-22`), DR-1360 (the NAS initiates and publishes), DR-1159 (the order of roads is mandatory), DR-0108 (a stated can't is a finding, not a stopping place), DR-0107, DR-0975
**Session note:** `docs/99-session-notes/2026-12-15-the-sweep-read-the-wrong-tree.md`

## Context

DR-1828 set the road order on a sound premise: a dead tailnet join is noise, the NAS publishes what the lane needs, and no key is to be asked for. Nothing here disputes that. This records the one case the order does not cover, because it cost six days and was not visible until it was walked end to end.

## What was measured

| what | measured |
| --- | --- |
| the fault | `loops-health` run 49526273496: `services-sync: the 15-minute clock last fired 9244 minutes ago (2026-12-09T01:18:21+00:00); it is not firing` — **6 d 10 h** |
| the fleet's own state | `loops to diagnose:` **empty**; every loop's ledger clean. Nothing crashing; nothing being started |
| the ordering | the clock stopped at `01:18:21Z`, **26 minutes before** #3070 opened on the dark Funnel at `01:44:40Z`. Two independent witnesses. NOT a causal claim — timestamps, not a link |
| road 1, what the NAS publishes | read fine; the census is **151 h** stale, so `inbox-lessons-waiting.yml` run 49503903026 refused it: `SERVED_READ: failed`, "the queue is UNKNOWN, not empty" |
| road 2, a runner road that reaches it | `nas-clock.yml` — written for this exact symptom, an event log that stops then days of nothing — **dispatched and failed at "Join the tailnet (ephemeral)"**, run 49514733979. The queue read's own leg failed 5× with `invalid key: API key does not exist` |
| road 2b, the published HTTP routes, with the Funnel back up | `/wake-orchestrator` and `/wake-orchestrator-control` are `makeFunnelProxy` reverse proxies. They front HTTP services; they do not install a crontab or open a shell |
| road 3 | a hand on the box |
| the cost | the site recovered 2026-12-15 (sign-in `200`, site-health 49491631694) and the clock did **not** come back with it. Six days of site outage became six days of intake freeze: the queue unreadable, 38 shipped rows still carrying stale tags, every lesson body unreachable through its only sanctioned road |

## Decision

1. **Recorded as a gap in the order, not an argument against it.** DR-1828's premise holds for reading: what the NAS publishes is the right first road and it answered. The gap is in *writing* — specifically in restarting something that has stopped. A published census cannot start a clock, and a reverse proxy cannot either.
2. **The gap is named precisely: a service that dies on the box cannot be restarted from the lane at all.** Not "is hard to"; cannot. Road 1 reads, road 2's only mechanism is the retired credential, road 2b is HTTP with no shell. Every automated road to the loop fleet terminates at `TS_AUTHKEY`.
3. **No key is asked for and none is wanted** (DR-1828 §2, and its guard is right to refuse one). This record asks for nothing; it supplies the measurement.
4. **This is direct input to DR-1828 §4's own `re-review: 2026-12-22`**, which already promises the 67 `TS_AUTHKEY` workflows are reversed to published roads. The finding sharpens that question: reversal is straightforward for the readers and unanswered for the *starters*. `nas-clock` is the named hard case, as `inbox-lesson-body.yml` is the hard case on the reading side.
5. No remedy is designed here. A NAS-initiated pull — the box asking the lane "is there work for me", the DR-1360 shape — is the obvious direction and it cannot be built from this side while the clock that would run it is the thing that is dead. That circularity is the finding, and `nas-clock.yml:17` already names it: *"circular. services-sync is the thing with no clock; it cannot install its own clock."*

## Impact

The next session that finds a dark loop stops re-walking these three roads and reads the measurement instead. And the house knows the shape of the hole: the lane can see everything on the box and start nothing.

## Verification

Four runs, each dispatched in this session and cited above by id: 49526273496 (the clock, 9244 minutes), 49503903026 (the census, 151 h, refused), 49514733979 (`nas-clock`, failed at the join), 49491631694 (the site back, sign-in 200). The proxy reading is from `app/functions` on `origin/main`. No code changed, so there is nothing to gate; the claim this record makes is an absence of a road, which a test cannot assert without asserting the absence of every road.
