# DR-1903 — Both towers stay up from CI, not from a paste

**Status:** accepted · **Date:** 2026-12-15 · **Declared by:** Darrell

## Context

Darrell, 2026-12-15: *"use powershell on the right tower to make sure it stays on and keeps up!!!!!!"* and immediately after: *"On both towers!!!!!!"* Then, on being handed explanation instead of delivery: *"why not?"* and *"I'm doing all the critical thinking...?"*

He is right, and the record should say so. `infra/device-availability/RUNBOOK.md` has carried these exact commands since 2026-08-14 as Layers 3 and 4, **and carries its own DR-0108 challenge saying they should not be a paste**: both towers are tailnet peers with known SSH users, Windows OpenSSH runs PowerShell, and *"Layers 1–4 are CHANNEL-DRIVABLE and must be built as a workflow, not handed over. Carrying them as manual steps is a review miss, not a delivery."* The runbook named its own defect four months ago and nobody built the lane. Being asked a second time for something the repo already told us to build is the finding.

## What was measured

| | |
| --- | --- |
| LEFT tower | `tlcmediadpt`, 100.69.19.13, ssh `creed`, RTX 4070, declared `required: true` / `expected_always_on: true` |
| RIGHT tower | `livestream-main-pc`, 100.72.5.90, ssh `itdepartment`, RTX 4070, declared `required: false` / `expected_always_on: false` — **on purpose** |
| the road to both | the tailnet, and on 2026-12-15 its join failed on **three** separate runs (the deploy, the lesson-inbox bell, `inbox-lessons-waiting`) with `TS_AUTHKEY invalid or consumed` |
| what that key is | the **runner's** ticket. `join-tailnet`'s own header: auth keys expire by design, 90 days at most; **64 workflows** pass `secrets.TS_AUTHKEY`, so one expiry shuts 64 roads at once; it lives in Tailscale's control plane and GitHub's secret store, and **nothing on the NAS or either tower holds it**, so no SSH and no ConnectBot reaches it |
| what has been dark because of it | the NAS services-sync clock (6d 16h), the lesson queue's named rows (164 waiting, every row reading `by unknown` over the public fallback), and the road to both towers |

## Impact

The towers were not the blocker and never were. One expired credential shut every automated road at once, and the work that could not cross it was being handed back to Darrell as his afternoon — which is the inversion this repo exists to prevent. Meanwhile the one thing that genuinely needs his hand, minting a key, was never stated plainly as the single blocking item.

## Decision

1. **`.github/workflows/towers-stay-up.yml` applies the runbook's Layers 3 and 4 to BOTH towers over SSH**, on a dispatch and every 6 hours — because "keeps up" is a standing re-assertion, not a one-time set: a Windows Update, a driver install or a new power plan silently undoes a power setting, and a setting nobody re-checks is a setting that drifted.
2. **The line we do not cross holds, in code.** "Stays on" means the box never puts *itself* to sleep and comes back by itself after a reboot. It never means an obstacle to a person taking the machine. The lane never blocks a shutdown, never pins the GPU, never holds a session, and a RIGHT tower that is simply **off is reported, never failed** — DR-0012 §3 gives live and creative work absolute priority, and an operator powering down the wall box is correct behaviour.
3. **Every setting is read back after it is written** (DR-0076: measure, do not claim), and the tailnet join is checked by its *state*, not its conclusion, because that step is tolerated and a tolerated failure reads as success (DR-1891).
4. **The expired key is named as the one human item, and the only one.** Not a tower fault, not a NAS fault, not something another road can reach. DR-1360 already refused the OAuth client as the fix in Darrell's own words, so this lane does not propose it and leaves the `oauth-*` inputs dormant exactly as `join-tailnet` does.
5. **A runbook that names its own channel and then hands over a paste is an open finding**, not documentation. The paste stays only as the fallback for a tower that is off the tailnet.

## Verification

- `app/src/__tests__/towers-stay-up.test.js` — offline, reads the workflow: both towers are in the matrix with their real hosts and users; the RIGHT tower is declared not-always-on and its dark path is a report, not a failure; the join is judged on state rather than conclusion; every write has a read-back; and **nothing in the lane shuts down, restarts, pins the GPU or holds a session**.
- **Proven to catch:** dropping the RIGHT tower from the matrix, letting a dark RIGHT tower fail the run, judging the join by its conclusion, or adding a `Stop-Computer`/`Restart-Computer` each reddens its own case.
- Workflow line ceiling raised 23997 → 24176 for this one file, with this record as the reason.

**Pairs with:** DR-0012 (role separation; live work has absolute priority) · DR-0108 (challenge the stated "can't"; name the channel) · DR-0678 (each device its job) · DR-1360 (the key is the phone's door) · DR-1891 (a tolerated failure reads as success) · DR-1902 (move the outcome off the model).
