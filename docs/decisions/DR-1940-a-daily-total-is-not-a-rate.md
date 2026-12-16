# DR-1940 — A daily total is not a rate, and the same news counted again is not news

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a brake given a rate; no gate loosened, nothing silenced that reaches a stage)

## Context

`lesson-inbox-bell.yml` carries `MAX_PER_DAY = 24`, commented *"never more AI wakes than the hourly Routine it replaces."* The hourly Routine spreads 24 wakes across 24 hours. This lane has no schedule at all — it is event-driven, fired by `repository_dispatch` from the NAS builder — so nothing in it spreads anything.

## What was measured

Read from the real comment history of pull request #1879 on 2026-12-16:

| | |
| --- | --- |
| bell comments in the trailing day | **20 of the 24 cap** |
| the last five, by their own timestamps | `05:38:33` · `05:42:06` · `05:53:40` · `06:08:51` · `06:17:48` — **5 inside 39 minutes** |
| each comment's size | ~220 lines |
| what changed between them | the headline counts barely moved; `181 past the stale alarm` was `175` three rings earlier |

The driver is in `milestone()`, and it is **deliberate** — line 102 says so: *"DR-0771: a row the stale alarm rang for is new news too; both counts ride."* The key is `<id>|waiting#b<attempts>#s<alarms>`, so every stale-alarm stamp across 181 rows mints a fresh key, and `decide()` reads fresh keys as news.

So the bell was on course to spend its whole day's budget before mid-morning and then fall silent — and DR-1186 says silence on a rolling run log reads as *the witness did not run*. **Saturated, then absent: both halves of DR-0975 in one lane.**

## Impact

**While it stands.** The queue's witness posts a 220-line comment every few minutes carrying the same figures, which trains its reader to skip it — and then stops for nineteen hours exactly when the intake most needs watching. A witness nobody reads and a witness that is not there fail the same way.

**What this obligates.** Any budget on an event-driven lane needs a rate as well as a total; a total alone only decides *when it goes dark*, never *how fast it gets there*. And a signal that means *no progress* must not be allowed to count as progress.

**What it does not fix.** The stale alarm still re-keys a row on every firing — this throttles the consequence, not the cause. Changing what the alarm contributes to the key would overturn DR-0771's explicit choice, which is not mine to make silently. `re-review: 2026-12-23`: if the floor is being hit routinely, the alarm's own contribution is the next thing to look at, with DR-0771 read first.

## The decision

**1. The floor is on the churn, not on the news.** A fresh key at a real stage — building, gated, awaiting-review, shipped — rings **at once**. The floor applies only when *every* fresh key belongs to a row the last comment already named **and** is still `waiting`: the same news counted again.

**2. The gap is derived from the budget, never guessed.** `DAY_MS / maxPerDay` — 24 a day is one an hour. Cap and floor cannot drift apart, and a later cap change carries its own floor.

**3. Only the bell's own marker starts the clock.** Another bot's comment cannot hold the bell silent.

## Proven to catch

A first cut throttled **every** ring and broke this suite's own `each milestone is new news, a re-tag is not` — rightly, because a row reaching a stage is what the bell is for. That failure is what sharpened the rule, and the test it broke is green again. Replaying the five measured timestamps as the churn they were collapses them to **one ring**; halving the cap doubles the floor (proved at 12, 24 and 48 a day, so the derivation is pinned, not a hard-coded sixty minutes); a row reaching `awaiting-review` 48 seconds after a ring still posts. 51 green on `lesson-inbox-bell.test.js`, nine of them new and none removed.
