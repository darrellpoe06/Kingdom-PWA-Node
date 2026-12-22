# DR-2143: L444 folded into L400 — one sent-in source, one lesson

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll400-liberty-proclaimed-and-taken-back-reconstruction-and-the.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll444-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 13 (TEACHING 3), under DR-2084; app lesson row `60d5ad86-de17-4942-a2ac-65bb693e547d`.
**Reserved:** `refs/heads/reserve/dr-2143` on origin.
**Pairs with:** DR-1856 (L400, built from this row), DR-1984 (L444's record, which stays), DR-2129 to DR-2133 (train 12's folds), DR-1185, DR-0610, DR-2084

## Context

L400 was built from row 60d5ad86, a conversation in which Mohamed Hassan interviews Nikole Hannah-Jones on Reconstruction and its betrayal (DR-1856). The house builder later built L444 from the same row, so one teaching stood twice (DR-0610), and L444 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as train 12 folded five (DR-2129 to DR-2133). L400 keeps the teaching; `ll444` and its verse test are removed.
2. **What L444 had that is new and true: nothing L400 lacked.** Its history-through-Scripture summary restates what L400 already teaches from Leviticus 25:10 and the documented record. It carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L400 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: Hannah-Jones near in refusing to hide the record from the children and naming documented damage, partly far in reducing history to memory shaped by power (Proverbs 12:17); Hassan near in giving her room and asking for the record; the governments that proclaimed liberty and let it be taken back weighed by Yahweh's own words to Judah's rulers in Zedekiah's day (Jeremiah 34:16, read in that setting); none with contempt. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): He hears the cheated laborers (James 5:4); He sees and requites (Psalms 10:14); He is a refuge (Psalms 9:9); His patience is room to repent (2 Peter 3:9).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll444` to L400; FOLDED_AWAY and KNOWN_MISSING record 444 with dated notes.
5. **Repetition baseline** 58 to 57.

## What was measured

| what | measured |
| --- | --- |
| L400 after the fold | adult 2,300 words with quotations (gate 1,500 to 3,500); band shares 0.52 / 0.62 / 0.62 / 0.63; six verses added, filled verbatim |
| repetition baseline | 57 (was 58) |
| L444's record | DR-1984 stays as history |

## Impact

The Reconstruction conversation is taught once, in the lesson on liberty proclaimed and taken back, and now weighs every voice in it. `re-review: 2027-03-22`.

## Verification

L400's gate, the fold, repetition, plain-meaning, process-language, points-numbered, anchor, spelling, title and course-band files with the shared-verse pin and credit files (25 files, 925 tests green; the learn-integrity baseline re-measured in its own commit).
