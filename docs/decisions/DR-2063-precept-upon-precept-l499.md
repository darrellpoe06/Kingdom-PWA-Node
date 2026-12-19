# DR-2063: L499 — Precept Upon Precept: the Verse Read in Its Chapter, and the Word That Interprets Itself

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; one placement line in `learn-discover-reviewed.js`; content only)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll499-precept-upon-precept-the-verse-read-in-its-chapter-and-the.js`, its own file per DR-1468), its gate test, its discovery shelf
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `99767162-a806-4611-9538-55b5242b6d5d`.
**Reserved:** `refs/heads/reserve/dr-2063` and `refs/heads/reserve/ll-499` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0210, DR-1468 / DR-1477, DR-1913, DR-2010, DR-2043 (L482), DR-2048 (L487), DR-2049 (L488)

## Context

The row held machine captions of the short opening lesson of a teaching series: an unnamed teacher asks why Black people do not know they are Israelites, answers that each generation inherits its teaching (a white Jesus, all nations saved, faith alone, the Godhead, church tradition, attributed to European men described harshly), and sets a rule: build doctrine from the Word, precept upon precept (Isaiah 28:9-10), comparing Scripture with Scripture. Per the intake's sibling note, L482, L487 and L488 (identity) and L395 (study method) are named, not re-taught; this lesson builds the method and the call to search. Bible study, so Living Lessons; shelved under Bible.

## Decision

`ll499`, ORDER 499, ADDED 2026-12-19, Word first:

1. **The proof text read in its chapter** (Isaiah 28:9-14, 28:16; 1 Corinthians 14:21; 1 Peter 2:6): in context it is Yahweh's word to scornful rulers who refused His rest, and the chapter lands on the cornerstone.
2. **The method the Word does teach** (1 Corinthians 2:13; Acts 17:11; Isaiah 34:16; 2 Peter 1:20-21; Luke 24:27; Acts 8:30-31, 8:35; Psalms 119:130).
3. **Tradition, and every teacher, weighed by the Word** (Mark 7:7-8, 7:13; Isaiah 29:13; Colossians 2:8; Galatians 1:8; Romans 3:2): no teaching stands or falls by the nation of its carrier.
4. **The doctrines named, by the Word**: every nation (Isaiah 49:6; Acts 10:35; Romans 3:29; Matthew 28:19, which also names the Father, the Son and the Holy Ghost), grace and works together (Ephesians 2:8-10; James 2:17), the Son from Judah with no portrait (Hebrews 7:14; Isaiah 53:2; John 1:29).

## What was measured

| what | measured |
| --- | --- |
| verses | about 102 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults; every anchor taught; the adult lesson quotes each reference once (DR-2010) |
| whole-Word retrieval (DR-1913), run before verses were chosen | 38 candidates; taught Isaiah 28:9, 28:10, 28:13, 1 Corinthians 2:13, Isaiah 29:13, Acts 8:35 |
| band shares | child 0.54, youth 0.65, teen 0.60, senior 0.60 (first draft 0.49 / 0.52 / 0.52 / 0.48); ladder 3.9 / 6.0 / 6.5 / 7.7 / 8.7; adult 1,701 words with quotations |
| REPORTED | the teacher's identity claim, the origin of the listed doctrines and the description of their carriers; the series beyond this opening is not in the row. `re-review: 2027-03-19` |

## Impact

Readers read every verse in its chapter, compare Scripture with Scripture, and weigh every tradition and every teacher, old or new, by the Word.

## Verification

`living-lessons-ll499-precept-upon-precept-the-verse-read-in-its-chapter-and-the.test.js` (six spine spans), plus the fourteen targeted gates (15 files, 257 tests green) and 95 pin and course files (4,043 tests green).
