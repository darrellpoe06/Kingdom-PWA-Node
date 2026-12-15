# DR-1904: A runner inside the house is on the tailnet with no key

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B
**Type:** process
**Area:** `.github/actions/join-tailnet/action.yml`, `.github/workflows/house-runner-arm.yml`, `.github/workflows/loops-health.yml`
**Sent in by:** Darrell, 2026-12-15: make the tailnet work on the runners again, and report the timelines after testing and understanding.
**Pairs with:** DR-1898, DR-1828, DR-1831, DR-1810, DR-1805, DR-1360, DR-1284, DR-0076

## Context

DR-1898 says the tailnet road stays and must work until a sovereign road is proven. The join on
GitHub's runners has been dead since 2026-10-28. DR-1831 named the house runner as the road for SSH
work and recorded it as stuck.

## What was measured

All on 2026-12-15, US Central.

- GitHub's runner, 12:56 PM: five join attempts, each `invalid key: API key does not exist`. The key
  is gone on Tailscale's side. Nothing in the house or the repository can mint one.
- The house runners are no longer stuck: 4 are up, and `house-runner-4` took a job at 9:17 AM.
- A new `roads` job on a house runner, 2:10 PM, with no join and no key: the NAS, the worker tower
  and the presenter tower each answered on their tailnet address. The same job then opened SSH into
  the NAS with the key the lane already holds. Whole job: 31 seconds.
- The LAN addresses did not answer from the runner's container, and the tailnet name did not resolve.
- `loops-health` had failed on every run. On a house runner it read the NAS itself: 20 loops, each
  with its own ledger, in 33 seconds.
- The dead join had hidden a fault for six weeks: two lines of the reader that runs on the NAS were
  joined into one, a syntax error. It could not show while no run reached the NAS.
- `loops-health` now ends red on one true finding: `house-runner-pull` says `proof-failed`.
  The proof asks for a `services:` container, and a runner that itself runs in a container cannot
  start one. So the pull-request gate cannot move to the house yet.
- The same read shows `services-sync` reporting `FAILED: supabase` on each cycle.

## Impact

The 47 workflows that SSH into the NAS have a working road that needs no key and no outside mint.
The pull-request gate stays on GitHub's runners.

## Decision

1. The one join door asks first whether the NAS already answers on its tailnet address. If it does,
   the runner is inside the house: no join, no key. It names the NAS in `/etc/hosts` and answers
   `tailscale status` with a live knock on the NAS, so each caller's own check still measures the
   road (DR-1284). On GitHub's runners nothing changes.
2. `house-runner-arm.yml` gains a dispatch-only `roads` job that measures which doors a house job has.
3. `loops-health` runs on the house runner. Its joined lines are split, and a test holds that.
4. A workflow moves to the house runner only when its newest run is red on the dead join. One that
   passes today is not touched (DR-1898). The ceiling of 67 is unchanged.
5. No key is asked of Darrell (DR-1828). The GitHub-runner join stays dead until a key exists.
6. Stop-path: set `runs-on` back to `ubuntu-latest`.

## Verification

- Runs 49636137474 and the SSH re-run (roads, green), 49637701331 (loops-health reading the NAS).
- `a-runner-inside-the-house-needs-no-key.test.js`; the four tailnet tests pass unchanged.
- re-review: 2026-12-22. Count `loops-health` runs on the house runner for 7 days, then move the
  next red SSH workflows. Not done: the `services:` proof, the supabase failure, the other 38 red.
