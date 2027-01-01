# DR-2654: Who really reads the lessons: the time, how far, and what it adds up to

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0496, one page of a person’s record, every lesson keeps its time)
- **Type:** feature
**Area:** `0496-how-long-a-lesson-was-really-read.sql`, `app/src/lib/reading-clock.js`, `reading-report.js`, `LessonsReport.jsx`, `WhatTheyDid.jsx`, `LessonsWalked.jsx`, `kids/KidsReader.jsx`, `kids/KidsAdventure.jsx`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 12:23 to 12:26 PM Central, with a picture of the page.
**Pairs with:** DR-0754, DR-0844, DR-1386, DR-1396, DR-1417, DR-2399, DR-2536

## Context

He wants to know whether his children, and everybody, really read the lessons or go to the answers: how long it took, and some true judgment of it. The page listed "Mastered (100%, 10 attempts)", showed 12 of 26 lessons, had nothing to sort by, and its "Church · 31" said nothing about what was done.

## What was measured

- No time on a lesson was ever kept.
- How a test was taken (how much was read first, how fast) has been kept since 2026-11 (DR-1386), and this page never showed it.
- For children it was never kept at all: 13 lessons tested or read at the child level in 30 days, none with it, against 108 of 130 at the adult level. The Kids Zone did not send it.
- One button pressed seven times was counted as seven attempts.

## Decision

1. **Time is kept from now on,** per person, per lesson, per day: while the lesson is on the screen and being read aloud, touched or scrolled in the last 90 seconds. A phone left open stops counting. Nothing typed or touched is kept. The house refuses more time than really passed.
2. **A page counts as met** after as long as its words take at the fastest pace we credit (600 a minute, DR-1386). Tapping Next, Next, Next meets nothing.
3. **The time comes first on every lesson,** beside how long its words take. Then a plain word: read it through, read part, went to the answers, opened it, too fast to have read it, or not measured. What was not recorded is said, never guessed.
4. **A fast reader is a fast reader** (Darrell, 1:12 PM). Only a pace nobody reads at, over 600 words a minute, is called too fast. And "why would you not take the test right away": a lesson read in full and every answer right is understood, however fast and however soon. That takes the speed and one-minute rules out of DR-1417.
5. **The Kids Zone now sends** how much was read and how fast each test was answered. The same score again within ten seconds is one try.
6. **The whole report is on the screen:** every lesson, figures to tap, ten sorts, and picks by reading, test, course and level.
7. **What they did each time they came:** when, at least how long, what they read, and each test. A tapped count shows those times.
8. Who may see it does not change: a person their own, and the lesson governor everybody’s. The privacy page says it.

## Impact

A parent can see in one look which lessons were read and which were only answered.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | A person’s record, and every lesson in Learn and the Kids Zone | done |
| Every person | A reader, a parent, the lesson governor | done |
| Not in the app yet | A child sees their own minutes, said as encouragement | open; re-review: 2027-01-08 |
| Not in the app yet | Storybooks and games keep their time too | open; re-review: 2027-01-08 |
| Not in the app yet | A parent who is not the lesson governor sees only their own child | open; re-review: 2027-01-08 |
| Not in the app yet | The class record in Learn shows the same words | open; re-review: 2027-01-05 |
| What was already there | Every score and every try | kept |
| What could be lost | Nothing: older lessons keep what they have and say the time was not kept | done |
| Every road in | The Lesson view, the older course page, the Kids Zone, Teens | done |
| When it fails | A miss is kept and sent with the next; the page says what could not be read | done |
| Who watches it | The 0496 smoke and `who-really-reads.test.jsx` | done |
| Signed in as them | Darrell, on his daughter’s record after her next lesson | open; re-review: 2027-01-03 |

## Verification

`0496-how-long-a-lesson-was-really-read-smoke.sql` as a reader, another reader, the lesson governor and a stranger. `who-really-reads.test.jsx` replays the real pattern and a phone left on a table.
