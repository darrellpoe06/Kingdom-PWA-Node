# DR-1837: L382 — Hatred Is Expensive: Haman's Ten Thousand Talents, the Drained Pool, and the Table Where Everyone Eats

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll382-hatred-is-expensive-hamans-ten-thousand-talents-the-drained.js`, its own file per DR-1468), its gate test
**Sent in by:** the app's Research lesson door; inbox row `e1aff195-0fca-4184-a6d3-bef84c13108c`, research item `14f83e29-20c0-4efe-bc4c-08e3fce09ded`. The home builder stopped on it at its retry ceiling.
**Reserved:** `refs/heads/reserve/dr-1837` and `refs/heads/reserve/ll-382` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1817 (L377), DR-1493 (L315), DR-0407 (World Issues: college and the 1965 act)

## Context

The row carried a machine-caption transcript (no timestamps) of a video stitched from many short clips by mostly unnamed speakers and a narrator. Rendered for meaning: racism is expensive for everyone; pools, parks, college and health care were closed or starved rather than shared; the bill now reaches every family. Some speakers go further: every trouble boils back to racism, and contempt for a whole race, with a refusal ever to forgive. Nothing in it is quoted. The swept ground (DR-0610): L315 and L377 teach one blood and the law that ranked by color; DR-0407 tests the college claim. What is new here is the cost of hatred to the hater and the house, and the answer in kind refused, so only that is built.

## Decision

`ll382-hatred-is-expensive-hamans-ten-thousand-talents-the-drained`, ORDER 382, ADDED 2026-12-09, Living Lessons (devotional placement per INTAKE-AND-FIT), Word first in every teaching place:

1. **Hatred has a price** (Esther 3:6, 3:9, 5:13, 7:10; Proverbs 26:27): anger at one man widened to a people, paid for, never satisfied, ended on its own gallows; sold to the king as a matter of profit (Esther 3:8), set beside the true ledger (Proverbs 14:31; Isaiah 58:7; Matthew 7:12).
2. **The house that devours itself** (Galatians 5:15; James 2:9; 1 John 3:15; Acts 17:26).
3. **What people believe, credited**: Heather McGhee's The Sum of Us (drained-pool politics); Jonathan Metzl's Dying of Whiteness as one speaker names it; the line credited to Lyndon Johnson, through Bill Moyers's recollection.
4. **The record, tiered** (DR-0100): Montgomery's parks closed January 1, 1959 (Gilmore, 1974) and Jackson's pools in 1963 (Palmer v. Thompson, 1971), stated plainly; the college motive claim and the die-off health care claim named as not established.
5. **The Word judges the overreach and the answer in kind**: James 4:1, 1 Timothy 6:10, Galatians 6:5; Ezekiel 18:20, Ephesians 4:31, Matthew 6:15, Romans 12:19.
6. **The opportunity**: Proverbs 11:24-25, Jeremiah 29:7, Proverbs 15:17, Romans 12:21; the cross (John 1:29; Ephesians 2:14).

No politician of today and no creator is named; no color marking is used, so true red stays reserved (DR-0099).

**Build chunk (2026-12-14):** with L382 the shared `living-lessons` chunk measured 24.02 MiB, over the 24 MiB guard (DR-0595). `app/vite.config.js` now routes the per-file lessons (`living-lessons/ll*.js`) to their own `living-lessons-files` chunk; the loader stays in `living-lessons`. Load order is unchanged: every static chunk is still modulepreloaded.

## What was measured

| what | measured |
| --- | --- |
| verses | 108 referenced quotations, filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.51, youth 0.63, teen 0.63, senior 0.62 of the adult lesson's 1,102 prose words (first build youth 0.54, teen 0.55) |
| reader length | adult 1,557 words with quotations (first build 1,363, under the 1,500 floor; the Esther 3:8 section was added) |
| reading ladder | child 0.8, youth 4.0, teen 5.7, senior 8.8 |
| band overlap | worst pair 0.05 |
| DOCUMENTED | the Montgomery closing, from the Fifth Circuit opinion (277 F.2d 364) and the Encyclopedia of Alabama entry on Gilmore |
| REPORTED | Jackson's pools and Palmer v. Thompson (news reports of McGhee's book; opinion not read back); the Johnson line (Moyers's memory, no recording); historians on race and national health insurance |
| UNVERIFIED, not taught as fact | college costs raised to keep Black students out; care withheld so a people would die off; the video heard only as machine captions |

## Impact

Families get a plain answer to a loud claim: the true cost of partiality is stated and dated, the Word names its root deeper than any one sin, and contempt aimed back at a whole people is refused as Haman's own method. Trust but verify: the video was a lead, never the citation. re-review: 2026-12-23 (read Palmer v. Thompson itself).

## Verification

`living-lessons-ll382-hatred-is-expensive-hamans-ten-thousand-talents-the-drained.test.js` (15 cases): the shared gate with seven spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables and ten questions; then Esther before the record, the closings dated, the unverified claims never asserted, Ezekiel 18:20 against contempt, no speaker quoted or politician named, and the neighbors named.
