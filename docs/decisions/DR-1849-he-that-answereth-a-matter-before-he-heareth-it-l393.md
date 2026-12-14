# DR-1849: L393 — He That Answereth a Matter Before He Heareth It: Blame Before the Facts and the Apology That Mends

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll393-he-that-answereth-a-matter-before-he-heareth-it-blame-before.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research page lesson door; inbox row `a7df26ca-151a-4cb9-b1f1-1b302bac97eb` (research item `4853f68b-e1d2-4913-bb1b-02c747f21925`).
**Reserved:** `refs/heads/reserve/dr-1849` and `refs/heads/reserve/ll-393` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1817 (L377)

## Context

The row sent a YouTube discussion by the three hosts of the DailyRapUpCrew channel, read from machine captions fetched on the NAS and never heard by us. Its occasion: a fifteen-year-old who had come from Ghana was shot walking to school in the Bronx, and before any arrest many commentators blamed Black Americans and named bullying as the motive. After all three suspects were in custody the hosts reacted to apologies and refusals, to Black Americans being the default suspect, to unity that needed a common enemy, and to lost community around children. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` named no record for the row, and a search of `app/src/lib`, `docs/decisions` and the `claude/lesson-*` branches found no lesson on this case or video. The nearest neighbor is L377 (DR-1817, Acts 17:26 and ranking by color), which is named and not repeated. Placed in Living Lessons: a posture of the heart taught from the Word (INTAKE-AND-FIT).

## Decision

`ll393-he-that-answereth-a-matter-before-he-heareth-it-blame-before`, ORDER 393, ADDED 2026-12-09, Word first in every place:

1. **Hear first** (Proverbs 18:13, 18:17; Deuteronomy 13:14, 19:15; John 7:24; Exodus 23:1-2; James 1:19).
2. **What people believed**, with the hosts credited and rendered for meaning, never quoted.
3. **The Word judges it:** guilt is personal (Deuteronomy 24:16; James 2:9; Acts 17:26), for accused and accusers alike; a number is not a witness; grief first (Romans 12:15).
4. **The apology that mends** (Proverbs 28:13; Matthew 5:24); **forgive and keep no grudge** (Luke 17:3; Ephesians 4:32; Leviticus 19:18).
5. **Unity kept by the Spirit, not made by an enemy** (Psalms 133:1; Ephesians 4:3); **the block as family** (Deuteronomy 6:7; Proverbs 22:6).

The boy and the young men charged are not named. The commentators' crime and exoneration figures are not taught as numbers. Two invented parables (a schoolroom, an Andean market town); ten questions.

## What was measured

| what | measured |
| --- | --- |
| verses | 101 quoted spans filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.55, youth 0.63, teen 0.65, senior 0.66 (first draft child 0.49, youth 0.53, teen 0.54; taught sections added) |
| reading ladder | child 1.6, youth 4.0, teen 5.2, senior 10.1; adult 7.7 |
| band overlap | worst pair 0.03 (ceiling 0.5) |
| DOCUMENTED | news reports from NY1, Fox 5 New York and amNY, read through search results: the shooting on 2026-10-29 on the way to school and three teens charged |
| REPORTED | police ruling out bullying and describing all three as Black, only from a news clip inside the video |
| UNVERIFIED | every speaker wording (captions, not heard); the cited figures; the origins of the young men charged. `re-review: 2027-01-15` |

## Impact

Readers get a plain answer for the next fresh crime and the next wave of posts: hear first, ask for witnesses, hold each person to his own deed, grieve before arguing, apologize without a defense, forgive without a ledger, and know the children on the block by name. The rule binds every people equally, so no group is spoken of bitterly.

## Verification

`living-lessons-ll393-he-that-answereth-a-matter-before-he-heareth-it-blame-before.test.js` (9 cases on the shared gate): eight spine spans in the lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions in each place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Suites in the commit body.
