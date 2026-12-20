# DR-2086: L431 folded into L384 — one episode, one lesson, and no verdict borrowed from Yahweh

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll384-if-thou-sayest-behold-we-knew-it-not-when-the-cameras-turn.js` (WEIGHED BY THE WORD added), `ll431-…js` and `living-lessons-l431-verses.test.js` (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`, `learn-discover-reviewed.js`
**Sent in by:** the intake session's train 9 (TEACHING 2), under DR-2084; app lesson row `6e2c27fb-565f-4479-804a-c9949f9e8387`.
**Reserved:** `refs/heads/reserve/dr-2086` on origin.
**Pairs with:** DR-1839 (L384, built from this row), DR-1965 (L431's record, which stays), DR-1185 and DR-0610 (one teaching, one lesson; the L235 into L257 fold), DR-2084, DR-2085 (L513), DR-0098, DR-0100

## Context

L431 was written by the house model on the NAS from the same row L384 had already been built from (DR-1839 names the row as its source), so one teaching stood in the catalog twice (DR-0610). Worse, L431 said in our own voice that Israel's political deadlock and the war in Gaza were Yahweh's sovereign judgment on the nation and that the righteous should rejoice in it, a verdict borrowed from Him that DR-2084 forbids. L384 handles the same episode with care: the program's words rendered and tiered, one measure for every wrong, no verdict put in Yahweh's mouth.

## Decision

1. **Fold, do not rebuild**, as L235 was folded into L257 (DR-1185). L384 keeps the teaching; `ll431` is removed from the catalog and its verse test with it.
2. **What L431 had that is new and true under DR-2084**: only two verses read in their own sense, Daniel 2:21 (He removes kings and sets up kings) and Hebrews 12:28 (a kingdom that cannot be moved). Both are carried into L384's new **WEIGHED BY THE WORD** section, added to the adult lesson and all four bands: the program near on one measure but with its own side (Proverbs 18:17); the leader who named his own side's attacks near (Leviticus 19:15); the newsrooms that moved on far (Proverbs 24:12); the ruler with a reported stake far (Exodus 23:8); silencing true speech far (Acts 5:29), the rule against false claims near (Proverbs 11:1); the apostles excellent. Each field also answers **WHY DOES YAHWEH ALLOW IT** (Ecclesiastes 5:8; James 1:13; 2 Peter 3:9; Psalms 73:17). Nothing else in L431 is carried.
3. **A shared link still lands.** `RETIRED_LESSONS` sends the old id to L384 and tells the reader why; `FOLDED_AWAY` records 431 so the number is excused, not a hole, and never reused.
4. **The repetition baseline shrinks** from 84 to 83; `lesson-repetition-baseline-write.mjs` measured 83, the same lessons less L431.

## What was measured

| what | measured |
| --- | --- |
| L384 after the fold | adult 1,887 words with quotations (gate 1,500 to 3,500); band shares 0.50 / 0.60 / 0.62 / 0.64; 3 verses added, filled verbatim |
| repetition baseline | 83 lessons over the ceiling (was 84), measured |
| L431's record | DR-1965 stays as history |

## Impact

The episode is taught once, in the lesson that weighs every voice by the Word, and no reader meets a modern state's wars called Yahweh's judgment on His people in our voice. `re-review: 2027-03-19`.

## Verification

L384's fifteen targeted gates (16 files, 273 tests green), `one-teaching-is-one-lesson`, `living-lessons-numbers-are-unique`, `a-lesson-does-not-repeat-itself` and 20 pin and course files (1,064 tests green).
