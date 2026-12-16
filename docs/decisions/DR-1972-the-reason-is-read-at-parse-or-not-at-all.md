# DR-1972 — The reason is read at parse or not at all, and a test that skips the real path proves the fixture

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a reader connected to the data it was written for; the `tags` guarantee kept exactly as it was)

## Context

DR-1935 found that the lesson bell dropped the one tag saying WHY a row was handed back, and shipped `rawReason()` to read it "past `safeTags`". It merged at 07:43 and **changed nothing.** `safeTags` is applied inside `parseWaiting`, one layer *earlier* than the reader it added, so by the time `progressOf` called `rawReason(row.tags)` the array had already lost the tag.

## What was measured

On `main`, after DR-1935 merged, from the bell's own run log:

| | |
| --- | --- |
| the tag on the row, as the lane reads it | `build-reason:transient: … Failed to refresh OAuth token: another Claude Code process…` — **present, twice** |
| the comment the lane posted at 15:36 | **no cause at all**, on any row |
| driven end to end, a real psql line in | `tags` out: `["lesson","build:claimed@…","build:failed@…"]`; `cause`: **nothing** |

**And DR-1935's unit tests passed throughout.** They hand `progressOf` a row built by hand with raw tags and never go through `parseWaiting`. They proved the fixture, not the system — DR-0076 §3 exactly — inside the very change written to stop a witness dropping what it already knew.

## Impact

**What it cost.** Eight hours of believing a question was answered that was not. DR-1935's record says the bell "answers it from the next hand-back on"; it would never have answered it. Worse than the original gap, because the original was visible as an absence and this one was invisible behind a green suite.

**What this obligates.** A reader added to recover data someone else filters must be tested through the path that filters it. A unit test that constructs its own input cannot see a layer it does not call — so every such fix needs at least one test that starts where the real data starts.

**What it does not fix.** The stale alarm still re-keys rows (DR-0771, `re-review: 2026-12-23`), and the reason is still extracted through the DR-1935 allowlist — this only makes that allowlist reachable.

## The decision

**`parseWaiting` keeps the reason from the RAW array**, at the one place it still exists, as a `reason` field; `safeTags` keeps filtering `tags` exactly as before, so nothing with a space reaches the array the rest of the bell reads. `progressOf` prefers `row.reason` and keeps `rawReason(row.tags)` as the fallback for a hand-built row.

**The key-set test narrows rather than widens.** `reason` is now the one field carrying prose, and the suite's own body test asserts both halves: the reason IS kept, and `formatComment` never prints it. Anything new joining that key list is a body risk and the comment says so.

## Proven to catch

Removing the one added line — restoring DR-1935's dead state — fails three tests: *a row parsed from psql still knows why it was handed back*, *the comment built from that row names the gates*, and the pre-existing *no body ever reaches the comment*. Restored, **74 green.**

The real output, driven from a psql line: `**Handed back for:** 1 gates — gates named: fullLevels 1, talkTogether 1`, with the row reading `handed back for: gates failed: fullLevels, talkTogether` — and the quoted prose still absent.
