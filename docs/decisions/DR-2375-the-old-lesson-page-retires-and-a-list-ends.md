# DR-2375 — One lesson page, and a course's list that ends

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (10:28, 10:46 and 11:57 CT, from his phone)
- **Extends:** DR-2374, DR-1183. **Changes:** where the course's facts sit (DR-0603, DR-0688).

## Context

"Why do we see the older system?!!!" And of the course page: "a scroll of death forever down, instead of it just being like an end to where it is and then going into, okay, sessions, they have their own space... this is what Ari and what you should be analyzing, so workflows don't show up looking crazy."

## What was measured

- The Living Lessons page listed its 601 lessons, then drew all 601 a second time under them, with nine blocks between.
- It said "601 lessons" and "159 of 573". The progress line counted from the course's own shorter summary.
- Reading and Play still opened the old lesson page from several places. The old page held things the new one did not: the code to scan, talk together, search it out, voices, timeline, worked case, take it home.

## Impact

Everyone who learns, in all three apps. Nothing is removed.

## Decision

1. A course lists its lessons once, and the page ends there.
2. "About this course", one button where the list ends and a link to it at the top, holds the rest: progress, how long, the whole-course overview, share, join, pace, paper and print, stories, the facilitator guide.
3. The course's own verse stands at the head of the list.
4. Progress and the bar count the lessons on the page. The bar and the top of the list stand above the list again; they had been under it, so "All lessons" led to the bottom.
5. Read and Play open the new look. What only the old page held is at the end of the lesson there.
6. The check opens real courses and fails if a lesson is drawn twice, the facts spread under the list, or two counts disagree.
7. A shared lesson survives the app updating itself. Seen live at 14:23 CT: the lesson opened, the new version loaded the page again, and Learn's home came up in its place.

## Gaps

| Where | Before | After |
|---|---|---|
| A course page | two full lists, no end | one list, then the end |
| The count | 601 and 573 | one count |
| The old lesson page | still opened by some buttons | the new look, with everything it held |
| Pace and "step by step or scroll it all" chips | on the old page | open: the new look has its own speed and pages; a reader who misses them says so; re-review: 2027-01-05 |
| Other long pages | not looked at for this | open: walk each app for a list drawn twice; re-review: 2026-12-29 |

## Verification

`a-course-lists-its-lessons-once.test.jsx` on real courses, `the-old-page-keeps-nothing-to-itself.test.jsx`, and a phone photograph.
