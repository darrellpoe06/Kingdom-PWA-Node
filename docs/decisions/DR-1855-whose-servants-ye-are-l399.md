# DR-1855: L399 — Whose Servants Ye Are: The Sum of the Laws You Obey

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll399-whose-servants-ye-are-the-sum-of-the-laws-you-obey.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `4bd1acea-d668-4956-b555-d5c7dbdae4cd`. The home builder stopped on it at its retry ceiling; this session built it.
**Reserved:** `refs/heads/reserve/dr-1855` and `refs/heads/reserve/ll-399` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0210, DR-1468 / DR-1477

## Context

The row held one Instagram reel by the account zach.networth, which the row names as Zach Bates, and its caption: your life is the sum of the laws you obey, tagged with a kingdom mindset and obedience. No speech was heard; only the caption was read, and the tower reading was not made. This is not a church recording. One teaching, one lesson: `lesson-already-built.mjs` found only weak term matches, and a search of `app/src/lib`, `docs/decisions` and every `claude/lesson-*` branch on origin found no lesson on this caption or creator. The nearest neighbor is L36 (Fruit, Root, and the Empty House), which teaches fruit from the root; this lesson names its own ground and does not repeat it. Placed in Living Lessons: a devotional on obedience (INTAKE-AND-FIT).

## Decision

`ll399-whose-servants-ye-are-the-sum-of-the-laws-you-obey`, ORDER 399, ADDED 2026-12-09, Word first in every teaching place:

1. **Every person serves a master** (Romans 6:16-18; John 8:34, 36).
2. **What is sown is reaped; life and death are set before us** (Galatians 6:7-8; Deuteronomy 30:19; Psalm 1:2-3).
3. **The caption's belief, credited**: a life follows the rules it really keeps, said plainly as the creator's warning and a common teaching about habits.
4. **The Word, higher**: the question is whose servant, not how many laws; another law wars in our members (Romans 7:23) and only the law of the Spirit of life frees (Romans 8:2); no sum of works justifies (Galatians 2:16; Ephesians 2:8-9; Romans 6:23); obedience grows from love and a written heart (John 14:15; 1 Samuel 15:22; Jeremiah 31:33); the true sum (Ecclesiastes 12:13; Psalm 139:17).
5. **Issues, limits, openings**: men's laws (Mark 7:8; Acts 5:29); money's laws, the account being named for net worth (Matthew 6:24; Deuteronomy 8:18; Matthew 16:26); hearing without doing (James 1:22, 25; Matthew 7:24; Joshua 1:8).
6. **The obedient Son, the Lamb** (Philippians 2:8; Hebrews 5:8-9; John 1:29; Hebrews 1:8). Two invented parables (rules on a refrigerator; two brothers' fields in Ghana); ten questions.

No color marking is used, so true red stays reserved (DR-0099).

## What was measured

| what | measured |
| --- | --- |
| verses | 174 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.66, youth 0.69, teen 0.67, senior 0.80 of an 881-word adult lesson |
| reading ladder | child 1.5, youth 3.7, teen 4.7, senior 7.1 |
| band overlap | worst pair 0.05 (ceiling 0.5) |
| REPORTED (by the research row, not opened) | the reel's title, its account and the name given for it, and its caption |
| UNVERIFIED, not taught as fact | anything the clip says beyond its caption; who holds the account beyond the row's name. Trust but verify. `re-review: 2027-01-13` |

## Impact

The congregation gains a way to hear a true-sounding caption on obedience: credit what it sees, then let the Word ask whose servant we are, and carry the answer past our own record to grace and to the obedient Son.

## Verification

`living-lessons-ll399-whose-servants-ye-are-the-sum-of-the-laws-you-obey.test.js`: the shared gate with seven spine spans (Romans 6:16, Galatians 6:7, Romans 8:2, Ephesians 2:8, John 14:15, Ecclesiastes 12:13, Acts 5:29) in the adult lesson and every band; 9 of 9 green. The pre-push suites (title-in-narrative, every-anchor, american-spelling, course-band-coverage, quoted-verse-is-the-verse, the considered-thread test, and every test pinning a cited chapter): 128 files, 5,306 tests green.
