# DR-2042: L481 — Ye Shall Know Them by Their Fruits: Auditing the Source Code by the Word

**Date:** 2026-12-18
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; one placement line in `learn-discover-reviewed.js`; content only)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll481-ye-shall-know-them-by-their-fruits-auditing-the-source-code.js`, its own file per DR-1468), its gate test, its discovery shelf
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `41b1f235-a51e-4f0a-a933-20f0228f2058`.
**Reserved:** `refs/heads/reserve/dr-2042` and `refs/heads/reserve/ll-481` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0210, DR-1468 / DR-1477, DR-1913, DR-2010, DR-1976 (L438)

## Context

The row held a six-week course document Darrell typed, from a notebook archive, titled Auditing the Source Code: ground rules, four marks of character, a four-step audit, six weekly sessions with their own history, economics and media claims, and a closing self-audit. A rebuild: the home builder's first version (#3224, L448) closed because three points repeated one heading and the same four verses in every band. L396 (The Ear Trieth Words) and L438 (Reading Scripture Without Bias, another row from this document) are named, not re-taught. Placed in Living Lessons, shelved under bible.

## Decision

`ll481`, ORDER 481, ADDED 2026-12-18, Word first, each point taught once:

1. **The fruit test** (Matthew 7:15-18, 7:20) and **four ground rules**: audit systems, honor people (Ephesians 6:12); mark the unproven (Deuteronomy 19:15); refuse erasure and supremacy (Revelation 7:9); listen, then truth in love (James 1:19; Proverbs 18:13; Ephesians 4:15).
2. **Four marks**: money (Proverbs 22:7; 1 Timothy 6:10; Matthew 6:24, 6:33), guile (John 1:47; Micah 3:11; Proverbs 4:23), harm (Romans 13:10; Matthew 25:40), fruit (Galatians 5:22-23).
3. **Four steps** (Isaiah 8:20; Proverbs 18:17; 14:15; Genesis 3:1; 2 Corinthians 11:3; Isaiah 5:20), shown once on the Ham teaching (Genesis 9:25; Acts 17:26).
4. **The mirror** (Matthew 7:3; 2 Corinthians 13:5; Lamentations 3:40; Psalms 139:23-24; Luke 6:45), **the Bereans** (Acts 17:11; 1 Thessalonians 5:21; 1 John 4:1; Romans 10:17), and the Word made flesh (John 1:14, 1:29; Romans 8:1).

The six weeks are named; their particular claims stay the document's own.

## What was measured

| what | measured |
| --- | --- |
| verses | 101 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults; the adult lesson quotes each reference once (DR-2010) |
| whole-Word retrieval (DR-1913), run before verses were chosen | taught 2 Corinthians 11:3, Acts 17:11, 1 John 4:1, Luke 6:45, Ephesians 4:15 beside the document's own verses |
| band shares | child 0.52, youth 0.62, teen 0.67, senior 0.62 (first draft 0.48 / 0.55 / 0.54 / 0.62); ladder 1.5 / 3.6 / 4.5 / 7.9 / 9.8; adult 1,880 words with quotations |
| DOCUMENTED | the curse-of-Ham teaching was used to defend slavery and segregation; Genesis 9:25 names Canaan |
| REPORTED | the document's week-by-week claims and a publisher's letter of regret, not carried as fact. `re-review: 2027-03-18` |

## Impact

Readers get one method for testing any claim: the source, the cross-check, the frame, and the fruit. They run it on themselves first.

## Verification

`living-lessons-ll481-ye-shall-know-them-by-their-fruits-auditing-the-source-code.test.js` (seven spine spans), plus the fourteen targeted gates (15 files, 257 tests green) and the chapter-citing test files.
