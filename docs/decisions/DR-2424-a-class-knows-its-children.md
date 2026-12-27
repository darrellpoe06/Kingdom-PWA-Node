# DR-2424 — A class knows its children, and the church knows its flock

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell
- **Extends:** DR-1052 (every team has a roster), DR-1456 and DR-1658 (the Kids Zone promise), DR-0112 (fathers provoke to good works), DR-1421
- **Word:** Proverbs 27:23; Romans 13:7; Galatians 6:4

## Context

The church's children will begin reading lessons. Many come on the van with no parent there. He asked for a place for teachers' and students' records and an intuitive way to understand the flock. He then set the measure: credit where it is due; 80% is 80%, not a failure; a child measured against their own work; the class measured together, which he calls community growth; and good work taken seriously where other children can see it.

## What was measured

- Lessons at every age, quizzes, a signed-in reader's record (0250) and team rosters (0296) existed. No class, no teacher's view, and no record for a child without a sign-in.
- A reader's record was readable by that reader and the Governor only.

## Impact

The church office, teachers, children who come with or without family, and parents.

## Decision

1. **Classes** is a page of the church app, and the Children's Ministry door. The office sees the flock, a teacher their own class, a child or a parent one child. The database decides (0408).
2. A child needs no account. A first name is enough. A parent sending the child is the yes; it is noted, starts as yes, and never stops a child from joining.
3. A teacher marks who came, the lesson, and a score where there was a test. Each try is kept, so growth is from the first try to the best.
4. The word failed is never said. Credit is given by the teacher and by the record itself (100%, lessons read, did better on going back).
5. **Show the class** puts honors by first name and what the class did together on a screen. A lower score is never on it. No page lists children by score.
6. A class average waits for three tested children, so it never points at one.
7. Who to call: not seen in 21 days while class went on.
8. Only the office links a sign-in, seats a teacher or erases a child. Erasing is logged without the name. No outside AI reads these records.
9. A worry that a child is being hurt goes to the state hotline, said on the teacher's page, and is not a class note.

## Constraints kept

The Kids Zone still has no profile, no chat and no scoreboard. Nothing that worked was removed.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A mark made with no signal is refused with words, not kept to send later | agent | open: hold it on the phone; re-review: 2027-01-05 |
| The class page is separate from the van list | agent | open: read the riders into who is here; re-review: 2027-01-10 |
| No real class has used it | Darrell and the church office | open: start one class with one teacher; re-review: 2027-01-05 |

## Verification

`0408-a-class-knows-its-children-smoke.sql` (five walls broken on purpose, each caught); `a-class-knows-its-children.test.jsx`; every screen looked at on a phone-size page.
