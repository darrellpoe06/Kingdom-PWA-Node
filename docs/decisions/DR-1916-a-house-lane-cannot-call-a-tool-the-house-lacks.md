# DR-1916 — A house lane cannot call a tool the house lacks, and a tolerated call hides it

**Status:** accepted · **Date:** 2026-12-15 · **Tier:** A (a lane repaired and a ratchet added; nothing loosened)

## Context

DR-1904 opened the house road: a runner inside the house is already on the tailnet and needs no key. #3145 moved the lesson intake read onto it, and the queue named its rows for the first time in six weeks — 2 rows, not the 164 the public census had been reporting.

The move was reported as a success. **It was a partial one, and the part that failed was invisible.**

## What was measured

Run **49647194311**, the first run of `inbox-lessons-waiting.yml` on `house-runner-3`:

```
/volume1/PoeTech/house-runner/3/_work/_temp/....sh: line 42: gh: command not found
```

The step still reported **success**. Its three `gh issue` calls are tolerated — `|| num=""`, `|| echo "::warning::…"` — so the lane kept naming its rows while **the rolling run log silently stopped**.

| | |
| --- | --- |
| house runners with `gh` installed | **none** — measured, not assumed |
| the step's reported conclusion | **success**, with the tool missing |
| what was lost | the rolling run log, whose whole purpose is that **silence on it means the witness did not run**, never "nothing waits" (DR-0125, DR-1186) |
| workflows queued to move onto the house road (DR-1904) | **38** |
| of those, workflows that call `gh` | **30** |

Each of those 30 would move green and lose a witness exactly this way.

## Impact

This is DR-1891's shape — a tolerated failure reading as success — **inside work shipped two hours after DR-1891 landed**, and DR-1912's shape too: a green step describing work it did not do. The danger is precise: the lane got *louder* about the thing being watched (named rows) while going *silent* on the thing that proves it was watching. A reader checking the run log would see nothing and, by the log's own stated contract, conclude the witness had died — or worse, stop reading it.

## Decision

1. **The lane reaches the run log over the REST API, not the CLI.** `curl` with `GITHUB_TOKEN` works identically on a hosted runner and a house runner. Nothing is installed on the NAS to make a workflow work; the lane stops needing the thing that is missing. The two warnings stay: a failed write still says so.
2. **`scripts/house-lane-tools-guard.mjs` is the ratchet.** Any job with `runs-on: house` that calls a tool the house lacks fails the build, with the fix named in the message. A tool joins the list **only with the run id that measured it missing** — `gh`, proven on 49647194311, is the only entry.
3. **The guard asks per JOB, never per file.** Its first version judged whole files and reported `house-runner-arm.yml`, whose `gh` calls are in its two `ubuntu-latest` jobs while its house jobs call nothing. That is DR-1912 inside the guard written to catch DR-1912, caught on its first run and fixed before it shipped.
4. **A comment naming a tool is not a call**, and a guard that passes with nothing to check is not a guard — both are pinned.
5. **The guard answers by identity, not filename** (DR-1912 clause 3), so a renamed copy still speaks instead of exiting 0 in silence. Verified by running a copy under another name.

## Verification

- `app/src/__tests__/a-house-lane-cannot-call-a-tool-the-house-lacks.test.js` — **11 cases**, offline.
- **Proven to catch on the real lane, not a fixture:** putting `gh` back into `inbox-lessons-waiting.yml`'s house job turns **2 of 11 red**; restored, 11/11. Also proven on a synthetic mixed workflow: `gh` in the hosted job is clean, the same call in the house job is a finding, and a commented mention is not.
- A green is pinned as non-vacuous: `inHouse > 0`, so the guard cannot pass by finding nothing.

**Open, honestly:** the other **29** `gh`-calling workflows are not converted. They are not findings yet, because they do not run in the house — the guard fails the moment one moves without being converted first, which is the point. `lesson-inbox-bell.yml` is the next one that should move (it publishes a count from the road that cannot name rows) and it needs its two `gh` calls converted in the same change. `re-review: 2026-12-22`, with DR-1904's own 7-day cadence.

**Pairs with:** DR-1904 (the house road) · DR-1891 (a tolerated failure reads as success) · DR-1912 (the describer is not the judge) · DR-0125 / DR-1186 (silence means the witness did not run) · DR-1902 (move the outcome off the model).
