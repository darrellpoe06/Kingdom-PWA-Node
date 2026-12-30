# DR-2563 — Office staff is one choice, and who opens what is on one page

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2523 (a department is one tap), DR-2455 (the owner chooses what each person opens), DR-2558 (every line of the order)

## Context

"I have 2 office staff... and I can't choose to put them in office staff. I don't know what they would get access to... I need to be able to look at it and see what they have access to and don't have access to, and also give it... and take it away." "Make sure that they're tight and they have no gaps."

## What was measured

- The church office was already a department. It could be given only inside Rights, under each person, and the box beside a name offered member, viewer and administrator.
- What it opened was one sentence. What stays shut was one more, for everybody.
- Taking somebody out was four boxes, one at a time.
- The office could read the Order of Service and not change it.
- No page said who can open what.

## Decision

1. The box beside a name has the departments: church office staff, IT, AI, media. Choosing one shows what it opens and what stays shut, then asks for one yes. Taking them out is the same box.
2. Order of Service is an area (0459), and the office holds it. Whoever kept it before still does.
3. "Who opens what" lists each department and each area with the people who have it, and gives or takes it there.
4. Taking one department back leaves what another one they are in still needs.
5. Giving, the books, people's records, sermon prep, adding people and giving access stay shut to every department.

## Impact

Nobody's access changed. Owners and administrators choose. Somebody given a department gives nothing to anyone.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Members; the Order of Service | done |
| Every person | Owner, administrator, office staff, member, viewer, another church | done |
| Not in the app yet | Asking the office for something: a flyer, a purchase, a ride, a room | open: DR-2564; re-review: 2026-12-31 |
| What was already there | Every box, standing and road in | kept |
| What could be lost | A choice made by accident | asked first, and taken back the same way |
| Every road in | Members, Who came, Rights | done |
| When it fails | It says not all of it went through, and to press again | done |
| Who watches it | `office-staff-is-one-choice.test.jsx`, `0459-the-office-keeps-the-order-smoke.sql` | done |
| Signed in as them | His two office staff | open: Darrell; re-review: 2027-01-02 |

## Verification

By test as an owner putting somebody in and taking them back, by the smoke on a full database, and by photo at fold and phone size.
