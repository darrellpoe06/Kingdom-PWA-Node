# DR-1743: L365 — He Shall Direct Thy Paths

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll365-he-shall-direct-thy-paths.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, a McKinsey Author Talks promotional teaser of 2026-10-28, forwarded with his own note above it. Gmail thread `1a182db4c26341f0`.
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS

## Context

The teaser (documented: read in full, it is two sentences) asks whether human judgment is keeping up with AI, and says a book's answer is learning not whether to trust AI but when, and how much. Only the teaser was read; the interview and book were not (the host did not resolve from the sandbox), so nothing more is attributed to the author. His note is the spine, rendered for meaning: the Word first on these ideas, actual neuroscience, and how the Mind of Christ strategies sustain us in every kind of season, because they make the Way of Yahweh clear so paths open that were not there before He began to help.

**Placement, by INTAKE-AND-FIT:** the Mind of Christ teaching leads and the AI question is its occasion, so **Living Lessons**. **One teaching, one lesson (DR-0610):** `lesson-already-built.mjs --thread` found nothing for this thread. Related, not re-taught: L255 (DR-1094: He directs daily, Proverbs 3:5-6 inside Romans 8:28) and L6 (the Test itself). New here: measured trust in machines, the Test run on a machine's answer, AI as scaffold never substitute, and the reported brain research.

## What was measured

| what | measured |
| --- | --- |
| verses | 128 quoted spans, every one from `app/public/bible/kjv` by `fill-verses.mjs`; 0 verse faults |
| length | adult prose 1,591 words |
| band shares | child 0.54, youth 0.63, teen 0.63, senior 0.74 (first build: child 0.46, youth 0.59; each gained a taught section) |
| reading ladder | child 1.9, youth 4.4, teen 6.5, senior 9.7 |
| band overlap | worst pair 0.02 (ceiling 0.5) |
| neuroscience | seven studies, each marked **reported**: Maguire 2000, Draganski 2004, Lally 2010, Lieberman 2007, Arnsten 2009, Parasuraman and Manzey 2010, Gollwitzer and Sheeran 2006 |
| UNCHECKED | no abstract read back (pubmed.ncbi.nlm.nih.gov and www.mckinsey.com unresolvable from the sandbox), `re-review: 2026-12-15` |

## Impact

A reader surrounded by confident machines is given the Word's measure: the whole heart to Yahweh (Proverbs 3:5-6; Jeremiah 17:5, 7), tested confidence to any tool, checked in proportion to the stakes (1 Thessalonians 5:21; Proverbs 14:15). The Mind of Christ sequence becomes the check, and the reported research agrees that judgment kept in use stays strong and that preparation before a hard season holds. One lesson file and its test; no shared behavior changed.

## Decision

`ll365-he-shall-direct-thy-paths`, ORDER 365, ADDED 2026-12-01, eight movements (the anchor theme lists every reference):

1. **Whole trust has one home** (Proverbs 3:5-6; Jeremiah 17:5, 7).
2. **Prove all things** by the stakes (1 Thessalonians 5:21; Proverbs 14:15; 18:13; Acts 17:11).
3. **What the research reports about leaning**: automation bias, reported.
4. **The Test is the check** (1 Corinthians 2:16; Philippians 4:8; 2 Corinthians 10:5); AI coaches only as a scaffold.
5. **Judgment keeps pace by use** (Hebrews 5:14; Romans 12:2; Psalms 139:14), with plasticity and habit research, reported.
6. **Every kind of season** (Ecclesiastes 3:1; Philippians 4:11-13; Proverbs 22:3; Psalms 119:11; Isaiah 26:3; Philippians 4:6-7; Jeremiah 17:8; 2 Timothy 1:7), with stress, naming and if-then research, reported.
7. **Paths that were not there** (Isaiah 43:19; 30:21; Psalms 32:8; 119:105; John 16:13; James 1:5; Lamentations 3:22-23).
8. **The Lamb who leads** (John 1:29).

All five texts close with TALK ABOUT IT TOGETHER, THIS WEEK and a prayer. Two parables with invented people (a teen who checks a made-up verse; a Kenyan widow who plants half her seed). Ten quiz questions. Privacy: no personal details; only the public teaser and the thread id.

## Verification

`living-lessons-ll365-he-shall-direct-thy-paths.test.js` (12 cases): the shared gate with eight spine spans in the adult lesson and every band, every quotation verbatim, Yahweh in our voice, no bare double quotes, talk-together directions, shares, ladder and overlap, two parables and ten questions; plus three lesson cases: every study named in the lesson and in UNCHECKED with a date, the teaser-only statement, the four steps in every band. First run caught a teen band missing the parents direction and two short bands; each fixed.

`re-review: 2026-12-15`
