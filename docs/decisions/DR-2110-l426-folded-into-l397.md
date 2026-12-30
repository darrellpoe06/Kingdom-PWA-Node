# DR-2110: L426 folded into L397 — one compilation, one lesson, and no drift carried

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll397-the-truth-shall-make-you-free-a-feed-of-race-claims-tested.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll426-…js` and `living-lessons-l426-verses.test.js` (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 11 (TEACHING 2), under DR-2084; app lesson row `62aaeeab-373d-45e9-9be1-4518996b6916`.
**Reserved:** `refs/heads/reserve/dr-2110` on origin.
**Pairs with:** DR-1853 (L397, built from this row), DR-1960 (L426's record, which stays), DR-2109, DR-2097, DR-1185, DR-0610, DR-2084

## Context

L397 was built from row 62aaeeab, machine captions of a compilation of race-claim clips (DR-1853). The house builder later built L426 from the same row. L426 drifted from it: a story of an artist, government money and a mural about the modern state of Israel, and spirits using money and laws to spread wrong ideas about Israel, none of which L397 records the row as holding.

## Decision

1. **Fold, do not rebuild**, as L409 was folded into L389 (DR-2109). L397 keeps the teaching; `ll426` and its verse test are removed.
2. **Nothing carried.** Under DR-2084 the drift is carried nowhere; the rest of L426 (restoration, the bronze-skinned description, the truth that frees, fables) L397 already teaches. We say so plainly.
3. **L397 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: the creators crowning one race far (Romans 2:11); the proof makers far (Proverbs 30:6); the man calling whole peoples devils far (James 3:9); the woman who told the truth of her mistreatment near (Proverbs 12:17). **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): the mistreatment is man's; He is a refuge (Psalms 9:9); His patience is room to repent (2 Peter 3:9); Jesus came for the brokenhearted (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll426` to L397; FOLDED_AWAY and KNOWN_MISSING record 426 with dated notes.
5. **Repetition baseline** 69 to 68, measured.

## What was measured

| what | measured |
| --- | --- |
| L397 after the fold | adult 2,376 words with quotations (gate 1,500 to 3,500); band shares 0.54 / 0.64 / 0.64 / 0.68; seven verses added, filled verbatim |
| repetition baseline | 68 lessons over the ceiling (was 69), measured |
| L426's record | DR-1960 stays as history |

## Impact

The compilation is taught once, in the lesson that tests every claim by the Word, and the drift about a modern state is carried nowhere. `re-review: 2027-03-20`.

## Verification

L397's gate, the fold files, `a-lesson-does-not-repeat-itself`, `the-plain-meaning-comes-first`, the credit and learn files and the pin files (46 files, 1,466 tests green; the learn-integrity baseline re-measured in its own commit).
