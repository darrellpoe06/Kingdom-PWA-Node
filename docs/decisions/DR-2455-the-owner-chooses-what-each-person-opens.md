# DR-2455: The owner chooses what each person opens, administrators too

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:05 and 12:20 CT
- **Extends:** DR-2451 (a coordinator runs one ministry), DR-0242 (the checklist of rights), DR-0060 (tenancy)
- **Word:** Exodus 18:21-22; 1 Corinthians 12:18

## Context

He wants people in the church app to have what they need and not everything, and to choose it himself, for administrators as well.

## What was measured

- An administrator opened everything in the church office. There was no smaller administrator.
- A box such as "Choir: edit" changed something only for a viewer. Checked for a member, it opened nothing the choir director opens.
- The office is asked for by the same check in hundreds of rules. Taking power away from an administrator one rule at a time would leave open whatever was missed.

## Impact

The owners, everyone who serves in the church office, and each person whose record they could have opened.

## Decision

1. **There are two kinds.** An administrator of everything, and a person given areas one at a time. The second is an ordinary member with those areas opened (0416). What was never opened is shut, so a new screen is shut to them from its first day.
2. **The areas:** bus ministry, choir, church calendar, classes, ministries, campus rentals and conferences, projects, recordings and devices.
3. **In no area:** giving, the books, people's records, sermon prep, and adding or removing people.
4. **Members, then a person's Rights,** shows the areas as checks. A check works at once, both ways. The list says "Administrator of Choir, Classes" beside the name.
5. For an administrator of everything, only an owner sees "Choose what they open instead". It asks first, and every area starts shut.
6. Someone given an area cannot give areas to others.
7. A box in a family's space opens no church area.
8. Each area rule is written from the office's own rule, so every other condition in it stays. The first draft did not do this and would have let a person outside the church be named a calendar leader; an older test caught it.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Today's administrators still open everything until he chooses | Darrell | open: he looks at each one under Members; re-review: 2027-01-03 |
| Titles, first and last names kept once on the person, and each ministry's jobs and duties | agent | open: the next change; re-review: 2026-12-29 |
| One ministry at a time (ushers and not media) is not an area yet | agent | closed by DR-2458 |
| One tap that gives a whole job, and an area that opened an empty tab | agent | closed by DR-2523 |
| Order of Service and the Institute still ask for the whole office | agent | open: an area for each if he wants one; re-review: 2027-01-05 |

## Verification

`0416-the-owner-chooses-smoke.sql` gives one member each area in turn, tries all of them, and takes it back; `the-owner-chooses-what-each-person-opens.test.jsx`.
