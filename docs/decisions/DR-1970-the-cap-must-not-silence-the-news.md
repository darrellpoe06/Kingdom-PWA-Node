# DR-1970 — The cap must not silence the news, and a floor cannot save a budget already spent

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a brake taught the distinction its sibling already makes; no ceiling removed)

## Context

DR-1940 gave the lesson bell a rate floor because it had spent 20 of its 24 daily rings with five inside 39 minutes. That record also wrote down, in advance, what would happen if the budget ran out anyway:

> *"it would have spent the day's budget before mid-morning and then gone silent… Saturated, then absent: both halves of DR-0975 in one lane."*

It landed at 07:14 the same morning. The budget was already gone by 06:32.

## What was measured

| | |
| --- | --- |
| last ring before the silence | **06:32:36Z** |
| next ring | **15:16:48Z** — a gap of **8 h 44 min** |
| the lane's own verdict, from the run log | `{"post":false,"reason":"the per-day cap of 24 rings is reached","waiting":136}` |
| times the lane RAN in that window | **15**, every one `completed/success`, every one withheld |
| what happened meanwhile | **30 lessons shipped**; waiting fell **164 → 134**; shipped-in-a-day rose **10 → 40** |

So this was not DR-1186's unrun witness. The witness ran fifteen times, succeeded fifteen times, and said nothing — because churn had eaten the whole day's budget before the work that mattered began. **A floor bounds how fast a budget is spent; it does nothing once the budget is gone.**

## Impact

**What it cost.** Thirty lessons shipped and the queue fell by thirty rows with no report at all, for nearly nine hours. Anyone reading the bell at 10:00 saw the 06:32 picture and had no way to know it was four hours stale — the worst version of DR-0975, reached *through* its saturated form: first too loud to read, then silent while being wrong.

**What this obligates.** A budget shared between a noisy signal and a quiet one is not shared; the noisy one takes it. Any cap over mixed traffic must reserve the quiet signal's share, or the loud one decides what gets reported.

**What it does not fix.** The stale alarm still re-keys a row on every firing, which is what makes churn loud in the first place — DR-0771's deliberate choice, and still not mine to overturn (`re-review: 2026-12-23`, DR-0771 read first). This bounds the damage rather than removing the source.

## The decision

**Churn gets two thirds of the budget; the remaining third is reserved for rows that reach a stage, and churn can never spend it.** The share is derived from `maxPerDay`, so the two cannot drift. On the measured day churn would have stopped at 16 and left 8 rings for the shipping that went untold.

**The whole-day ceiling still holds for news as well as churn** — a gate that can ring without limit is no gate. News simply gets the headroom first.

**The floor still runs first**, so a fresh burst is still a burst.

## Proven to catch

| re-break | caught by |
| --- | --- |
| give churn the whole budget again | *churn is stopped at two thirds, not the whole of it* · *the churn share is DERIVED* |
| apply the churn share to the news too | *a row that SHIPPED still rings at 22 of 24, the measured case* · and main's own per-day-cap test |

DR-1940's own cap test now asserts the sharper rule rather than the old flat one; the ceiling it protected is still proven, on a shipped row. One fixture of mine lied first — it spaced rings hourly so the older ones fell outside the 24 h window `ringsToday` counts — and the comment on it now says so. **70 green.**
