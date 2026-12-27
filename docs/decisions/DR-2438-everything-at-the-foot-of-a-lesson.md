# DR-2438 — Everything at the top of a lesson is at its foot too, and nothing blank follows it

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-2379 (the heart and Share at the top), DR-2427 (the title at the foot)

## Context

At the end of a lesson at 04:27 he asked why a person has to go somewhere else to like or share it, and why there is so much empty space after everything is done.

## What was measured

- The foot had one heart, above the lists, and no Share, no Present and no other way to take the lesson.
- Two blank strips of 96 px each were stacked at the end: one on the lesson, one on every screen of the app. Both were there for the bottom bar, which keeps its own space (`chrome-dock-spacer`), so nothing needed them.

## Impact

Everyone who finishes a lesson, and the end of every screen in the app.

## Decision

1. The very same row the top has is given to the foot, under the name of the lesson just read: Watch, Read, Listen, Study, the heart, every reaction, Share and Present. It is one component, so the two can never differ.
2. A way chosen at the foot opens at the top of the lesson.
3. The blank strips go from 96 and 96 to 8 and 32.
4. The cover's Next Lesson is the next one in the lesson's own course, the same one its foot offers (`next-on-cover.js`). It was the next card on the first shelf that held the lesson, so L668's cover offered a lesson on A.I. A shelf's order is used only when the course has nothing after it.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The older lesson page has its own foot and was not changed | agent | done: its foot had Play, Share, Copy, Present and Done; it now has the heart and Watch, Read, Listen, Study as well, at the head and at the foot |

## Verification

`everything-at-the-foot-of-a-lesson.test.jsx`, and the built app at 390 px in both doors.
