# DR-2054: L491 — The Beginning of His Kingdom Was Babel: Nimrod, the Book Called Jasher, and What the Word Says

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; one placement line in `learn-discover-reviewed.js`; content only)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll491-the-beginning-of-his-kingdom-was-babel-nimrod-the-book.js`, its own file per DR-1468), its gate test, its discovery shelf
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `a09bc286-21f2-446e-ab01-458855fe21b1`.
**Reserved:** `refs/heads/reserve/dr-2054` and `refs/heads/reserve/ll-491` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0210, DR-1468 / DR-1477, DR-1913, DR-1925 (older books), DR-2010, DR-2048 (L487)

## Context

The row held a machine transcript of a dramatized film on Nimrod, which its maker says is woven from Genesis and the printed Book of Jasher: Adam's garments stolen by Ham and giving Nimrod strength, a star at Abram's birth, a hidden child, a furnace, arrows returning bloody from heaven, builders turned into animals. The printed Jasher is named as the film's source and said plainly not to be among the 66, in the words of our own register (`older-books.js`). No earlier lesson teaches Nimrod; L487 is named. Shelved under bible.

## Decision

`ll491`, ORDER 491, ADDED 2026-12-19, Word first, nothing quoted from outside the 66:

1. **All the Word says of Nimrod** (Genesis 10:8-10; 1 Chronicles 1:10; Micah 5:6).
2. **The book of Jasher the Word cites** (Joshua 10:13; 2 Samuel 1:18), the printed book named, and the boundary (Proverbs 30:6; Deuteronomy 29:29).
3. **What the Word says of the garments and of Babel** (Genesis 3:21; 9:22-23; 11:4-9) and of pride brought low (Psalms 2:4; Isaiah 14:13-14; Proverbs 16:18; Daniel 4:37).
4. **Abram as the Word tells it** (Joshua 24:2-3; Acts 7:2; Genesis 11:28, 11:31; 12:1, 12:4; 15:7; Hebrews 11:8), idols (Psalms 115:4, 115:8; Daniel 5:23), and the Lamb (John 1:29).

## What was measured

| what | measured |
| --- | --- |
| verses | 100 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults; every anchor taught; the adult lesson quotes each reference once (DR-2010) |
| whole-Word retrieval (DR-1913), run before verses were chosen | 24 candidates; taught Genesis 10:8-10, 1 Chronicles 1:10, Micah 5:6, Genesis 11:28, 11:31, 12:4, Daniel 5:23 |
| band shares | child 0.63, youth 0.63, teen 0.62, senior 0.64 (first draft 0.58 / 0.53 / 0.51 / 0.58); ladder 3.1 / 4.4 / 4.8 / 5.5 / 8.5; adult 1,686 words with quotations |
| OUR REGISTER | `older-books.js`: the printed Jasher is the 1887 English printing of a Hebrew book first printed in 1613, carries the name and is not shown to be the book cited |
| REPORTED | the film's garments, star, furnace, arrows, transformations and dream. `re-review: 2027-03-19` |

## Impact

Readers can enjoy a Bible film and still tell the Word from what was added, see pride brought low at Babel, and hear Abram's real call.

## Verification

`living-lessons-ll491-the-beginning-of-his-kingdom-was-babel-nimrod-the-book.test.js` (six spine spans), plus the fourteen targeted gates (15 files, 257 tests green).
