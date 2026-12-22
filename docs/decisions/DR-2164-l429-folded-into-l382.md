# DR-2164: L429 folded into L382 — one sent-in source, one lesson

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll382-hatred-is-expensive-hamans-ten-thousand-talents-the-drained.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll429-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 15 (TEACHING 1, FOLD), under DR-2084; app lesson row `e1aff195-0fca-4184-a6d3-bef84c13108c`.
**Reserved:** `refs/heads/reserve/dr-2164` on origin.
**Pairs with:** DR-1837 (L382, built from this row), DR-1963 (L429's record, which stays), DR-2153 (train 14's fold), DR-1185, DR-0610, DR-2084

## Context

L382 was built from this row at the Research lesson door: a video stitched from many short clips arguing that racism is expensive for everyone, with Haman's ten thousand talents and the drained pool (DR-1837). Measured 2026-12-22, it was the only lesson still in the baseline that shared a row with another. The house builder later built L429 from the same row, so one teaching stood twice (DR-0610), and L429 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as trains 9 to 14 folded sixteen. L382 keeps the teaching; `ll429` and its verse test are removed.
2. **What L429 had that is new and true.** Nothing new and true was carried. L429's anchors were Romans 13:1, Ephesians 6:5 and Colossians 3:22, the servants-obey passages, which do not answer the row's argument about racism's cost; the rest restates what L382 teaches from Esther, James 2:9 and Ezekiel 18:20. While in the file, three openings of Leviticus 19:18 were capitalized to match the verse. It carries nothing about the modern state (DR-2084).
3. **L382 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: Heather McGhee and the truth-tellers about Montgomery's parks and Jackson's pools near (Proverbs 3:27; 12:17); the city governments stated as what they did, beside His word to Judah's rulers (Isaiah 10:1); the Johnson line reported through Bill Moyers's memory; speakers who curse a race or refuse all forgiveness far (Leviticus 19:18); none with contempt. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): parks and pools closed rather than shared: He sees (Psalms 10:14), executes judgment for the oppressed (Psalms 103:6), His patience is room to repent (2 Peter 3:9), Jesus came for the bruised (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll429` to L382; FOLDED_AWAY and KNOWN_MISSING record 429 with dated notes.
5. **Repetition baseline** 50 to 49, confirmed by `lesson-repetition-baseline-write.mjs` (49 over the ceiling).

## What was measured

| what | measured |
| --- | --- |
| L382 after the fold | adult 1,875 words with quotations (gate 1,500 to 3,500); band shares 0.52 / 0.61 / 0.61 / 0.63; eight verses added, filled verbatim |
| repetition baseline | 49, confirmed by `lesson-repetition-baseline-write.mjs` (49 over the ceiling) (was 50) |
| L429's record | DR-1963 stays as history |

## Impact

The drained-pool video is taught once, in the lesson on Haman's cost of hatred, and now weighs every voice in it and answers why He allowed the closing. `re-review: 2027-03-22`.

## Verification

L382's gate, the fold, repetition, plain-meaning, process-language, points-numbered, anchor, spelling, title and course-band files with the shared-verse pin and credit files (85 files; the one verbatim fault (a lowercase opening) fixed, then the quote gates green; the learn-integrity baseline re-measured in its own commit).
