# DR-2447: Ari answers from the Word and the lessons, and a question with no lesson becomes one

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 09:47 CT
- **Extends:** DR-1634 (Ari says why he is resting), DR-1508 (child mode), DR-2424 (classes), DR-0635 (a member's lesson waits for him)

## Context

The children ask Ari at the end of class, and it does not work. He said to source the lessons, which hold nearly every answer, and to let what they do not answer start new lessons.

## What was measured

- Ari was only the house's language model. It refuses a phone without the family's key, so **every child who is not signed in was refused, every time**. For the rest it has to wake a model first, with up to 100 seconds allowed.
- A search of the 593 lessons written for children answered small questions well and the greatest ones badly: asked who Jesus is, it gave a verse about Simon Peter. A wrong answer to a child is worse than none.
- After the change, more than 75 questions were asked and every answer read. On a phone-size page slowed four times, signed out, the first search took 3.4 seconds and the next 0.4.

## Impact

Every child, signed in or not, in the Kids and Teens Zones, and Ask Ari in every lesson.

## Decision

1. In this order: a child who needs a grown-up; what children ask most; the lessons; the house's model where the phone has the key; the teachers.
2. What children ask most is written, short, from the KJV (`first-questions.js`). Where the Word does not say, the answer says so.
3. A lesson's words are given as its words, with the lesson named. If a lesson only speaks of it, Ari says he is not sure and opens the lesson.
4. A child who says they are being hurt, or want to die, is told to tell a grown-up now. Those words are never kept or sent.
5. A question no lesson answers is left for the teachers (0410). The row holds no name, no phone and no hour. Names, numbers and addresses are refused twice, on the phone and in the database.
6. Teachers see them on Classes. Make it a lesson sends it to the lesson door, where it waits for Darrell.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| No real class has asked the new Ari | Darrell and the teachers | open: listen to one class ask; re-review: 2027-01-03 |
| The first answers are written by the agent | Darrell | open: read them, and Bishop Gwin with him, and correct any; re-review: 2027-01-05 |
| A class making its own lesson from a question | agent | open: the six steps, building next; re-review: 2026-12-29 |

## Verification

`ari-answers-from-the-lessons.test.jsx`, `0410-a-question-becomes-a-lesson-smoke.sql`, and 58 test files on the children's screens.
