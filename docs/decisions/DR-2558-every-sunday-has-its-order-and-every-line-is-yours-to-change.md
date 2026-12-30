# DR-2558 — Every Sunday has its order, and every line is yours to change

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-1044 (one live order, carried forward), DR-1029, DR-1032, DR-1037, DR-1088, DR-2530

## Context

"Edit the master only lets you edit the top section... What are we editing if we're not saying who's doing what each week?" "Every Sunday should have an order of service queued... I should be able to see a future of all the Sundays, and the past of the Sundays, what we did."

## What was measured

- A new Sunday was made at 9:14 AM. The page was not told, went on showing the old order, and the next edit moved the old order to the new date. The new one was then deleted from the same screen.
- Making a later order archived a service that had not been held yet.
- "Edit" on a line opened its form at the top of the page, out of sight.
- A second service on a date opened the first and dropped what was typed.

## Decision

1. Edit the order opens every line where it stands: who, what the part is called, minutes, group, scripture, what they are doing, what media puts on the wall. Up, down, add, take out. Each change saves by itself and says so, or says it did not.
2. A year of Sundays is always there. One nobody has opened is read from the Sunday before it, so this week's change is already in next week's. Tapping Edit writes it down.
3. The page opens on the next service to come. Coming up is first; before today is kept under it.
4. Another service (New Year's Eve, a funeral) is added beside them, and two can be the same day by their start times.
5. Only services already held are archived. After every save the page reads the church's own copy again. A deleted order is written in the trail by date and title.

## Impact

Every earlier form is kept: songs, sermon and each team's cues open under their line. Who may edit did not change.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The order of service, in both apps that show it | done |
| Every person | Stewards edit; every team reads its own part | done |
| Not in the app yet | The wall's own planner lists a Sunday once somebody has opened it | open; re-review: 2027-01-04 |
| What was already there | Next service, blueprint, Team Docs, reflow, actual times, delete | kept |
| What could be lost | A substitute carries into the next Sunday until changed back | open; re-review: 2027-01-04 |
| Every road in | The picker, Edit the order, Edit on one line | done |
| When it fails | The line keeps what was typed and says Not saved | done |
| Who watches it | `every-sunday-has-its-order.test.jsx` | done |
| Signed in as them | A steward on his fold, before New Year's Eve | open: Darrell; re-review: 2026-12-31 |

## Verification

By test against a copy of the tables that never tells the page anything changed, as his did not. By photo at fold and phone size.
