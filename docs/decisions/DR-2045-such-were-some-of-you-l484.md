# DR-2045: L484 — Such Were Some of You: the Cycle Broken and the Child Covered

**Date:** 2026-12-18
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; one placement line in `learn-discover-reviewed.js`; content only)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll484-such-were-some-of-you-the-cycle-broken-and-the-child-covered.js`, its own file per DR-1468), its gate test, its discovery shelf
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `47c0022a-50c5-4b81-b749-af3c8054464e`.
**Reserved:** `refs/heads/reserve/dr-2045` and `refs/heads/reserve/ll-484` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0210, DR-1468 / DR-1477, DR-1913, DR-2010

## Context

The row held machine captions of a public testimony podcast: a woman from Brooklyn, abused as a small child, tells of promiscuity, eight abortions, drug running and prostitution, her coming to Jesus, a ninth pregnancy kept, and how she guards her son. A rebuild: #3257 (L474) closed because two listed anchors (Acts 2:47; Psalms 139:13) were never taught. L74 (another woman's testimony and the blood that bought her back) is named, not re-taught. She is not named in the reader's text. Shelved under parenting.

## Decision

`ll484`, ORDER 484, ADDED 2026-12-18, Word first, every band age-right:

1. **Washed and made new** (1 Corinthians 6:11; Psalms 11:3; 2 Corinthians 5:17; Isaiah 43:18-19).
2. **The family line** (Exodus 20:5-6; Ezekiel 18:20; Galatians 3:13), and harm to a child named plainly as the abuser's sin (Matthew 18:6; Psalms 27:10; 34:18). Her readings of spirits in the bloodline are taught only through these verses.
3. **The body, the many forgiven, the unborn** (1 Corinthians 6:18-20; Luke 7:47-48; John 8:11; Joshua 6:25; Matthew 21:31; Psalms 139:13; Isaiah 1:18; 1 John 1:9; Romans 8:1).
4. **Love that releases, strength in weakness, the fast and the child** (1 Corinthians 13:4-5, KJV charity; Galatians 5:23; 2 Corinthians 12:9; 1 Peter 5:7; Isaiah 58:6; Proverbs 22:6; Psalms 23:1, 23:4, 23:6; 1 John 1:7; Revelation 12:11; Romans 10:9-10; Ephesians 5:8).

Every verse she quoted from memory is quoted from the KJV.

## What was measured

| what | measured |
| --- | --- |
| verses | 102 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults; every anchor taught; the adult lesson quotes each reference once (DR-2010) |
| whole-Word retrieval (DR-1913), run before verses were chosen | 24 candidates; taught Joshua 6:25 |
| band shares | child 0.54, youth 0.61, teen 0.62, senior 0.61 (first draft 0.50 / 0.48 / 0.50 / 0.52); ladder 1.9 / 4.3 / 4.9 / 7.1 / 8.4; adult 1,814 words with quotations |
| age | the child band carries it was never your fault, tell a safe grown-up, and Jesus makes new, with no screened adult content (age-appropriateness gate green) |
| REPORTED | her life events, the voice at the clinic, the fast and the dream: a personal testimony. `re-review: 2027-03-18` |

## Impact

Readers learn that a family cycle can end in one person given to Jesus, that a child is never to blame for harm done to them, and that no past is beyond His washing.

## Verification

`living-lessons-ll484-such-were-some-of-you-the-cycle-broken-and-the-child-covered.test.js` (six spine spans), plus the fourteen targeted gates (15 files, 257 tests green).
