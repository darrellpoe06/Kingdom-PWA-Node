# DR-1882: The house says which of its machines it can still reach, and rings once when one goes dark

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one read-only rider on the NAS's already-armed clock; it restarts nothing and changes nothing on any machine; budget and lock)
**Type:** orchestration
**Area:**
- `infra/nas-loops/house-devices.py`, `house-devices.json`, `house-devices-install.sh`, `test_house_devices.py`
- `infra/nas-loops/services.json` (the `house-devices` entry)
- `.github/workflows/loops-health.yml` (the witness reads its ledger), `.github/workflows/ci.yml` (its tests)
- `scripts/system-flow-registry.mjs`, `app/src/__tests__/a-service-comes-home.test.js`

**Grounds:** DR-1360 (the house is its own witness), DR-0277 (the witness sits outside the failure domain), DR-0156 (the family's bell), DR-0248 (budget and lock), DR-0076 (unknown is never reported as healthy), DR-1119 (a service comes home by one Way).
**Declared by:** Darrell, 2026-12-14, with the tailnet's device list open on his phone: *"How can we make sure we still have access sovereign ways... even if and when these or some go down?"* Then: *"Yes, build the watch."*

## Context

The house runs on a handful of machines: the home NAS, two towers at the church, the church NAS, a laptop and phones. They reach each other over the tailnet. When one drops off, nothing says so. A person finds out days later, when a job that needed it has already failed.

## What was measured (2026-12-14, from the laptop and the home NAS)

- `tailscale status`: the church NAS (`tlcrackstation`) last seen 187 days before. A second church machine (`tlc-tech-team`) last seen 78 days before. Neither had ever rung a bell.
- The home NAS could not look up any name: 1,247 failures in 30 minutes, UDP queries timing out while TCP answered. `/proc/net/sockstat` showed 35,729 UDP sockets in use, 122,144 of them held by the camera bridge (`go2rtc`). The NAS's copy of the repository had stopped at a commit from 2026-12-09, so the fault was about five days old. Nothing rang. After one restart of that container the count was 78 and names resolved in 0.01 s.
- The NAS reaches the LEFT tower's model server at `100.69.19.13:11434` only since that night; lessons written by the tower depend on that road.

## Decision

1. **One rider on the NAS asks its own tailscaled which machines it sees**, once per services-sync cycle (DR-1360). No runner and no key stand between it and the answer.
2. **A machine the house expects is rung about once.** `house-devices.json` names each expected machine and how long it may be dark. Past that limit the family's bell rings once (ntfy topic `darrell`, DR-0156), with how long and what the machine is for. It rings once more when the machine returns. A machine not named there, such as a phone or a laptop, is listed in the ledger and never rung about.
3. **The dark clock starts from what was measured.** Tailscale's own last-seen is used when it has one. When it has none, the clock starts at the pass that first saw the machine offline, so a first pass never invents an outage.
4. **An expected machine missing from the list is dark, not absent.** Removed from the tailnet reads the same as down.
5. **The NAS checks its own roads too**: one name lookup, one request to the tower's model server, and a count of its own UDP sockets against a limit of 8,000. A failure rings once and writes `road-down`. The name check would have rung on the five-day fault; the socket count rings days before it. After the restart the count grew from 78 to 680 in 75 minutes, about 480 an hour, so the leak is still live.
6. **Unknown is never healthy (DR-0076).** If the device list cannot be read, the ledger says `no-status`, no machine is judged and nothing is forgotten.
7. **A bell that could not be delivered stays owed.** The machine is not marked as rung, so the next cycle rings again. The ledger names the failure.
8. **The witness outside (DR-0277).** This box cannot ring about its own death. `nas-heartbeat`'s row going stale in the app covers that. `loops-health.yml` reads this rider's `last-run.json` and reds on `road-down`, `no-status` or `error`. A dark machine alone is the bell's work and does not hold that witness red.
9. **Brakes (DR-0248):** one local command with a 20 s limit, two probes of 5 s each, at most four bells a pass, a lockdir so a second pass skips, no retry loop, the installer's own 90 s limit.

## What this does not do

- It does not open a second road into the home NAS. `cf-tunnel` (DR-1653) is that road and is not changed here.
- It does not bring the church NAS back. It only says, once, that the church NAS is dark.
- It does not watch from outside the house. If the home NAS and its bell are both down, this rider is silent; the stale heartbeat is the signal.
- It does not fix the camera bridge's socket leak. The road check will ring the next time the leak takes name lookup down; the cause of the leak is not yet known.

## Proof

- `python3 -m unittest test_house_devices`: 22 tests, all pass, with no tailscaled, network or bell. The same file passes on the NAS's own Python 3.8.
- Proven to catch: seven rules were removed from the rider one at a time (the limit, ring-once, unknown-is-not-healthy, expected-only, the owed bell, the road check, the socket limit). Each removal failed between one and three tests.
- One real pass on the NAS from a scratch folder, with the bell pointed at a closed port so no phone rang: it read 7 machines, named `tlcrackstation` dark for 187 days, found both roads ok, and left that one ring owed.
- NOT YET PROVEN ON THE CLOCK (P66). It counts as working only when a real cycle leaves `/volume1/PoeTech/house-devices/last-run.json` and a real bell reaches a phone. The first real pass will ring once for the church NAS, which is expected.

## Re-review

re-review: 2026-12-29. Read the ledger after two weeks of cycles: were the limits right (60 minutes for the LEFT tower, 180 for the RIGHT, one day for the church NAS), did any bell ring that should not have, and is the camera bridge's leak cause found.
