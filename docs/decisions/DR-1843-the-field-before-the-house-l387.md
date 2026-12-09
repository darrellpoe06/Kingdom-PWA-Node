# DR-1843: L387 — The Field Before the House: The First Villages, the Grain of Egypt, and Who Gave the Seed

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll387-the-field-before-the-house.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research page lesson door: app row `41f6dcbf-06da-4b89-a74c-fcb7fbc035ee`, research item `37113e5a-dddc-485b-9ca6-52a0895251b8`. The home builder stopped on it at its retry ceiling; this session built it.
**Reserved:** `refs/heads/reserve/dr-1843` and `refs/heads/reserve/ll-387` on origin, before a word was written.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1493 (L315), DR-1612 (L339), DR-1817 (L377)

## Context

The row carried a YouTube history video and its machine captions, fetched on the NAS: no timestamps, a machine's hearing, so no person is quoted from it. The video argues that civilization began when people could count on steady food; it describes the Natufian villages of the Levant, the spread of farming, Egypt's Nile and the idea of Ma'at; and it makes claims about the Natufians' skulls, skin and ancestry, with a charge of bias against a named scientist. Material to test, never the authority. One teaching, one lesson: a search of `app/src/lib`, `docs/decisions` and 141 `claude/lesson-*` branches found no lesson on the Natufians or on the order of the field before the city. Neighbors named and not repeated: L315 and L377 (Acts 17:26 against ranking by color), L339 (Ecclesiastes 5:9 on who gains from a company's wealth). Placed in Living Lessons: a posture of the heart taught from the Word (INTAKE-AND-FIT).

## Decision

`ll387-the-field-before-the-house`, ORDER 387, ADDED 2026-12-09, Word first in every teaching place:

1. **The order:** the field, then the house (Proverbs 24:27); the man set to dress, keep and till (Genesis 2:15; 3:23); the tiller, then the first city (Genesis 4:2, 4:17).
2. **The promise:** seedtime and harvest shall not cease (Genesis 8:22); Noah the husbandman (Genesis 9:20). The researchers' ages are carried as their reckoning; no chronology is invented or argued.
3. **The throne eats:** the king himself is served by the field (Ecclesiastes 5:9).
4. **The Giver:** the plowman taught by his God (Isaiah 28:24, 28:26); rain and fruitful seasons (Acts 14:17; Psalms 104:14).
5. **The river and the grain:** Pharaoh's boast answered (Ezekiel 29:3; Deuteronomy 11:10-11); Egypt's grain through Joseph (Genesis 41:35-36, 41:57).
6. **What we do not carry:** the ancestry claims and the charge against a scientist, under Deuteronomy 19:15, Proverbs 18:17 and 1 Thessalonians 5:21. The video's true close (no people is born more able to build) is stated plainly with Acts 17:26 (DR-0100).
7. **Every boast refused:** 1 Corinthians 4:7; Deuteronomy 8:17-18.

Left out: the channel's appeals for money, its download site, every name tied to the charge of bias. Two invented parables; ten questions.

## What was measured

| what | measured |
| --- | --- |
| verses | every quotation filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.52, youth 0.62, teen 0.61, senior 0.69 of a 1,133-word adult lesson (first build child 0.47, youth 0.52, teen 0.56) |
| reading ladder | child 1.3, youth 4.3, teen 6.4, senior 7.2 (first build had teen 7.7 above senior 6.8; rewritten) |
| band overlap | worst pair 0.02 |
| DOCUMENTED | every verse |
| REPORTED (the video said it; papers not read) | farming about 11,000 years ago by the researchers' reckoning; spread of 0.6 to 1.3 km a year (2005, 735 sites); faster coastal spread (2022); Ain Mallaha, Nahal Ein Gev II, Wadi Hammeh 27, Ohalo II |
| UNVERIFIED, not taught as fact | the skull, skin and ancestry claims; the charge of bias and the funder detail it gives. `re-review: 2027-01-09` |

## Impact

The congregation gains a Word-first answer to the question of how nations began: the field before the house, the promise that keeps the harvest, and the Giver who sent the rain, with every people's boast answered by one question.

## Verification

`living-lessons-ll387-the-field-before-the-house.test.js` (13 cases): the shared gate with seven spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Particular to this lesson: Proverbs 24:27 before any report of the dig in every place; the figures called reported and the ancestry claims never stated as fact; Pharaoh or the king of Egypt beside Joseph in every place; the neighbors named; no web address, no private person, no name tied to the charge. Suites in the commit body.
