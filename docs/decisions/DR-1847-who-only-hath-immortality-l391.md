# DR-1847: L391 — Who Only Hath Immortality: Where a Prophecy Chart Came From and What the Text Says

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll391-who-only-hath-immortality-where-a-prophecy-chart-came-from.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, a video link sent through the Research page lesson door; the home builder stopped on it at its retry ceiling. Row `becabb87-4fa6-41a6-8989-7a8941ee27e8` (research item `2ae882eb-5e45-4286-ad81-25c80763abe4`).
**Reserved:** `refs/heads/reserve/dr-1847` and `refs/heads/reserve/ll-391` on origin, before a word was written.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1689

## Context

The material is the NAS-fetched machine captions of a video (no timestamps): clips of a popular preacher teaching a premillennial dispensational chart (secret rapture, seven-year tribulation, millennium reigned from Jerusalem) and telling his son that every human was made an eternal being because of the image, cut against a video maker who answers with verses, with the chart's history, and with ridicule. Not a church recording; no bishop is named. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` names no record for the row, and no lesson, record or open `claude/lesson-*` branch carries the video or row. Nearest neighbor: L23 The Blessed Hope (`ll23-the-blessed-hope`), which already names the millennial views and teaches what every camp is commanded alike; it is named in the adult text and not redone. New here: where the chart came from, the number added to Matthew 24:22, and whether man is born immortal. Placed in Living Lessons (INTAKE-AND-FIT: devotional).

## Decision

`ll391-who-only-hath-immortality-where-a-prophecy-chart-came-from`, ORDER 391, ADDED 2026-12-09, Word first in every teaching place:

1. **Immortality is His** (1 Timothy 6:15-16) and is given: brought to light (2 Timothy 1:10), sought (Romans 2:7), put on at the last trump (1 Corinthians 15:52-53). Genesis 1:27, 2:7, 3:19, 3:22 tie living for ever to the tree and the Giver, not the image as such; Romans 6:23, John 3:16.
2. **No one vanishes**, taught in the Word's own words and no system past them: John 5:28-29, Daniel 12:2, Matthew 25:46, Revelation 20:14, 2 Thessalonians 1:9, Hebrews 9:27.
3. **What people believe, with credit**: Darby, Scofield, Chafer, Lindsey, LaHaye and Jenkins, and the honest reasons people hold the chart. A teaching's age is not its verdict.
4. **The Word judges**: no number in Matthew 24:21-22; the seven years is an inference from Daniel 9:27, held humbly and never preached as a quote (Proverbs 30:6); reports of His location (Matthew 24:23-27); no date (Matthew 24:36; Acts 1:7). Where each man is right is said: the preacher on the resurrection of all and on urgency (Hebrews 4:16; 2 Corinthians 6:2), the critic on 1 Timothy 6:16.
5. **Issues and openings**: a note beside the text read as the text (Colossians 2:8); test the Berean way (Acts 17:11; 1 John 4:1; Proverbs 18:13, 18:17); correct without scorn (2 Timothy 2:24-25; Galatians 6:1; Ephesians 4:15); comfort (Titus 2:13; 1 Thessalonians 4:18); the Lamb and Love (John 1:29; Hebrews 1:8; Colossians 1:17; 1 Corinthians 13:2).

Two invented parables: a grandmother's margin note read as the recipe (light), and an Ethiopian copyist's margin comment restored in meekness (solemn). Ten questions. The preacher is not named: his name came only from machine captions, and the critic's charges against him are not repeated.

## What was measured

| what | measured |
| --- | --- |
| verses | 179 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| length | adult lesson 1,186 own words; bands 631 / 711 / 729 / 881 (shares 0.53 / 0.60 / 0.61 / 0.74) |
| reading ladder | child 1.7, youth 4.4, teen 5.0, senior 6.7; worst band overlap 0.05 (ceiling 0.5) |
| history checked | en.wikipedia.org pages for Darby (1800-1882, Church of Ireland, father of modern dispensationalism, pretribulation rapture spread in the 1830s), Scofield (1843-1921; Oxford 1909, revised 1917), Chafer (co-founded DTS 1924 as Evangelical Theological College), The Late Great Planet Earth (1970), Left Behind (1995-2007). Tier: REPORTED |
| what checking changed | the video dated dispensationalism's development to about 1830; the reference pages tie the 1830s to the rapture teaching, so the lesson says that. Chafer is taught as co-founder, not founder |
| NOT VERIFIED | britannica.com and dts.edu did not resolve from the sandbox; no primary record read for any date; the Catholic Answers page shown on screen not read; the clips' voices not heard. `re-review: 2027-01-20` |

## Impact

The congregation gains a lesson that answers a loud online quarrel from the text: immortality as His gift, the resurrection of all kept whole, a number refused where the verse gives none, a chart's history told with credit, and correction done in meekness.

## Verification

`living-lessons-ll391-who-only-hath-immortality-where-a-prophecy-chart-came-from.test.js` (16 cases): the shared gate with seven spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Particular: 1 Timothy 6:16 before the video in every place; 1 Corinthians 15:53 and John 5:28 together in every place; the seven years named an inference; the history reported; no preacher named and no link; L23 named; `processLanguage()` empty.
