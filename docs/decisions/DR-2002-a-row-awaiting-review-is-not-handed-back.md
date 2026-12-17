# DR-2002 — A row awaiting review is not handed back, and a stale reason is not a current cause

**Status:** accepted · **Date:** 2026-12-17 · **Tier:** A (a filter narrowed to the state it describes; nothing stops being recorded)

## Context

DR-1935, DR-1972 and DR-1992 got the bell to say WHY a row was handed back, and DR-1992's first full rollup read `66 released · 29 transient · 9 gates · 5 infrastructure · 2 crash · 2 other · 1 no-writer`. Reading the live comment rather than the code, several rows marked **awaiting Darrell's review** were printing `handed back for: the build holding it disappeared and it was released`. A row waiting on a person is not handed back, and that reason came from an earlier attempt.

## What was measured

Counted off the bell's own output, comment of `2026-12-17T01:10Z`, 211 rows listed:

| state | carries a cause | rows | |
| --- | --- | --- | --- |
| handed back | yes | **99** | correct |
| **awaiting Darrell's review** | **yes** | **13** | wrong — waiting on a person |
| gates checked | yes | 1 | wrong — in flight |
| building | yes | 1 | wrong — in flight |
| shipped | no | 59 | correct |

**Fifteen of 114 cause-carrying rows said "handed back for:" while not being handed back**, and every one was counted into the rollup. The filter was only `milestone !== 'shipped'`, which excluded the one state anybody had thought about.

## Impact

**What it got wrong.** The headline survived — `released` is dominant either way, at 51 even if all fifteen were released — but the count was overstated by up to 15, and the words were simply false on a row waiting for a person. A reader deciding where the queue is stuck would have attributed to dead builds some rows that are sitting on review.

**What this obligates.** A derived field inherits the state of the row it is read from. "Not shipped" is not the same as "handed back"; every intermediate state had to be named before the filter could be right, and listing the one state you remember is how fifteen rows get mislabelled.

**What it does not change.** Nothing stops being recorded. The reason stays on the row and is still read; it is only reported where it is the row's current situation. An awaiting-review row still shows its `gates:` verdicts, which is the history a reader actually wants there.

## The decision

A cause is printed and counted only when the row's milestone is a **waiting** state — the one the bell itself labels *handed back … waiting for the intake*. `awaiting-review`, `building`, `gated`, `captured` and `shipped` all carry their reason and none of them reports it as current. The test names each state explicitly rather than excluding one and hoping.

## Proven to catch

Restoring the old `milestone !== 'shipped'` filter fails three cases: *a row awaiting review does NOT, and is not counted*, *nor does a row still in flight*, and *the rollup counts the waiting row and ignores the reviewed one*. **86 green**, up from 81, and no existing test needed changing — which is itself the finding: nothing covered this, so the suite was green through all fifteen.
