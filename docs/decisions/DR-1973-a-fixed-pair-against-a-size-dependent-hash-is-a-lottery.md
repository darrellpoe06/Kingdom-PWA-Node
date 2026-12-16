# DR-1973 — A fixed pair against a size-dependent hash is a lottery, and the limit belongs in the test

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a probe made deterministic; the guarantee it checks is unchanged and now also states its own bound)

## Context

DR-1602 proves, with real `git merge` runs against the real `INDEX.md` and usage ledger, that two decision branches which **place** their row and entry merge cleanly where two that **append** collide. `scripts/index-row.mjs` and `ai-usage-ledger.mjs` place each one at a slot hashed from its own id, and DR-1757 already fixed one instance of this exact hazard: *"At ONE table size this was luck: the measure passed at 744 rows and failed at 745."*

The merge case itself still probed the scheme with **two constant ids**, `t-9602` and `t-9603`, against whatever size the live ledger happens to be.

## What was measured

Branch `claude/the-cap-must-not-silence-the-news` went red on `vitest shard 2/4` with nothing wrong in it:

| ledger entries | slot of `t-9602` | slot of `t-9603` | |
| --- | --- | --- | --- |
| 590 (main) | 354 | 220 | spread — green |
| 591 | 347 | 420 | spread — green |
| **592 (this branch, +2 entries)** | **325** | **325** | **same slot — merge conflicts, case red** |

Narrowed by substitution: main's `INDEX.md` with this branch's ledger **fails**; this branch's `INDEX.md` with main's ledger **passes**. The INDEX rows were never involved, and both entries were placed exactly as the scheme intends — by `--add`, not by hand.

## Impact

**What it cost.** A branch that did everything right spent a CI cycle red, and the obvious reading of a red merge case — *the placement scheme is broken, go change the data* — is the wrong one. A tripwire that fires on an unlucky table size teaches the next session to distrust a working scheme, or worse, to "fix" correctly-placed records.

**What this obligates.** A test that probes a size-dependent function with fixed inputs is asserting something stronger than the function promises. Either the probe is derived from the live size, or the property is checked across sizes — the suite already does the latter one case below, which is how the gap was visible at all.

**What it does not change.** The scheme's real guarantee is untouched: at every size from 300 to 3000, at most 8 of 200 consecutive pairs land adjacent. Collisions are expected and bounded, not eliminated.

## The decision

**The pair is chosen, deterministically, to be spread in both files at the live sizes** — scanned from 9602 upward — so the case tests the scheme instead of a coincidence.

**The adjacent case is asserted, not hidden.** A pair the hash *does* land adjacent is shown to conflict, so the bound is stated in the test rather than left for someone to rediscover as a mystery failure. Where no consecutive pair collides at the current size, that case stands down rather than inventing one.

## Proven to catch

The real question for a chooser is whether it can manufacture a pass. It cannot: with `placementIndex` forced to a constant — the scheme broken outright — the clean-merge case fails with `no pair matched in 9602..9900 (table 975 rows)`, naming the cause, and the property case fails beside it. The appended-rows case that proves the original hazard is untouched and still red-by-design. **10 green** on the file, up from 9.
