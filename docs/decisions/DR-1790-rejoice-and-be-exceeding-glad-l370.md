# DR-1790: L370 — Rejoice and Be Exceeding Glad, When You Are Falsely Accused at Work

**Date:** 2026-12-07
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll370-rejoice-and-be-exceeding-glad-when-you-are-falsely-accused.js`, its own file per DR-1468), its gate test
**Forwarded by:** Darrell, a personal thread with one line above it naming the lesson. Gmail thread `1a2325f8eaaf1994`.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-1468 / DR-1477, DR-0076, DR-0098, DR-0100, DR-0210, DR-0331

## Context

The forward is personal, so it is taught generically: no employer, place, title, system, name or date appears in the lesson or here. His line above it, rendered for meaning: a lesson on Yahweh's children persecuted for His purposes, and the command to rejoice and be exceeding glad. The account, as the intake session summarized it: a believer carried a three-person room alone under written orders to put it first, asked for help, warned he could not do both jobs, was praised in review, and was then handed a letter faulting the very work he was told to put second; he wrote a truthful timeline, offered evidence, and declined to sign.

One teaching, one lesson: `lesson-already-built.mjs --thread 1a2325f8eaaf1994` found nothing, and no lesson anchors on Matthew 5:10-12 or on false accusation at work. L352 quotes Matthew 5:11-12 in passing inside a sermon; L325, L330 and L333 use Genesis 50:20, and L336 and L346 use 1 Peter 2:23, each for its own teaching. Named, not re-taught.

## What was measured

| what | measured |
| --- | --- |
| verses | 123 tokens filled by `fill-verses.mjs` from `app/public/bible/kjv`, 39 distinct references; 0 verse faults; 0 double-quoted spans without a reference |
| length | adult lesson 1,381 words of our prose |
| band shares | child 0.57, youth 0.66, teen 0.65, senior 0.64 (first draft: youth 0.58, teen 0.56, senior 0.56; each gained a taught paragraph) |
| reading ladder | child 2.3, youth 4.3, teen 7.1, senior 8.1; adult 8.7 |
| band overlap | worst pair 0.04 (ceiling 0.5) |
| source, tiered | documented (in the thread as summarized): the written priority orders, the requests for help, the review, the letter, the reply. Reported: the motive (retaliation) is the sender's own reading, printed as his. Unverified: the thread itself was not read by this session; `UNCHECKED` names it |

## Impact

The injustice is stated plainly (DR-0100): the letter blamed a man for obeying written orders. The Word answers it, first: Matthew 5:10-12 and 1 Peter 2:20 (the blessing is on the false charge, so check yourself first); Joseph lied about at work and raised (Genesis 39:3-4, 39:20-21, 40:15, 50:20; Romans 8:28); Daniel 6:4. Not revenge (1 Peter 2:19-23; Romans 12:17-21; Matthew 5:44), not silence: a truthful record (John 18:23; Acts 24:13; Exodus 23:1; Job 27:5-6; 1 Peter 3:15-16). Then joy as a command (Acts 5:41; Acts 16:25; 1 Peter 4:12-14; Hebrews 12:2) and work as unto Him (Colossians 3:23-24; Psalms 37:5-7). Two parables with invented people: a light one in a bakery, a solemn one at a tea cooperative.

## Decision

`ll370-rejoice-and-be-exceeding-glad-when-you-are-falsely-accused`, ORDER 370, ADDED 2026-12-07. Placement: a devotional on the workplace, so Living Lessons (INTAKE-AND-FIT). Seven spine spans in the adult lesson and every band: Matthew 5:10, 5:11, 5:12, Genesis 50:20, Romans 8:28, 1 Peter 2:23, John 18:23. `re-review: 2027-01-07` — read the forwarded thread against the account as printed.

## Verification

`living-lessons-ll370-rejoice-and-be-exceeding-glad-when-you-are-falsely-accused.test.js`: the shared gate (DR-1477), 9 cases green. It caught LORD in a section heading, a teen band whose parent line said teens (not children), and three short bands in the first draft. Also green before push: title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage, record-length and one-thread-one-record guards, a-record-that-considered-a-thread.
