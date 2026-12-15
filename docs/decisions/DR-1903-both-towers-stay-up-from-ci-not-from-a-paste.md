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
| the road, first read wrong | three runs that day failed their tailnet join with `TS_AUTHKEY invalid or consumed`, and this record first concluded from them that **every** road was shut and only Darrell could reopen it, by minting a key |
| the road, measured | **run 49636137474**: a job on a runner **inside the house**, with no join step and no key, reached the NAS and **both** towers on their tailnet addresses in 31 seconds. `open nas-tailnet 100.70.190.47:22` · `open tower-worker-tailnet 100.69.19.13:22` · `open tower-presenter-tailnet 100.72.5.90:22`. The key is the CLOUD runner's ticket; a house job is already on the tailnet (DR-1904) |
| the RIGHT tower, measured | **not off.** `100.72.5.90:22` **open** — it answers SSH. But `100.72.5.90:11434` **shut**: Ollama is not listening. The box is up; its WRITER is not. That, not a dark machine, is why no house writer answered and 164 rows waited |
| both LAN addresses, measured | `192.168.1.75:22` and `192.168.1.73:22` both **shut** from the runner, which is why this lane uses tailnet addresses |

## Impact

The towers were not the blocker and never were. One expired credential shut every automated road at once, and the work that could not cross it was being handed back to Darrell as his afternoon — which is the inversion this repo exists to prevent. Meanwhile the one thing that genuinely needs his hand, minting a key, was never stated plainly as the single blocking item.

## Decision

1. **`.github/workflows/towers-stay-up.yml` applies the runbook's Layers 3 and 4 to BOTH towers over SSH**, on a dispatch and every 6 hours — because "keeps up" is a standing re-assertion, not a one-time set: a Windows Update, a driver install or a new power plan silently undoes a power setting, and a setting nobody re-checks is a setting that drifted.
2. **The line we do not cross holds, in code.** "Stays on" means the box never puts *itself* to sleep and comes back by itself after a reboot. It never means an obstacle to a person taking the machine. The lane never blocks a shutdown, never pins the GPU, never holds a session, and a RIGHT tower that is simply **off is reported, never failed** — DR-0012 §3 gives live and creative work absolute priority, and an operator powering down the wall box is correct behaviour.
3. **Every setting is read back after it is written** (DR-0076: measure, do not claim), and the tailnet join is checked by its *state*, not its conclusion, because that step is tolerated and a tolerated failure reads as success (DR-1891).
4. **The lane is BORN on the house runner** (`runs-on: house`), with no join and no key, rather than joining the 38 workflows still red on the dead join. A road that is already open is the road to use.
5. **The premise failure is recorded, not quietly fixed.** This record first said the expired key was the single blocker and handed Darrell the one item only he could do. It was wrong: a runner inside the house had already taken a job that morning without any key. DR-0108 says a stated "can't" is an unverified premise to challenge; three failing logs were read as a closed road instead of as one credential's scope. The correction came from another session challenging it, and the cost was a person being told to go mint a key he did not need.
6. **The lane measures 11434**, because a tower that is up while its writer is silent is not keeping up — and that was the actual gap behind 164 waiting rows. It can also **start** that writer, on dispatch only, never on the schedule.
7. **A third premise, corrected: DR-0012 does not forbid a writer on the RIGHT tower.** This record first withheld that step and handed the question back to Darrell as a role-separation decision, citing DR-0012 — which had not been read. Read: the 4070 *"lives in Darrell's creative workstation"*, is *"shared with creative production"*, and the conflict is solved by **preemption**, not by keeping Ollama off the box — *"the reasoner yields GPU the moment creative apps are active ... frees VRAM (`OLLAMA_KEEP_ALIVE=0`) within ~1 s"*. A writer that yields is the design; one that cannot be preempted is the violation. So the step exists, it sets `OLLAMA_KEEP_ALIVE=0`, and a test fails the build if that is ever dropped. Citing a document from a summary of it manufactured a question Darrell did not need to answer — the third time in this session (DR-0250).
5. **A runbook that names its own channel and then hands over a paste is an open finding**, not documentation. The paste stays only as the fallback for a tower that is off the tailnet.

## Verification

- `app/src/__tests__/towers-stay-up.test.js` — offline, reads the workflow: both towers are in the matrix with their real hosts and users; the RIGHT tower is declared not-always-on and its dark path is a report, not a failure; the join is judged on state rather than conclusion; every write has a read-back; and **nothing in the lane shuts down, restarts, pins the GPU or holds a session**.
- **Proven to catch:** dropping the RIGHT tower from the matrix, letting a dark RIGHT tower fail the run, or adding a `Stop-Computer`/`Restart-Computer` each reddens its own case.
- A second measured correction, from Darrell's own run: an SSH session into Windows is **never elevated**, so the first design — applying these settings remotely — could never have worked (`"This command requires administrator privileges"`, `"Requested registry access is not allowed"`, `"Access is denied"`). `infra/device-availability/stay-up.ps1` applies them from one elevated run at the machine and registers itself as a **SYSTEM scheduled task** that re-applies at every boot and every 6 hours, so each tower holds itself up with no SSH, no tailnet, no runner and no tokens — DR-1902's aim reached for this outcome. The lane now **reports** rather than pretends to apply. Verified on `DP-GALARXYBOOKP`: `Tailscale Running Automatic`, `PoeTech-StayUp Ready`.
- Workflow line ceiling raised 24031 → 24252 for this one file, appended after DR-1904’s own raise, with this record as the reason.

**Depends on:** DR-1904 (a runner inside the house is on the tailnet with no key) — this lane's road.

**Pairs with:** DR-0012 (role separation; live work has absolute priority) · DR-0108 (challenge the stated "can't"; name the channel) · DR-0678 (each device its job) · DR-1360 (the key is the phone's door) · DR-1891 (a tolerated failure reads as success) · DR-1902 (move the outcome off the model).
