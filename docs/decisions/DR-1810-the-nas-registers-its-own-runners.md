# DR-1810: The NAS registers its own CI runners

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** C (a clock-driven pass that starts compute; brakes below, proven in CI)
**Type:** infrastructure
**Area:** `infra/house-runner/`, `infra/nas-loops/services.json`, `.github/workflows/house-runner-arm.yml`, `.github/workflows/loops-health.yml`
**Sent in by:** Darrell, 2026-12-08: "Make the house machine the required check so lessons stop waiting"
**Pairs with:** DR-1805 (the house runners), DR-1360 (the NAS starts every road), DR-0248 (budget and lock), DR-1159

## Context

DR-1805 merged the house runners and the workflow that registers them, proves them, and switches
the lane. It is not live: the lane still runs on GitHub's runners and lessons still wait on them.

## What was measured

- `house-runner-arm` on main, 2026-12-08: failed at its first step, "LANE_PUSH_TOKEN is not set; a
  runner cannot be registered without it."
- The same job then walks the tailnet to the NAS. That join is failing in the other lanes that use
  it, so the job would have stopped there with the secret set.
- The NAS already holds a GitHub token of its own (`/volume1/PoeTech/secrets/github-token.txt`) and
  already runs riders on the services-sync clock (`learn-thumbs-pull` is one).

## Impact

The required check cannot move to the house machine by the road DR-1805 built. Every lesson PR
keeps waiting on a hosted runner.

## Decision

1. The NAS registers its own runners. `house_runner_pull.py` runs on the NAS on the services-sync
   clock: too few runners up, it mints a registration token with the NAS's token and runs
   `install.sh`; runners up and unproven, it dispatches `house-runner-arm.yml` for the proof; proof
   green, it sets `CI_RUNS_ON=house`; proof red, it says so and leaves the lane where it is.
2. `house-runner-arm.yml` takes `install=false`, so the proof runs without the tailnet road.
3. The registration token reaches the installer by environment only, never a command line or a file.
4. Every refusal is written to `last-run.json` with the permission the token lacks. `loops-health`
   reads it and goes red on refused, no-credential or proof-failed.
5. Brakes (DR-0248): one pass per 14 minutes until armed, one a day after; a lockdir; 30 s per API
   call; 300 s on the installer; `timeout 420` on the pass; a red proof is asked again after 6 hours.
6. Stop: `enabled: false` in `services.json`; delete `CI_RUNS_ON` to return every job to GitHub.

## Verification

- `infra/house-runner/test_house_runner_pull.py`: 12 cases, run under Python 3.8 and 3.11 in CI.
  Proven to catch: arming on a running proof fails 2 of them.
- Dry run here with no token: `no-credential`, exit 0, and the second call inside the stamp skips.
- Not verified: a pass on the NAS. The NAS token must be allowed to register runners
  (Administration), start workflows (Actions) and set variables (Variables). Only Darrell can grant
  those; without them the pass names the missing one and changes nothing.
- `re-review: 2026-12-09`: read the pass's `last-run.json` through `loops-health`.
