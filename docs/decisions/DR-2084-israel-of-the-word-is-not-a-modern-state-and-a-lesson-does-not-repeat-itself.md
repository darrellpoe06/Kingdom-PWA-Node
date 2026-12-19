# DR-2084: The Israel of the Word is not read into a modern state, and a lesson does not repeat itself

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (one lesson's content corrected; one new gate with a shrink-only baseline)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll459-…js`, `app/src/__tests__/living-lessons-l459-verses.test.js`, `scripts/lesson-repetition.mjs`, `scripts/lesson-repetition-baseline-write.mjs`, `app/src/lib/lesson-repetition-baseline.json`, `app/src/__tests__/a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** Darrell, 2026-12-19, two screenshots of L459 on his phone: the current nation of Israel is being conflated with the ancient people of Israel by our lessons; and, are we still repeating the same thing or phrase or points multiple times inside the same lessons?
**Reserved:** `refs/heads/reserve/dr-2084` on origin.
**Pairs with:** DR-0076, DR-0098, DR-0100, DR-0210, DR-0610, DR-0621, DR-0669 (the NAS lesson builder), DR-1846 (L390, who is chosen), DR-1910, DR-2005 (L459)

## Context

L459 (DR-2005) was written on the NAS by the house's own model. It quoted Isaiah 45:17, "But Israel shall be saved in the LORD with an everlasting salvation", nineteen times, as a promise to today's indebted nations, to the IMF and World Bank question, and to the clean-energy shift. The verse is Yahweh's word to Israel, His covenant people in Isaiah's day, named in the same chapter as Jacob His servant and Israel His elect (Isaiah 45:4). Read as the lesson read it, a promise spoken to that people is handed to whoever carries the name or the need today. That is the conflation Darrell named.

A read of every lesson that mentions the modern state (15 files) found two more in our own voice, both house-built: L431 calls Israel's present political deadlock and the war in Gaza Yahweh's judgment on "His people"; L465 applies Isaiah 14:2 and Ezekiel 36:8 to modern Israel's dealings in Somalia and Somaliland. L423 stages a "scholars debate" over who Israel is and reads Genesis 12:3 as an open duty to "support Yahweh's chosen people" (DR-0098 forbids the staging). The train-built lessons hold the line: L390 teaches who is chosen from the Word (Romans 9:6; Galatians 3:29), L483 says the Bible calls no people today Amalek, L397 stops where Ezekiel 37:11 stops.

## What was measured

| what | measured on main, 2026-12-19 |
| --- | --- |
| Living Lessons read | 186 lesson files (489 lessons in the series) |
| house-built (NAS) lessons that repeat themselves | 56 of 59 (L453: one verse 16 times in one field; L463 12; L455 10) |
| train-built lessons that repeat themselves | 1 of 127 (L350) |
| all lessons over the new ceiling | 84 (57 house-built, 27 older, mostly one child-band refrain or a third quotation) |
| L459 Isaiah 45:17 quotations | 19, now 0; 141 quoted spans checked against `app/public/bible/kjv`, 0 mismatched |
| modern-state conflations in our voice | L459, L431, L465 (all house-built); L423 borderline |

## Decision

1. **L459 is corrected now.** Every Isaiah 45:17 quotation is replaced by Psalm 24:1, "The earth is the LORD’s, and the fulness thereof; the world, and they that dwell therein.", which says what the lesson teaches, and each sentence that told a nation it "will be saved" or "never ashamed" now says what Psalm 24:1 says. The lesson's correction section says what was wrong and why, in our voice. Its verse test re-pins the span.
2. **A lesson does not repeat itself, by machine.** Per field (the adult lesson and each age band), one verse is quoted at most twice and no sentence of eight or more words outside quotation marks appears twice. The 84 lessons over it today are listed with their measured numbers in `lesson-repetition-baseline.json`; the list only shrinks (pinned at 84), a lesson that measures better must leave it or lower its numbers, and a new lesson never joins it. Proven to catch: with L453 taken off the list the gate fails and names its 16-fold verse.
3. **The house-built lessons are rebuilt in place through the lesson train**, same number and id, from their own source rows, conflations first: L431, L465, L459, L423, then the worst repeaters (L453, L463, L455, L461, L462, L457), then the rest. Each rebuild leaves the baseline. L423's lead row is L390's row, so it is folded into L390 rather than rebuilt (DR-0610).
4. **The house builder has written no lesson since 2026-12-17**; its claims had all failed or gone stale by 2026-12-18. Whether it writes lessons again stays with DR-1910's re-review (2026-12-22), with this record's measure as its evidence.

## Impact

Readers of L459 no longer meet a promise to Israel handed to today's nations. Every future lesson, from the train or the house, is held to the repetition ceiling. L431 and L465 still carry their conflation until their rebuild lands (re-review: 2026-12-21).

## Verification

`a-lesson-does-not-repeat-itself.test.js` (4 tests, one proving the catch), `living-lessons-l459-verses.test.js` (12), and the plain-meaning, title-in-narrative, every-anchor, American-spelling, course-band-coverage and quoted-verse gates: 14 files, 148 tests green.
