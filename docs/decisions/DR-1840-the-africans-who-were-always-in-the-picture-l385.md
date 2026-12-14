# DR-1840: L385 — The Africans Who Were Always in the Picture

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll385-the-africans-who-were-always-in-the-picture.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research door on 2026-11-24: inbox row `41ef8fcc-6a54-48a3-b42c-4d292b2d0849`. The home builder stopped on the row at its retry ceiling; this session built it.
**Reserved:** `refs/heads/reserve/dr-1840` and `refs/heads/reserve/ll-385` on origin, before a word was written.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-1468 / DR-1477, DR-1817 (L377)

## Context

The row carried a link to a video essay on Africans honored in medieval European art, and the NAS fetched its machine captions (5,501 words, no timestamps, no speaker we could confirm). The sweep named the row only because DR-1646 cites it as an example of a misquote the builder refused; no lesson was built from it. One teaching, one lesson: `app/src/lib`, `docs/decisions` and the open `claude/lesson-*` branches hold no lesson on Saint Maurice, the Black wise man, the Alfonso chess book or Coburg. The neighbors are named and not repeated: L377 (DR-1817, the North African Christians and the color laws), L315 (Spain's purity-of-blood laws) and the Historical Truth course (`hist3`, `hist7`). Placed in Living Lessons: a posture of judging and remembering, taught from the Word (INTAKE-AND-FIT).

## Decision

`ll385-the-africans-who-were-always-in-the-picture`, ORDER 385, ADDED 2026-12-09, Word first in every teaching place:

1. **Judge not by the appearance; hear the second witness** (John 7:24; 1 Samuel 16:7; Proverbs 18:17).
2. **Africans in the Word's own picture**: Ebedmelech (Jeremiah 38:7, 38:10, 38:12; 39:17-18), the queen of Sheba (1 Kings 10:1; Matthew 12:42), the Ethiopian treasurer before the Macedonian call (Acts 8:27, 8:37, 8:39; 16:9), with Psalms 68:31, Zephaniah 3:10 and Amos 9:7.
3. **The wise men kept to the text** (Matthew 2:1, 2:11): no number, names or skin in the Word; and Yahweh answering for the house spoken against over an Ethiopian wife (Numbers 12:1, 12:8, 12:9).
4. **The paintings, tiered**, and the Maurice legend read by Acts 5:29 and Daniel 3:18, never taught as history.
5. **The half-told record is a false report** (Exodus 23:1; Proverbs 12:17): the chains were real and so were the crowns.
6. **Memory commanded, kept and honor restored** (Psalms 78:4, 78:6; Deuteronomy 32:7, 4:9; Joshua 4:6; Malachi 3:16; Proverbs 25:2; Esther 6:1, 6:3), with the Timbuktu keepers of 2012 and 2013, closing on Revelation 7:9 and the Lamb (John 1:29; Hebrews 1:8).

Corrected from the material: the chess page shows a Black man and a white man, not two Black men served by others; the Magdeburg statue is about 1240 to 1250; the legend has two tellings of the refusal; Ahmad Baba was taken to Marrakesh in 1594; the Worth Matravers paper is led by Foody. Not taught: the narrator's own unproven guesses (hieratic numerals, the folk-dance homage), the 103-problem count, Leo Africanus on book prices, and a lecturer's word for the reflex. Two invented parables; ten questions.

## What was measured

| what | measured |
| --- | --- |
| verses | 124 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| adult length | 1,645 words after CI's reader-length gate (floor 1,500) named the first build at 1,350; two Word-taught sections were added, and each band grew with them |
| built chunk | the one `living-lessons` chunk reached 24.02 MiB on the 2026-12-14 merge, over the 24.00 MiB asset-size guard (DR-0595); `app/vite.config.js` now gives the per-file lessons their own `living-lessons-files` chunk: 20.07 MiB + 3.95 MiB, guard PASS |
| band shares | child 0.54, youth 0.64, teen 0.64, senior 0.72 |
| reading ladder | child 1.7, youth 4.8, teen 5.9, senior 6.9 |
| band overlap | worst pair 0.02 (ceiling 0.5) |
| DOCUMENTED (reference pages read) | the 1283 chess book and its caption; the Magdeburg Maurice; the Theban Legion legend in Eucherius; Coburg's arms, 1934 and 1945; about 350,000 Timbuktu manuscripts moved to Bamako; the Black wise man from the late 1400s |
| REPORTED (search excerpts only; the host refused) | Henry IV's letter of 1400; Ahmad Baba's sixteen hundred books; the Getty exhibition of 2019; the Antiquity 2025 papers on Updown and Worth Matravers |
| UNVERIFIED | the captions against the video itself; every primary host named in the lesson's UNCHECKED. `re-review: 2027-01-13` |

## Impact

The congregation gains the Word's rule for looking at a face, a painting or a received story, and a record of Africans honored in Scripture and in medieval art, at the tier the sources support, with the chains named plainly and no people spoken of bitterly.

## Verification

`living-lessons-ll385-the-africans-who-were-always-in-the-picture.test.js` (13 cases), and `new-lessons-keep-a-reader-length.test.js`: the shared gate with eight spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Particular to this lesson: John 7:24 and Jeremiah 38:7 before Maurice in every place; the legend named a legend wherever Maurice is taught; the unproven guesses and the corrected claims absent; the wise men kept to the text. Suites in the commit body.
