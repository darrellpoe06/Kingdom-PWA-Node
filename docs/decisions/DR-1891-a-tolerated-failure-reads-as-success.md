# DR-1891: A tolerated failure reads as success — the status read now carries the faults its conclusions hide

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one walk and a never-silent verdict added to a read-only status tool, 17 offline cases; no schema, no surface, no workflow)
**Type:** orchestration (the Ways — the team's own instrument for reading a run)
**Area:** `scripts/gh-read.mjs`, `app/src/__tests__/a-status-read-is-filtered-at-the-source.test.js`
**Pairs with:** DR-1350 (the tool this amends; answers its `re-review: 2026-12-05`), DR-0975 (a saturated witness is more dangerous than an absent one), DR-1881 (an unknown that is not an answer), DR-1249 (a read that fails must not read as a clean result), DR-0125 (unknown freshness never reads as fresh), DR-1890 / DR-1828 (the tailnet road this was measured on), DR-0108, DR-0076
**Session note:** `docs/99-session-notes/2026-12-15-the-step-said-success-and-the-log-said-failed.md`

## Context

`gh-read.mjs steps <runId>` prints every job and step of a run with its conclusion. This session read it to answer a question that mattered: is the inbound tailnet road alive today? The deploy joins the tailnet, the deploy had just succeeded, and the step read `success`. The conclusion drawn — "the tailnet works today, so `nas-clock`'s failure is its own" — was false, and would have contradicted DR-1890 an hour after writing it.

## What was measured

| what | measured |
| --- | --- |
| the run | `deploy-cloudflare-pages.yml` run **49553161214**, head `6d2f88a8e`, 2026-12-15 13:38Z, conclusion **success** |
| what the step read | `{"conclusion":"success","name":"Join the tailnet (repoint armed only)","number":5, ...}` — the whole object the jobs API returns |
| what the log said | `##[error]Tailnet join FAILED using the authkey credential` |
| why they differ | the step carries `continue-on-error: true` (correctly — DR-1269 gives it a second road) |
| what distinguishes it | **nothing.** Not a field on the step, the job or the run; GitHub does not expose `continue-on-error` in the jobs API at all |
| where the truth is | the run's annotations: `failure  Process completed with exit code 1.` and `failure  Tailnet join FAILED...`, reachable only via run → check suite → check runs → annotations |
| which road the deploy really took | `anon key: the NAS did not answer over the tailnet (0 bytes)` → `anon key road: served-site` — the second road, every time, invisibly |
| blast radius | every workflow step in this repository that carries `continue-on-error`, read through the team's own status tool |
| the fleet itself, checked | **not affected, measured:** 0 workflows read `steps.*.conclusion`; all 22 such reads use `.outcome`, which is the pre-forgiveness field. The defect was only in the agent-facing read, which is the one with no `.outcome` to ask for |

## Decision

1. **`steps` may not be read alone.** The command now walks run → check suite → check runs → annotations and prints every failure-level one beneath the steps. The read that lied cannot be taken on its own any more; nobody has to remember a second command at the moment they are least likely to.
2. **`faults <runId>` is the walk by itself**, for when only the hidden failures are wanted. Three hops, each a single server-filtered call held in `READS` so the same test pins its filter as pins the others' — the cost discipline DR-1350 exists for is not relaxed to buy this.
3. **The walk is NEVER silent.** It prints a line in all three states: the faults, or `FAULTS none -- no failure annotation on any of this run's N check run(s)`, or `FAULT-READ UNPROVABLE: <why>` with **exit 2**. Silence reads as clean, which is the defect restated — the shape DR-1881 settled for the sweep and DR-0125 settled for freshness.
4. **`clean` means the walk finished.** Every way it can be cut short — the run unreadable, no check suite named, the check runs unlistable, an empty check-run list, annotations unreadable — answers `unprovable`, not `clean`. A green that was never earned is the direction DR-0975 names as worse than no witness at all.
5. **It stays a read.** No write route, no `-X`, every path scoped to this repository; the existing cases that pin all three still pass unchanged.

## Impact

A false GREEN in the instrument the team reads runs with is worse than a red one: it ends an investigation. This one ended an investigation into a NAS road that has been dark for six days, and the correction came from reading a log by hand — which is exactly the step a tool exists to remove. DR-1890's conclusion survives unchanged, now confirmed by a second, independent reading: the inbound tailnet road is dead, the deploy has been riding its DR-1269 second road silently since, and the hand on the box remains the only road to the clock.

## Verification

17 cases added (21 → 38, all green), every one offline against a fake `gh`: the real shape of run 49553161214 yields both failure annotations and names the check they came from; a walk that reaches every check run and finds none reads `clean` and says how many it walked; **five cut-short walks each read `unprovable` and explicitly not `clean`**; an absent run id refuses; `faultLines` returns a line in all three states; `steps` prints the hidden `Tailnet join FAILED` alongside the `success` conclusion; `faults` exits 2 when unprovable; and the header keeps the run id and the verbatim `"conclusion":"success"` that proved it.

**Proven to catch, twice, by breaking it.** Dropping `steps` from the walk reddens the one case written for it. Letting a cut-short walk answer `clean` instead of `unprovable` reddens six — the five cut-short cases and the exit-2 case. **Proven on the real artifact:** `node scripts/gh-read.mjs faults 49553161214` prints both failures a `steps` read called `success`, and `faults 49546662278` — a run with nothing hidden — prints `FAULTS none`.
