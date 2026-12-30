# DR-2374 — Every door in Learn opens the new look, and the big screen comes with it

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (10:26, 10:28 and 10:30 CT, from his phone)

## Context

On his record, Darrell saw course names broken apart letter by letter beside the next step. He tapped Take the exam on a crown and landed on the old lesson page: "it takes a user to the old system for reading lessons... fix it". Then he asked where the old page's projector and LED screen function was.

## What was measured

- The crown row gave its button all the room it wanted and let the name break anywhere.
- Five doors went to the old page without asking the new look: take the exam, read the next lesson or again, refresh first, the next-step strip, and a course opened from the record or from Browse.
- The new look's Present button was only on Watch, and only when the lesson had been opened from the old page. From the Learning Zone it was not there at all.
- In a browser at 412 px: the exam lands open at 80 px from the top. Crown rows at 320, 360, 412 and 768 px, with text at 16, 24 and 32 px: no word broken, nothing sideways.

## Impact

Every learner on a phone, and whoever teaches in the church from the projector or the LED wall.

## Decision

1. Every door in Learn asks the new look first. The old page answers only when the new look cannot.
2. Take the exam opens Study with the exam open and in view. It does not change how the next lesson opens (DR-1808), and a lesson opened by its title still starts at its top (DR-2193).
3. A course opened from the record or Browse opens on the new course page.
4. **Present on the big screen** is under Watch, Read, Listen and Study. It is the same Presenter: slides, the Word beside them, the speaker view, the second display and the room's own text size (DR-0451, DR-0453). Closing it returns to the lesson.
5. A course name is never broken apart. When the next step does not fit beside it, the step takes the line below.

## Gaps

| Where | Before | After |
|---|---|---|
| Crown rows | names broken into pieces | whole words at every size measured |
| Exam, next lesson, course | the old page | the new look |
| Present | Watch only, from the old page only | all four screens, from anywhere |
| Church LED wall | not seen from here | open: tried on the wall by a person; re-review: 2026-12-31 |

## Verification

`the-exam-opens-in-the-new-look.test.jsx` drives the real catalog, and fails if any door in Learn goes to the old page without asking the new look.
