# DR-2585 — A service says its own time, and everybody is told

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2558 (every Sunday has its order), DR-1585 (the church calendar)

## Context

"There is no 11 o'clock service today. It's not Sunday... this is a Thursday watch service, which I actually put in there." "We also need to add that to the system, so that way we can be aware and everybody will be aware."

## What was measured

- The New Year's Eve service he put in is on record, unchanged since he made it: a Thursday, filed as "Sunday", starting 11:00. The form fills in 11:00 for any service it knows no time for.
- The agent read that 11:00 back to him as fact, twice.
- The read that lists the services dropped any with a blank field, so this one was missing from it.
- The office calendar on the church's database has never held a row, and a special service was shown to nobody outside the teams.

## Decision

1. A start time is filled in only for a service on its own weekday. Any other service asks, and cannot be saved without one.
2. An order on another day that still carries the usual time says so, with a button to set it.
3. A special service, once published, is on the church calendar for everybody: its name, day and time. Never a draft, and never who is in it.
4. The wall's planner makes no plan at a guessed time.
5. The services read prints blank fields as blank.

## Impact

The clock, the wall, the movie nights and the rentals all read the same time, so a wrong one is wrong everywhere.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Order of Service, calendar, front page, wall planner | done |
| Every person | A visitor with no account | done |
| Not in the app yet | A phone notice when a special service is published | open; re-review: 2027-01-08 |
| What was already there | Sundays at 11:00 | unchanged |
| What could be lost | Nothing is rewritten; his New Year's order is left for him to set | done |
| Every road in | Add a service, Date, time and title | done |
| When it fails | The calendar shows what it has | done |
| Who watches it | `every-sunday-has-its-order.test.jsx`, `0466-a-service-says-its-own-time-smoke.sql` | done |
| Signed in as them | The steward, setting tonight's time | open: Darrell; re-review: 2026-12-31 |

## Verification

By test, and by the smoke as a visitor on a full database.
