# DR-2232: L80 gains a second witness, why Peter was restored and Judas was not (no new lesson)

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (one passage added to an existing lesson, carried shortened in its senior band; one sources record; content only)
**Type:** lesson
**Area:** `app/src/lib/living-lessons-class.js` (L80, adult lesson and senior band), `living-lessons-sources.json`
**Sent in by:** Darrell, through the app; app row `3aaf526f-47fc-40bc-884e-31a37f608c5b`; the intake session's train 19 (TEACHING 9).
**Reserved:** `refs/heads/reserve/dr-2232` on origin.
**Pairs with:** L80 (The Four Warnings of a Hardening Heart), DR-0610, DR-0098

## Context

A short round-table clip (TRACKSTARZ; machine captions, ends at two minutes thirty-six) asks why Peter, who denied Jesus, was restored and Judas, who betrayed Him, was not. Its central answer is that Judas did not run back to Jesus. L80 already teaches exactly that difference: Judas's sorrow turned inward (Matthew 27:3-5) and Peter's turned to the Lord (Luke 22:61-62; John 21:17), named by 2 Corinthians 7:10.

## Decision

1. **ONE TEACHING, ONE LESSON (DR-0610):** no new lesson and no new number. One short passage, A SECOND WITNESS, is added to L80's adult lesson with what the clip adds, and carried shortened in the senior band so that band stays full (the full-levels gate).
2. **The Word (fetched verbatim):** Jesus prayed for Peter before the fall (Luke 22:32); Jesus named the son of perdition in His own prayer (John 17:12); Paul's word for the table (1 Corinthians 11:28).
3. **TEACH THE WORD, DO NOT DEBATE IT (DR-0098):** the speakers' disagreements (whether the first supper sealed those who ate it, whether they were saved before Pentecost, whether Judas was lost from the beginning) are named once and not staged; the lesson stops where the Word stops. The claim that many who take communion are not saved is the speaker's and is not carried.
4. **Sources:** the row is recorded as a source for L80 in `living-lessons-sources.json`.

## What was measured

| what | measured |
| --- | --- |
| L80 senior band | 0.64 of the adult lesson after the passage (floor 0.60) |
| tests | learn files (10 files, 136 green). |

## Impact

L80 now carries a second witness to the same difference, with Jesus' prayer for Peter, and no lesson repeats it.

## Verification

`living-lessons-l80-l81-verses.test.js`, `living-lessons-full-levels.test.js`, the repetition, plain-meaning, citation and verbatim gates.
