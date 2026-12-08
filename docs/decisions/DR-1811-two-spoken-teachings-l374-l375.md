# DR-1811: L374 and L375 — two teachings Darrell spoke on 2026-12-08

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A (two Living Lessons, each in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll374-look-to-the-king-in-pain.js`, `ll375-kings-in-his-narrative-suffer-now-reign-later.js`, each per DR-1468), their gate tests
**Sent in by:** Darrell, spoken into the build channel, two voice-note teachings minutes apart
**Pairs with:** Spoken Teachings Are Build Input (Layer 0), DR-0331, DR-0076, DR-0098, DR-0100, DR-0210, DR-0530, DR-1468 / DR-1477

## Context

Two teachings, spoken while he was in pain. The first: in pain look at the King first, because He is allowing it; be content, know the season, do not take it out on Him; ask what the pain is for; go by faith, not feelings; the Word is tried seven times and is adjusted to, never adjusted. The second: why write a new story when the King calls me a king in His; suffer now, reign later; a people hated for doing good; the Bible is therapy; stay in His will; no glory; skill, wealth, Daniel's excellence; bow to nothing else; sow only good.

## What was measured

| what | L374 | L375 |
| --- | --- | --- |
| verses | 241 tokens filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 faults | 261 tokens filled; 0 faults |
| adult words | 1,547 | 1,293 |
| band shares (floor 0.5 / 0.6) | child 0.58, youth 0.65, teen 0.68, senior 0.79 | child 0.61, youth 0.69, teen 0.75, senior 0.89 |
| gate | first run 11 of 12 (youth share 0.59); two movements it lacked were added; 12 of 12 | 12 of 12 |

DR-0610 search: no Living Lesson teaches pain as its subject; L370 teaches false accusation and L353 Philippians 4:13. Both are named where they touch.

## Impact

What he spoke is in Learn the same day, in his order, at five reading levels, with every verse he reached for read from the corpus.

## Decision

1. `ll374-look-to-the-king-in-pain`, ORDER 374, spine: Philippians 4:11, Ecclesiastes 3:1, Psalms 139:2, 2 Corinthians 5:7, Psalms 12:6, Psalms 119:71.
2. `ll375-kings-in-his-narrative-suffer-now-reign-later`, ORDER 375, spine: Revelation 1:6, 2 Timothy 2:12, Galatians 6:7, Proverbs 16:32, Psalms 115:1, Daniel 6:3.
3. His words are rendered for meaning and never put in quotation marks (DR-0331). Slang is rendered: to be a G is to stand like a good soldier (2 Timothy 2:3; 1 Corinthians 16:13).
4. The harm done to Black people in America is stated as record (DR-0100), with his own answer beside it: Yahweh may mean it to sharpen a people, and no flesh glories.
5. No reason is given for any one death; the lesson stays where the Word stays (Deuteronomy 29:29).
6. His counsel that asset prices rise is taught as his counsel. The lesson says the Word promises no price (DR-0100, the narrow flag).
7. Asked, he answered the same day: he said stay connected and means it both ways, in his words disconnected from the world while connecting to the King's perspectives. L374 teaches it so (Romans 12:2; Colossians 3:2; John 15:5).
8. He asked that the frame be made plain for our children and every community (DR-0097): Yahweh is the Author before and outside our time (Hebrews 11:3; Colossians 1:16-17; Isaiah 46:10), so the Word is the Author speaking into the story. Both lessons carry it in every band, and L375 adds that we need us all (1 Corinthians 12:21).

## Verification

`living-lessons-ll374-look-to-the-king-in-pain.test.js` and `living-lessons-ll375-kings-in-his-narrative.test.js`: the shared gate (spine in every band, every quotation verbatim, our voice naming Yahweh, three talk-together directions per band, band shares, ladder, overlap, two parables, ten questions, no bare quotation), plus checks particular to each, the frame in every band among them. Not done: read on a phone; heard in a voice. `re-review: 2026-12-10`.
