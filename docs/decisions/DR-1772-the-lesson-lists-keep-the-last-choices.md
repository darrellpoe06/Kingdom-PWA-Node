# DR-1772: The lesson lists keep the last choices

**Date:** 2026-12-01
**Status:** Superseded by DR-1775 (never merged alone: the order it kept in a new key now lives in the existing per-course store, one sorter for every list)
**Tier:** A (two Learn components and their tests; the choices are kept on the reader's own device, nothing is sent anywhere)
**Type:** fix
**Area:** `app/src/components/learn-studio/LessonsInOrder.jsx`, `app/src/components/learn-studio/CourseLessonsView.jsx`, `app/src/__tests__/lessons-in-order.test.jsx`, `app/src/__tests__/course-lessons-view.test.jsx`
**Sent in by:** Darrell, 2026-12-01, with a screenshot of the Living Lessons course page in List, sorted Newest first: "Needs to keep our last choices... make sense?"
**Pairs with:** DR-1686 (Pictures first), DR-1661 (the lessons in order), DR-0076

## Context

A course page in the Learn studio offers Pictures or List and an order: In order, Newest first, A to Z, Z to A, and, on a course that has them, By the Word's divisions. The Learn home's list offers the same, plus a course picker. A reader who chose Newest first found In order again the next time the page opened.

## What was measured

Read from the two components on main (3ca09288b):

| choice | course page | Learn home list |
|---|---|---|
| Pictures or List | kept | kept |
| Show (All, Not read, Read) | none on this page | kept |
| Who is reading | none on this page | kept |
| order | **not kept** | **not kept** |
| part of the course (division chip) | **not kept** | none on this page |
| course picked | fixed by the page | **not kept** |

## Decision

1. **The order is kept, one choice for every lesson list.** `ORDER_KEY` (`ls-view:lesson-order`) is read and written by both components, so Newest first holds on the Learn home and on every course page alike.
2. **A kept order a course does not offer is never forced on it.** `keptOrder(course, picked)` falls back to In order when the course has no such order (By the Word's divisions on a course without divisions). The kept choice itself is not overwritten, so the next course that does offer it opens that way.
3. **The course picked on the Learn home is kept;** a kept course that is no longer in the list falls back to the first course.
4. **The part of a course is kept for that course;** a kept part the course no longer has opens on All.
5. **Folded months are not kept.** A newly arrived lesson would sit inside a month folded last week and go unseen. Folding stays a per-visit choice. `re-review: 2027-01-15`.
6. These are per-device conveniences in the browser's storage, read and written inside try/catch, so the page renders the same where storage is blocked. Keeping them on the account across devices is not built here.

## Impact

- A reader's order, course and part are where they left them the next time the lists open.
- The two test files clear the kept order and course before each case, because each case is written for a fresh device.

## Verification

- `lessons-in-order.test.jsx` (6) and `course-lessons-view.test.jsx` (7): 13 pass. Four new cases cover a kept order surviving a remount on both surfaces, a stale order falling back to In order without being lost, and a stale course falling back to the first.
- Proven to catch: removing the line that saves the order fails the kept-order case on each surface (one case each).
- Every other test that renders these lists passes: the Learn studio, discover, picker and church Learn suites (13 files, 108 tests). Lint is clean on the changed files.
