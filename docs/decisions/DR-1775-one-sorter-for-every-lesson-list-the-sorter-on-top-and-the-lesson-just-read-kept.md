# DR-1775: One sorter for every lesson list, the sorter on top, and the lesson just read kept

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (Learn lists, shelves and their tests; the kept picks stay on the reader's own device)
**Type:** fix
**Area:** `app/src/lib/lesson-order.js`, `app/src/lib/learn-resume.js`, `app/src/components/learn-studio/LessonsInOrder.jsx`, `app/src/components/learn-studio/CourseLessonsView.jsx`, `app/src/components/LessonContinue.jsx`, `app/src/components/ChurchLearn.jsx`, `app/src/components/institute/InstituteStudio.jsx`, `app/src/components/learn-discover/LearnDiscover.jsx`, `app/src/lib/learn-discover-categories.js`, `app/src/lib/learn-discover-reviewed.js`
**Sent in by:** Darrell, 2026-12-01: "Just read Darby and can't find it unless I search?!" · "It's not annoying historical events etc?!" · "Sorter is undermining users" · "Over all lists?!" · "Make them one comprehensive sorter that works well!!!" · "We already had a sequence for this!!!" · "DRs too review them and make it the best!!!" · "The sorter is still at the bottom of the pages?!... Why would it ever?! Fix that!"
**Supersedes:** DR-1772 (never merged); DR-1686's placement of the pickers after the pictures
**Pairs with:** DR-1746 (the same sorter-on-top rule, landed on main for the Learn home list), DR-0626, DR-0686, DR-0687, DR-0603, DR-1251, DR-0076

## Context

Darrell read a Pastor Darby lesson to the end and could find it again only through search. He named the sorter as the cause, asked for one comprehensive sorter that works well, noted the existing sequence, and reported the sorter sitting at the bottom of the page.

## What was measured (an inventory of 24 lesson lists, 2026-12-01)

- **Three sorters for one job.** `orderLessons` in `lesson-order.js` (the classic page and the in-lesson sequence, DR-0626), `orderedLessons` in `LessonsInOrder.jsx`, and a near-copy `orderCourseItems` in `CourseLessonsView.jsx`. They used different keys (`number/title` against `order/az`). The two studio copies made "Newest first" by reversing the array, which is not newest: L61 is written before L60.
- **Two kept-order stores.** DR-1772 added `ls-view:lesson-order` beside the existing per-course `poetech.learn.lessonOrder.v1`.
- **A finished lesson left every Continue list.** Institute Continue Learning, the Discover Continue card, the Learn Studio Continue row and the Continue tab all listed only begun-and-unfinished places. A lesson read to the end was reachable only through search.
- **A preacher's teaching was shelved as History.** The whole Prophetic Voices course sat on History & Understanding Our World, so all 15 Pastor Darby lessons were shelved there. Only 4 of them reached Faith & Spiritual Growth.
- **The sorter sat at the bottom.** In Pictures, the course page and the series lists drew every picture first and the pickers after them, under DR-1686.

## Review of the ordering records

| record | stands | changed here |
|---|---|---|
| DR-0626: number order by default; the pick kept per course in `poetech.learn.lessonOrder.v1` | yes | every list now reads and writes it |
| DR-0686: every order whose data exists; course-level "Recently opened by you" | yes | the lesson-level twin is added |
| DR-0687: "oldest first" only where the days never run backwards | yes | the studio lists now honour it too |
| DR-0603: the division pick belongs to the visit | no | Darrell's word of 2026-12-01 ("keep our last choices") is later; the part chip is kept per course |
| DR-1686: Pictures by default | yes | the pickers move above the pictures |
| DR-1772: one global kept order | no | superseded; never merged |

## Decision

1. **One sorter.** `sortLessons` in `lesson-order.js` orders every lesson list: number, course, newest (by recorded day), A to Z / Z to A (numbers read as numbers), the Word's divisions, and **Recently opened by you**. The last is offered only where this device has opened one of the course's lessons. The studio's old keys resolve to the same picks.
2. **One kept pick per course**, in the DR-0626 store, shared by the classic page and the studio lists. A kept pick a course does not offer opens that course's default and is not overwritten.
3. **The sorter is always on top**, in both looks, on the course page, the Learn home list and the Discover series pages.
4. **The lesson just read stays one tap away.** `withJustRead` keeps the lesson last opened at the head of each Continue list even when it was read to the end. It is marked "Just read · Read again", and opening it starts at the top (DR-0631's finished-place rule). The resume offer inside a course stays in-progress only.
5. **The shelves.** Prophetic Voices is no longer shelved on History as a whole course. Its historians (Diop, Obenga, Williams, the inventions) stay on History by their words or by name; Dr. Price's lessons that teach the historical record (6 of 13) stay there by their words. Pastor Darby's and Dr. Munroe's teachings are placed on Faith & Spiritual Growth.

## Impact

- A lesson read to the end stays one tap away on every Continue list.
- Every lesson list orders the same way and keeps the same pick for a course.
- The sorter sits above the lessons.
- A preacher's teachings are found on the Faith shelf.

## Left open

- The Institute's **Earned** list counts passed exams only, by its name. A read-only list beside it is not built here. `re-review: 2027-01-15`.
- "Newest by day", "recent by place" and "closest to finished" are each still written more than once, outside the lesson lists (Latest, Discover Newest, records). `re-review: 2027-01-15`.

## Verification

- `one-lesson-sorter.test.js` (12 cases), plus updated `lessons-in-order`, `course-lessons-view` and `learn-functions-in-new-look`.
- Proven to catch:
  - The array-reverse "newest", a Continue list without the just-read lesson, and Prophetic Voices back on History: 4 failures.
  - The pickers back after the pictures: the two placement pins fail.
