# DR-1931 — A refused key is not a dark machine, and a probe that needs no key must never wait behind one

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a witness corrected to report what it measured; no setting applied, no road widened)

## Context

DR-1903 shipped `towers-stay-up.yml` so that "use powershell on the right tower to make sure it stays on and keeps up!!!!!!" would be answered from CI rather than from a paste. It merged, went `active`, and then **never ran** — GitHub recorded zero runs for it, which DR-1186 says to read as *the witness did not run*, never as *nothing is wrong*.

Dispatched read-only on 2026-12-16 as run **49726236317**, its first ever run, it called **both towers dark**.

## What was measured

| | |
| --- | --- |
| the probe | `ssh -o ConnectTimeout=20 … 'exit' 2>/dev/null` |
| how long it took to fail | **0.4 s** (`05:25:02.70` → `05:25:03.13`) — it never waited for a network |
| what it concluded | `tlcmediadpt (LEFT) is dark and is declared expected_always_on` |
| what the LEFT tower was doing | publishing `ll409-the-faith-and-community-of-black-men-part-1` at `published@2026-12-16T04:41:30Z`, 44 minutes earlier, and four more lessons that night |
| what the RIGHT tower's summary said | `Not reached — the tailnet is shut` — written by a job that is **itself** on the tailnet, inside the house |
| what `11434` read | **nothing.** The probe was gated behind the sign-in, so the port this lane exists to watch went unmeasured on both towers |

A box that publishes five lessons overnight is not dark. The lane was reporting a refused key, in the words of a dead machine, having discarded the evidence that said which.

## The decision

**1. What answers needs no key, so it is measured first and unconditionally.** Ports 22 and 11434 are probed in their own step, ahead of any key being offered and whatever the key then does. A TCP probe asks whether the box is there; it does not ask to be let in.

**2. The reason a sign-in failed is kept and classified.** `2>/dev/null` becomes `2>/tmp/ssh.err`, and the stderr is read into one of: refused our key · nothing listening on 22 · no route · no answer in 20 s · host key failed. The summary then states the measured cause, not a guessed one.

**3. `Dark` is reserved for a box whose ports are both shut.** With either port answering, the verdict is **"Up, but we could not sign in"** — a problem on our side. DR-0975: a false witness is worse than no witness.

**4. The summary stops claiming work the lane cannot do.** `Reached and set.` became `Settings were READ, not applied` — this lane has no rights to apply anything (an SSH session into Windows is never elevated, measured 2026-12-15), and the applying belongs to the box's own `PoeTech-StayUp` SYSTEM task.

**5. The unmeasured cause is deleted.** `the tailnet is shut` is gone; nothing in the summary names a cause the lane did not probe (DR-0076 §4).

## Impact

**What it cost while it was wrong.** The lane ran once and reported both towers dark. Acted on at face value it sends someone to the garage for two machines that are up — one of which wrote five lessons that night — while the fault it could not name (our key) stays untouched. And the `11434` reading, the one fact that decides whether a tower can take a lesson build at all, was never taken. A false reading is not a smaller version of no reading; it points the work the wrong way.

**What this obligates.** Any lane that reports on a box must separate *is it there* from *will it let us in*, because the first needs no credential and the second is about us. A step that gates later measurements on a sign-in has to justify why each one truly needs the key — the `11434` probe never did.

**What it does not fix.** Nothing here makes a tower stay on. The applying is still the box's own `PoeTech-StayUp` task; this lane only notices drift, which needs no rights.

## Proven to catch

Each defect was re-broken on the fixed lane and caught by exactly one test in `app/src/__tests__/towers-stay-up.test.js` (53 green):

| re-break | test that failed |
| --- | --- |
| `2>/tmp/ssh.err` → `2>/dev/null` | does not throw ssh stderr away |
| gate the port probe on `steps.reach.outputs.up` | the port probe is not gated on the sign-in succeeding |
| `Settings were READ, not applied` → `Reached and set.` | does not claim it applied settings it only read |
| re-add `the tailnet is shut` | does not blame the tailnet for a failure it never measured |

One existing test failed on the step rename and was re-anchored to `id: reach` rather than the step's title, because a renamed step had silently un-tested its own guarantee.

## What is still not known

Whether `NAS_SSH_KEY` is authorized for `creed@` and `itdepartment@` at all is **not yet measured** — the next run reports it instead of guessing. `re-review: 2026-12-23`: if the verdict is still "refused our key" on both towers, the key, not the lane, is the work.
