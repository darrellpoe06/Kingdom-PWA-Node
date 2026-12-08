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
| verses | 223 tokens filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 faults | 247 tokens filled; 0 faults |
| adult words | 1,411 | 1,209 |
| band shares (floor 0.5 / 0.6) | child 0.56, youth 0.67, teen 0.69, senior 0.82 | child 0.59, youth 0.67, teen 0.75, senior 0.90 |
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
7. One phrase in the first recording reads two ways, stay disconnected or stay connected. L374 teaches both halves: loosed from what pulls a reader off Him, joined to Him (John 15:5). Open for him to say which he meant.

## Verification

`living-lessons-ll374-look-to-the-king-in-pain.test.js` and `living-lessons-ll375-kings-in-his-narrative.test.js`: the shared gate (spine in every band, every quotation verbatim, our voice naming Yahweh, three talk-together directions per band, band shares, ladder, overlap, two parables, ten questions, no bare quotation), plus four checks particular to each. Not done: read on a phone; heard in a voice. `re-review: 2026-12-10`.
