# DR-1895: L402 — I Was Sick and Ye Visited Me: Hoffman's Numbers, Health Care, and the Neighbor

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll402-i-was-sick-and-ye-visited-me-hoffmans-numbers-health-care.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `7e8441f1-062b-4027-b76f-457d8a84c2bb`.
**Reserved:** `refs/heads/reserve/dr-1895` and `refs/heads/reserve/ll-402` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-1468 / DR-1477, DR-1894, DR-1848 (L392), DR-1849 (L393)

## Context

The row held machine captions of a public compilation of short clips (YouTube `RaEG_h9qCEw`), read, not heard. Its longest thread: an author on a commentary show saying nearly all of why the nation never guaranteed health care is racism, traced to an 1896 insurance statistician, with Medicare's twenty percent share as a tool to keep Black patients away. Other clips (low expectations for Black boys, a juror tried in the press, white silence) sit on L392 and L393 and are named, not re-taught. No record or lesson named the row (`lesson-row-shipped-sweep`), and no `claude/lesson-*` branch held it. Placed in Living Lessons: care of the neighbor, taught from the Word (INTAKE-AND-FIT).

## Decision

`ll402`, ORDER 402, ADDED 2026-12-15, Word first in every place, written to DR-1894:

1. **Jesus counts the sick as Himself** (Matthew 25:36, 25:40; 4:23; 9:36); the Samaritan (Luke 10:33-34, 10:37); one blood (Acts 17:26).
2. **The earliest record, plainly**: Hoffman's 1896 book and Kelly Miller's 1897 answer; the false balance (Proverbs 11:1; 20:10); deliver the dying (Proverbs 24:11-12; Exodus 23:2; Luke 15:4); the people still here (Psalms 118:17).
3. **1966**: Medicare paid only hospitals that desegregated.
4. **Contested points named once** under Proverbs 18:17: nearly all from racism; the coinsurance purpose; the slave-state count; socialism. None moves the Word.
5. **What the Word asks** (Leviticus 19:15; Proverbs 31:8-9; 14:31; James 2:16; 1 John 3:18; Galatians 6:10) and the close on the Healer (Psalms 103:3; Isaiah 53:5; Ephesians 2:14).

## What was measured

| what | measured |
| --- | --- |
| verses | 110 quoted spans filled by `fill-verses.mjs`; 0 verse faults |
| band shares | child 0.55, youth 0.63, teen 0.61, senior 0.66 (first draft youth 0.56, teen 0.53) |
| ladder / overlap | child 1.8, youth 4.3, teen 6.0, senior 11.3; worst pair 0.04 |
| DOCUMENTED | Hoffman 1896 and Miller 1897; the 1966 Title VI certification; KFF's ten non-expansion states (three never slave states) |
| REPORTED | Quadagno on Southern resistance to integrated hospitals; Operation Coffee Cup; half of elders uninsured before Medicare |
| UNVERIFIED, not taught as fact | the coinsurance purpose; a 1965 senator quoting Hoffman; nearly one hundred percent; the speaker's name. `re-review: 2027-03-15` |

What the checking changed: the slave-state claim failed by three states, and the record shows Medicare opening the hospitals the clip says it was built to close.

## Impact

A reader meets a real wrong told from its earliest record, the stretched claims named once, and a plain charge for the week: visit the sick, carry the forms, pray for every people.

## Verification

`living-lessons-ll402-i-was-sick-and-ye-visited-me-hoffmans-numbers-health-care.test.js` (9 cases, six spine spans), plus title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage and research-integrity. Suites in the commit body.
