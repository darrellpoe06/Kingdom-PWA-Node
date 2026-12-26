# DR-2406 — A course opens at lesson one and shows where you left off

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (07:57 to 08:17 CT)
- **Extends:** DR-1684, DR-1775, DR-1419, DR-1662; changes DR-1746

## Context

"Open new users into the beginning... with lesson one... however keep their sorts." "One version I cannot see what I already did... the other I can." "Courses Names need to be more pronounced", "Color coordinated". "Yellow line shows how far", "percent of the time in and left". "We already do these things somewhere." Which one was better: "Best from both."

## What was measured

- Every course opened newest first, so a new reader met the last lesson first.
- List said what was read and Pictures did not. Pictures had Play and List did not hold the picture.
- The course name was the size of a lesson name.
- The words for how far (`reading-progress.js`) and for length (`course-duration.js`) were already in the app.
- The number beside a heart stood 13 pixels off, so a card at the edge of a row showed its heart and lost its number.

## Impact

Every reader of every course, in both apps, on both looks.

## Decision

1. A numbered course opens at lesson one. A person's own sort is kept. Living Lessons, which runs weekly, still opens on the latest (DR-1808).
2. A gold button at the top says where they left off and opens it. The same lesson is marked in both looks.
3. Pictures and List now each carry both sets of choices: Show, Who is reading, every order, the read mark, the yellow line and Play. DR-1746 had Who is reading in List alone; that is what changes.
4. The line and words are the reader's own: percent read, percent left, minutes left. Nothing measured draws no line (DR-1684); the card says Not read yet.
5. The course name leads the page in its department's color, chosen against the background the person picked: at least 7 to 1 on dark and 4.5 to 1 on light.
6. The number stands beside its heart.
7. In List on a phone, the words get the room: the number sits on the picture and the heart under Play, which stays at the end of its row (DR-1729). At 412 wide a title had run one word to a line.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The shelves outside a course page show the line only when something is measured | agent | closed: DR-1684, kept on purpose |

## Verification

`a-course-begins-at-lesson-one.test.jsx`, `lesson-progress-bar.test.jsx`, `course-lessons-view.test.jsx`, and a look at the drawn page.
