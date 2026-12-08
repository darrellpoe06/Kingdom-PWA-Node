# DR-1786: L368 — Led Without a Word

**Date:** 2026-12-07
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll368-led-without-a-word.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, a general daily news digest forwarded with the one word Lessons. Gmail thread `1a1f08ef2323d669`
**Pairs with:** DR-0076, DR-0098, DR-0100 (a reader's story stated as reported), DR-0210, DR-0610, DR-1468 / DR-1477, DR-1572 (sov97)

## Context

The digest carried many items. One teaching taken: a reader's account of an elderly stranger in a very small French village who, with no shared language, led a lost couple to their hotel, spoke to the keeper for them, went back to guide the car to parking, and left without a word. Held as REPORTED (one reader, one newsletter); no names, place beyond a small village in France, or dates carried. Not built, and named in the file header so no one rebuilds them: the FAA ground stop and the workplace outage (sov97, DR-1572), the brain atlas (basal ganglia touched in the Made in Time course), the tongue-swab tuberculosis test, and the Booker T. Washington quote. DR-0610 search: no lesson names this story; the Good Samaritan as neighbor is L352 (We've Got to Help Somebody), named in the facilitator notes; this lesson's new ground is love with no shared language, the stranger in Yahweh's law, and Yahweh's own way of guiding. Placed in Living Lessons (devotional).

## What was measured

| what | measured |
| --- | --- |
| the source | one digest item, read in full; REPORTED, not verified (UNCHECKED, `re-review: 2027-03-07`) |
| verses | 134 quoted spans, every one filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| length | adult prose 1,170 words |
| band shares | child 0.54, youth 0.62, teen 0.67, senior 0.69 (floor 0.5 / 0.6) |
| reading ladder | child 0.9, youth 4.2, teen 6.4, senior 7.3 (child ceiling 5.0) |
| band overlap | worst pair 0.01 (ceiling 0.5) |
| gate | first run 10 of 11: teen lacked a parents-to-children direction (it said teens); reworded, 11 of 11 |

## Impact

A reader who has been the lost traveler is shown, from the Word, that love is proved in deed (1 John 3:18), that the stranger is loved because Yahweh's people were strangers (Deuteronomy 10:19), and that leading someone the whole way is a small picture of how Yahweh leads (Psalms 32:8; Isaiah 42:16). One lesson file and one test.

## Decision

`ll368-led-without-a-word`, ORDER 368, ADDED 2026-12-07, eight movements:

1. **Love in deed and in truth** (1 John 3:17-18; James 2:15-16; James 1:22).
2. **He noticed before he moved** (Luke 10:33; Genesis 18:2; Philippians 2:4).
3. **Love the stranger, for you were strangers** (Deuteronomy 10:18-19; Exodus 23:9; Leviticus 19:34; Ruth 2:10; Hebrews 13:2; Matthew 25:35, 40).
4. **All the way, and back again** (Matthew 5:41; Acts 8:31; Proverbs 3:27).
5. **This is how Yahweh guides** (Psalms 32:8; Isaiah 42:16; John 10:4; Psalms 23:3; Genesis 24:27).
6. **A language without words** (Psalms 19:1-3; Matthew 5:16; 1 Peter 3:1; Proverbs 15:13).
7. **The deed opens the door for the Word** (Romans 10:14; Colossians 3:17).
8. **And he went on his way** (Matthew 6:3-4).

Two parables use invented people (a school bus stop; a ford on the steppe). Ten quiz questions.

## Verification

`living-lessons-ll368-led-without-a-word.test.js`: the shared gate with six spine spans in the adult lesson and every band, plus checks that L352 is named, that no village name or date from the forward is carried, and that the story is held as reported. Title, anchor-named, American-spelling, course-band and verse suites pass; record-length and one-thread guards clean. `re-review: 2027-03-07`.
