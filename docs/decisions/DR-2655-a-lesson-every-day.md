# DR-2655: A lesson every day, what is owed, and the grace and mercy that was given

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (the family’s own rule, seen by the family)
- **Type:** feature
**Area:** `0497`, `LessonDays.jsx`, `lesson-days.js`, the PoeTech home, Learn
**Asked for by:** Darrell, 2027-01-01, 1:25, 1:29 and 1:30 PM Central.
**Changed by:** DR-2696 (points 3 and 5)
**Pairs with:** DR-2654 (who really reads the lessons), DR-2269 (games are play, not lessons)

## Context

“$5 for every day that one of my children does not do a lesson on that particular day. Keep track and quantify the totals and keep them somewhere where we can all see them.” “There’ll be a total each day, and that total will just constantly stay there. And then we can say whether the debt was paid, or if there was grace given, or if there was mercy given.” “This ain’t starting today. Go back for the whole history.”

## What was measured

Each child’s first lesson, every lesson’s day and every missed day since are on the live record. A phone the family shared had copied a grown-up’s lessons into one child’s account up to mid November, so the count starts at the first lesson that is only that child’s, and the few doubtful days after it count for the child.

## Decision

1. **It starts at each child’s first lesson.** Nobody sets anything.
2. **A day counts** when a lesson is read through or its test is taken that day, in Chicago. Games and storybooks do not count. Today is not counted until it is over.
3. **The gaps before today are written down as grace and mercy,** a row for each day, so the record shows what was missed and what was given.
4. **From today on a missed day is owed** until it is marked paid, grace or mercy, by the day or by an amount. A mistake can be taken back.
5. **Everybody in the family sees all of it:** the balance first, this week, this month, every day, and the total at the end of each day. $0 says perfect. Only the owner or an admin marks anything.

## Impact

The family: two children, both parents. Nobody outside it sees any of it, and no name is in this record.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech home (both kinds), the Lessons tab, and the top of Learn | done |
| Every person | The children, the owner, an admin, somebody outside the family | done |
| Not in the app yet | A word to a child in the evening when today’s lesson is not done yet | open; re-review: 2027-01-08 |
| What was already there | The lessons’ own reports | kept |
| What could be lost | A day done on a phone with no signal counts on the day it was done | done |
| Every road in | The home, the tab, Learn | done |
| When it fails | It says it could not be read, and never shows $0 for that | done |
| Who watches it | `0497` smoke, `a-lesson-every-day.test.jsx` | done |
| Signed in as them | open: each child, and Darrell | open; re-review: 2027-01-02 |

## Verification

The smoke on a full database as the owner, a child with a home of their own, and another family; the tests; a phone-width look.
