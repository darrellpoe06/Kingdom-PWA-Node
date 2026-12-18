# DR-2047: L486 — Speak to My Brother: a Father's Will, Two Sons, and the Inheritance That Fadeth Not

**Date:** 2026-12-18
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; one placement line in `learn-discover-reviewed.js`; content only)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll486-speak-to-my-brother-a-fathers-will-two-sons-and-the.js`, its own file per DR-1468), its gate test, its discovery shelf
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `5aad8d20-977d-4995-aad5-f2051bec35a5` (full id supplied by the intake session).
**Reserved:** `refs/heads/reserve/dr-2047` and `refs/heads/reserve/ll-486` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0210, DR-1468 / DR-1477, DR-1913, DR-2010

## Context

The row held machine captions of an anonymous narrated online advice story: an elder son, a younger brother pressing for half the father's house on the mother's promise, a will that left the house to the elder, a ledger of lifetime gifts to the younger, and a father who had learned the younger son was not his by blood and kept loving him. A first build. The private persons are given by role only. L319 (What the Trust Could Not Keep) and L394 (The Steward Owns Nothing) are named, not re-taught. Shelved under money.

## Decision

`ll486`, ORDER 486, ADDED 2026-12-18, Word first, taught as a story, no verdict on any real person's heart:

1. **The man who asked Jesus to divide** (Luke 12:13-15).
2. **A will as a father's last word** (Proverbs 13:22; Ecclesiastes 2:18-19; Proverbs 20:21; Galatians 3:15; Hebrews 9:17; Acts 5:4): a promise made with another's property binds no heir.
3. **The two sons** (Luke 15:12-13, 15:29, 15:31-32; Genesis 27:41); **a father who raised a son as his own** (Esther 2:7; Galatians 4:7; Romans 8:15).
4. **Honor without surrender; secrets and covering** (Exodus 20:12; 1 Timothy 5:8; Proverbs 11:13; 17:9; Luke 6:42); **peace between brothers** (Proverbs 18:19; 27:10; Genesis 33:4; Matthew 5:24; Romans 12:18; Psalms 133:1); stewardship and a good name (1 Corinthians 4:2; Proverbs 22:1); the inheritance that fades not (1 Peter 1:4; Colossians 3:24; John 1:29).

## What was measured

| what | measured |
| --- | --- |
| verses | 101 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults; every anchor taught; the adult lesson quotes each reference once (DR-2010) |
| whole-Word retrieval (DR-1913), run before verses were chosen | 24 candidates; taught Esther 2:7, Genesis 27:41, Proverbs 27:10 |
| band shares | child 0.56, youth 0.63, teen 0.62, senior 0.61 (first draft 0.51 / 0.48 / 0.49 / 0.49); ladder 2.2 / 4.6 / 5.4 / 8.1 / 10.0; adult 1,763 words with quotations |
| REPORTED | every event of the story, from an anonymous forum format often retold; the legal question of lifetime gifts left to counsel. `re-review: 2027-03-18` |

## Impact

Readers can face an estate quarrel with Jesus' warning against covetousness, honor a will and a parent together, and seek peace with a brother.

## Verification

`living-lessons-ll486-speak-to-my-brother-a-fathers-will-two-sons-and-the.test.js` (six spine spans), plus the fourteen targeted gates (15 files, 257 tests green).
