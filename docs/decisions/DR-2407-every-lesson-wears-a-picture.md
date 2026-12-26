# DR-2407 — Every lesson wears a picture

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (08:01 CT: "We also don't have a cover for each lesson can we do that too?")
- **Extends:** DR-1686, DR-1683, DR-2032; corrects DR-2398

## Context

Some lessons in a course had a picture and some had a colored card.

## What was measured

- 1,187 lessons. 859 have a cover of their own and 328 do not: 223 are Living Lessons, 52 are Prophetic Voices, 43 are Sovereign AI, 10 are in six other courses.
- The covers in hand were made with a paid service at about six cents each.
- DR-2398 said new ones would be free on the church's tower once it is on. That was wrong: the free maker is designed, and its probe failed all five times.

## Impact

Every reader. No money is spent.

## Decision

1. A lesson with no cover of its own is lent one from its own course. 273 are lent today.
2. The count of own covers does not change. A lent picture is never counted as a lesson's own.
3. A lesson about a named person is never lent someone else's face. 55 keep their department's art. Bishop Gwin's lessons keep his portrait (DR-2032).

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| 273 lessons have no cover of their own | Darrell | open: his yes to a figure, about 17 dollars, before any is bought; re-review: 2027-01-07 |
| A free picture maker on the church's tower | agent | open: find why the probe fails; re-review: 2027-01-14 |

## Verification

`every-lesson-wears-a-picture.test.js` prints the counts above on every run.
