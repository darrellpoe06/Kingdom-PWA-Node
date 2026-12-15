# DR-1892: The NAS puts its own clock and tailnet interface back when a DSM update drops them

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one deterministic check on the NAS; no model, no network call of its own; budget, lock and a six-hour brake on the one step that restarts a package)
**Type:** orchestration
**Area:**
- `infra/nas-loops/clock-guard.sh`, `poetech-clock-guard.service`, `poetech-clock-guard.timer`, `test_clock_guard.py`
- `infra/nas-loops/house-devices-install.sh` (keeps the two units installed and the timer running)
- `.github/workflows/ci.yml` (its tests)

**Grounds:** DR-1360 (the house is its own witness), DR-0248 (budget and lock), DR-0076 (proven to catch), DR-0107 (merge = deploy must stay true), DR-1882 (the watch this rides beside).
**Declared by:** Darrell, 2026-12-15: *"make sure it doesn't cost and doesn't break again"*

## Context

`install-clock.sh` writes the fleet's 15-minute clock into `/etc/crontab`, the only schedule file DSM honors. DSM also rewrites that file whenever it changes its own scheduled tasks. When it does, the clock is gone and nothing on the box puts it back. services-sync cannot: it is the thing with no clock.

## What was measured (2026-12-15, on the home NAS)

- `/etc/crontab` held no `run.mjs` line. The last services-sync cycle was 2026-12-08 19:34 CST. The NAS's copy of the repository sat at `c1e9aa690` for a week while main moved on, so merge = deploy was false for the NAS and CI stayed green.
- `tailscaled` had restarted at 02:16 and DSM's task files and `/etc/crontab` were rewritten at 02:17 to 02:21: a Tailscale package update. After it there was no `tailscale0` interface, so the NAS could not dial a tower. The lesson builder listed the LEFT tower as unreachable and wrote with the vendor model alone until it hit that model's limit.
- After `install-clock.sh` ran, the next cycle pulled the repository. After `tailscale configure-host` and one package restart, `http://100.69.19.13:11434/api/version` answered the NAS in 0.07 s (it had timed out at 8 s), and the builder's status listed `tower-left` as reachable.

## Impact

With the clock gone, nothing merged reached the NAS for a week and no rider ran, the watch included. With the interface gone, lessons could not be written by the house and spent the vendor plan instead.

## Decision

1. **A systemd timer checks every 10 minutes.** DSM does not rewrite `/etc/systemd/system`, so the check survives what removes the clock. `poetech-clock-guard.timer` fires `clock-guard.sh` 4 minutes after boot and every 10 minutes.
2. **A missing clock is put back by the installer that already exists.** The guard runs `install-clock.sh` only when `/etc/crontab` has no services-sync line. A clock that is there is left alone.
3. **A missing tailnet interface is repaired at most once per 6 hours.** The repair is `tailscale configure-host` and one restart of the Tailscale package. It restarts a package, so it is stamped before it acts; a repair that does not work cannot become a restart loop.
4. **Every repair is written down.** One line per repair in `/volume1/PoeTech/nas-loops/clock-guard.log`, including a repair that failed.
5. **The watch's installer keeps the guard installed.** Each cycle `house-devices-install.sh` copies the two units when they differ, starts the timer when it is not running, and fails the cycle's step when it still is not.

## Verification

- `test_clock_guard.py`, 6 tests, in CI: a wiped clock is put back; a present clock is untouched; a failed installer is said plainly; a missing interface is repaired once and a second fire inside the window restarts nothing; an old stamp lets the repair run again; a repair that works says restored.
- On the box: the clock block was removed by hand and the guard fired. The clock returned and `/etc/crontab` was identical to the copy taken before. The guard's log reads `clock was missing; restored` and `tailscale0 was missing; restored`.

## Limits, stated

- The guard and the clock need each other once: on a rebuilt NAS someone runs `install-clock.sh` one time, and the first cycle installs the guard.
- A guard that is itself removed is caught only by the next cycle's installer step, which needs the clock. Both gone at once is silent on the box; `loops-health.yml` sees the stale ledgers from outside.
- It does not stop DSM from rewriting the file. It shortens a week of silence to at most 10 minutes.

**re-review:** 2027-03-15, or the first DSM major update, whichever is first: read `clock-guard.log` for how often each repair fired.
