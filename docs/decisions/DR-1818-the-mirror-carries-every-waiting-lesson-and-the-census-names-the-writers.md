# DR-1818: The mirror carries every waiting lesson, and the census names the writers

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** B (a NAS service's read and a census line; no new clock, no schema)
**Type:** fix + witness
**Area:** `infra/nas-lesson-voice/lesson_voice_transcribe.py` (the mirror), `scripts/served-lesson-queue.py` (the census reader)
**Sent in by:** Darrell, 2026-12-08: fix the house builder so the 64 get written.
**Pairs with:** DR-0614 (the mirror), DR-1816 (the fallback reads the live list), DR-1814, DR-1710 (the house's own writers), DR-1524 (which writer), DR-0076

## Context

119 teachings wait on the NAS. The cloud fallback (DR-1816) could reach 55 of them; the other 64 had no
copy off the box. The builder itself reads `ready` and builds nothing.

## What was measured

- **Why 64 had no copy.** The mirror (DR-0614) asked for the 100 OLDEST lesson rows and dropped the
  carried ones afterwards. The hosted copy holds 104 lesson rows and its newest is from 2026-12-04
  8:32 AM Central: the day the house passed 100 lesson rows, every newer row fell past the window.
- **Why the builder writes nothing** (census, 11:09 AM Central): service active, state ready, building
  0. Every row is build-failed: 64 at the model's limit, 13 on a sign-in refresh, 25 refused by a gate,
  6 crashed, 11 other. The limit rows sit at 5 to 12 attempts, each in a cooldown of up to a day.
- **What that means in the code.** When the vendor writer returns nothing, the build falls through to
  the towers and then the NAS's own model (`lesson_builder.py:1420`). A house draft the gates refuse is
  filed as transient, waiting for a mender. 64 rows are filed as the limit instead, so on those no
  house writer returned a draft at all.
- **What could not be read.** Whether the towers answer the NAS. The receipt carries each writer's
  kind and reach, but the reader printed them only when no writer answered.

## Impact

- The 64 reach the hosted copy within about an hour of the NAS taking this code (20 rows per 15-minute
  pass), and the cloud fallback can then write them, two per hour while the runners allow.
- The house builder is not fixed by this. Its vendor writer is at its usage limit and its house
  writers return nothing; the next census says which of them answer, and that names the repair.
  `re-review: 2026-12-09`, on the first census written by this code.
- Not changed, with the reason: the attempt ceilings. More tries were measured twice not to clear the
  queue (DR-1641, DR-1676), and no try can pass while no writer returns a draft.

## Decision

1. The mirror asks the database only for lesson rows not yet carried, oldest first, and reads on (at
   most 10 pages of 100) while a page holds only rows that cannot go yet. The decision and published
   reads leave their carried rows out the same way.
2. The census reader prints every writer's reach whenever the builder's state rides the receipt, by
   kind only, and says plainly when no house writer answered.

## Verification

- `test_lesson_voice.py`, 4 new cases, 69 green with the speaker tests: a row behind 150 carried rows
  is carried; 250 raw voice rows cannot fill the window; a run reads at most 10 pages; the other two
  reads exclude their carried rows. Proven to catch: the old read of the same table returns nothing.
- `the-census-says-which-writers-answer.test.js`, 6 cases, run against the real reader; the three
  neighboring census suites stay green (38 of 38).
- Both Python files parse as Python 3.8.
- Not yet verified: the mirror on the NAS itself. The proof is the hosted copy's newest lesson row
  moving past 2026-12-04, read after merge.
