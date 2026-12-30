# DR-2153: L449 folded into L393 — one sent-in source, one lesson

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll393-he-that-answereth-a-matter-before-he-heareth-it-blame-before.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll449-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`, `learn-discover-reviewed.js` (L449's shelf slot given to L393)
**Sent in by:** the intake session's train 14 (TEACHING 1, the last fold), under DR-2084; app lesson row `a7df26ca-151a-4cb9-b1f1-1b302bac97eb`.
**Reserved:** `refs/heads/reserve/dr-2153` on origin.
**Pairs with:** DR-1849 (L393, built from this row), DR-1993 (L449's record, which stays), DR-2141 to DR-2145 (train 13's folds), DR-1185, DR-0610, DR-2084

## Context

L393 was built from this row: a discussion by the three hosts of the DailyRapUpCrew channel on online blame before the facts, after a boy was shot walking to school (DR-1849). This is the last fold: after it no house-built lesson in the repetition baseline shares a row with another lesson. The house builder later built L449 from the same row, so one teaching stood twice (DR-0610), and L449 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as trains 9 to 13 folded fifteen. L393 keeps the teaching; `ll449` and its verse test are removed.
2. **What L449 had that is new and true.** Two true points L393 lacked: Jesus' Judge not (Matthew 7:1, 7:2, L449's anchor) and the home's instruction (Proverbs 1:8, L449's other anchor). Both are now quoted in L393's new WEIGHED BY THE WORD section in each field where they fit. Everything else in L449 restates what L393 already teaches from Proverbs 18:13, 28:13 and Ephesians 4:3. While in the file, four uses of Lord outside quotations were rendered as Jesus (voice rule). It carries nothing about the modern state (DR-2084).
3. **L393 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: the commentators who named a people before police named a person far in that hour (Matthew 7:1, 7:2); those who apologized near; the three hosts near in waiting for facts (Proverbs 12:17) and in calling homes back to teaching (Proverbs 1:8); the news outlets credited for what they reported; none with contempt. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): a boy shot walking to school: never His will (Matthew 18:14); He sees and requites (Psalms 10:14); He is nigh to the brokenhearted (Psalms 34:18); the end is settled (Revelation 21:4).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll449` to L393; FOLDED_AWAY and KNOWN_MISSING record 449 with dated notes.
5. **Repetition baseline** 55 to 54, confirmed by `lesson-repetition-baseline-write.mjs` (54 over the ceiling).

## What was measured

| what | measured |
| --- | --- |
| L393 after the fold | adult 1,950 words with quotations (gate 1,500 to 3,500); band shares 0.56 / 0.64 / 0.64 / 0.66; eight verses added, filled verbatim |
| repetition baseline | 54, confirmed by `lesson-repetition-baseline-write.mjs` (54 over the ceiling) (was 55) |
| L449's record | DR-1993 stays as history |

## Impact

The Bronx blame discussion is taught once, in the lesson on answering before hearing, and now weighs every voice in it and answers why He allowed the child's death. `re-review: 2027-03-22`.

## Verification

L393's gate, the fold, repetition, plain-meaning, process-language, points-numbered, anchor, spelling, title and course-band files with the shared-verse pin and credit files (98 files, 3,022 tests green; the learn-integrity baseline re-measured in its own commit).
