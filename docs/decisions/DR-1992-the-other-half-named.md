# DR-1992 — The other half, named, and a writer with no free seat is not a failing lesson

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a classifier widened against measured data; the unknown bucket kept, only shrunk)

## Context

DR-1935 and DR-1972 got the bell to carry WHY a row was handed back. The first rollup to reach production, at 20:07, read:

```
**Handed back for:** 69 other · 40 transient · 9 gates · 6 infrastructure · 2 crash
 — gates named: fullLevels 4, talkTogether 4, voice 3, depth 2, quotation 2, verse 2, process 1
```

The largest bucket by far was *"a reason the bell does not classify"*. A witness that answers **I don't know** for more than half of what it reports is better than one that says nothing, and well short of an answer.

It did, finally, answer the question DR-1906 left open: **`talkTogether 4`** — four of the hand-backs, against 46 that are transient or infrastructure and nothing to do with any lesson's content.

## What was measured

Counted by leading shape off the bell's own run log, which is authoritative for what the lane actually sees (the cloud mirror shows only a fraction and could not characterise these at all):

| occurrences | shape | was |
| --- | --- | --- |
| 176 | `the build that held it was gone; released for a new build` | other |
| 149 | `held-and-never-finished: the claim was released N times` | other |
| 125 | `RuntimeError: git -C /volume1/PoeTech/lesson-builder/repo exit 1: …` | other |
| **118** | **`no writer reachable: tower-left (tower-left is writing …)`** | **other** |
| 3 | `preview refused by the curriculum gate: structure ::` | gates |
| 2 | `the house draft waits for a mender; no version passed every gate` | **gates — wrongly** |

**Two of those strings are not in this repository.** They are produced NAS-side by code that is not checked in, so they are matched as *observed in the data* and the comment says so, rather than implying a source file somebody here can open.

## Impact

**What `no writer reachable` changes.** It is not a fault in the lesson or in the builder: each tower holds one seat (DR-1920), so a row can wait purely because both writers are busy. On 118 occurrences that is a **capacity** reading, and while it sat in "other" the only available conclusion was that something was wrong with the work. Capacity is answered by seats or by scheduling, never by rewriting a lesson.

**What the mender case changes.** Its text contains `no version passed every gate`, so it was being reported as a gate failure — the lesson's fault — when it is a queue state. Clause order now decides it, and a test pins that order.

**What this obligates.** A rollup is only as honest as its residue. Any bucket that grows past the named ones is the next measurement, not a label to live with.

**What it does not do.** It does not shrink the real causes, and it does not remove the unknown bucket — a classifier that names everything is lying about what it has not seen.

## The decision

Five classes added from the measured strings — `no-writer`, `stuck-claim`, `released`, `mending`, and `build-error` (named by exception **class** only, because everything after the colon can quote anything). The `other` bucket stays, and a genuinely unknown reason still lands in it.

## Proven to catch

Removing the four new clauses fails five cases, including *none of the five still falls through to "other"* and *a draft waiting on a mender is not reported as a gate failure*. The builder-exception case asserts the path and branch names after the colon are absent from what is printed. **81 green**, up from 74.
