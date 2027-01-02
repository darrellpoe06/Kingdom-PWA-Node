# DR-2696: Missed days are owed until grace is given, and everybody in the home can open their record

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (the family’s own rule, seen by the family)
- **Type:** feature
**Area:** `0512`, `LessonDays.jsx`, `lesson-days.js`, the PoeTech home, Learn’s Record
**Asked for by:** Darrell, 2027-01-02, 10:49 to 10:55 AM Central.
**Changes:** DR-2655, its points 3 and 5
**Pairs with:** DR-2654 (who really reads the lessons), DR-2669 (one record per person), DR-2688 (decisions read first)

## Context

“Grace and mercy has to actually get an admitting of guilt, or they have to see it.” “You got zeros even on days that they didn’t do anything.” “Give me every type of view that makes sense. I don’t like to be locked in one view.” “I want everybody in my household to be able to see and be able to know what’s up, and for their own record.”

## What was measured

DR-2655 wrote every gap before January 1 down as grace and mercy by itself, so each child read $0 and “Perfect” with 29 and 32 days missed. Nobody had seen it and nobody had given it. The report sat at the bottom of one home, and the names there were the setup, so tapping one showed nothing.

## Decision

1. **Every day missed since the first lesson is owed** until an owner marks it. The rows written by themselves are taken back; they stay on the record as taken back.
2. **Grace and mercy wait** until the one who missed the days has seen it or said it was so, after the last day missed. An owner may say “We looked at this together.” Being paid never waits. The database holds this, not only the screen.
3. **A missed day always says what it cost,** also after it is forgiven. “Perfect” is only for no day missed.
4. **It lives in Learn, under Record.** The numbers stay on top of the home and of Learn, and a name there opens that record.
5. **Six ways to look:** calendar, by week, by month, every day, money, and the lessons behind each day; and everybody side by side.
6. **Everybody in the home has a record.** Nobody is charged but those an owner chose. Which lessons a grown-up read is shown to them and to an owner or admin.

## Impact

Any family that uses it. Nothing is sent to anybody. Marks a person made are kept as they are.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech home (both kinds), the Lessons tab, the top of Learn, Learn’s Record | done |
| Every person | The children, the owner, an admin, a grown-up not charged, somebody outside the family | done |
| Every road in | A name on the home or in Learn, the Record tab, the Lessons tab | done |
| What was already there | Marking a day or an amount, taking it back, the setup | kept |
| What could be lost | The full report at the bottom of the home moved to Record, as asked | done |
| When it fails | It says it could not be read or was not saved | done |
| Who watches it | `0497` and `0512` smokes, `a-lesson-every-day.test.jsx` | done |
| Signed in as them | Each child, and Darrell, on a real phone | open; re-review: 2027-01-04 |
| Not in the app yet | A word to a child in the evening when today’s lesson is not done | open; re-review: 2027-01-08 |

## Verification

Both smokes on a full database: as the owner, a child, and another family, with grace refused before it was seen. The tests. A phone-width look at each view.
