# DR-2606 — Who serves when, across every ministry

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-0180 (the bus schedule), DR-1052 (every team has a roster), DR-2593 (who answers for a team)

## Context

"There are people who serve in different ministries. They don't just stay in one... we'll be able to coordinate where people are when they are, and there's timelines. So if you did the bus, you'd be done by a certain time. You can actually do certain other things in another ministry... being able to help people stack ministries that they want to be involved in is a key as well."

## What was measured

- Being on more than one team was already possible. When a person serves was kept for the bus alone, with a start and an end. Nothing compared one ministry's times with another's.

## Decision

1. Any ministry's leader, or the office, plans a time: the day, when it starts, when it is done, what for, how many people, and for how many weeks.
2. Each person sees their own day in order, from every ministry and the bus schedule, with the time between.
3. Open places on their own teams that fit around that day are offered, the days they already come first. One tap takes one.
4. Done at 10:30 is free at 10:30. Two places in the same minutes is a clash: whoever is planning is told where the person is and may still go ahead.
5. Somebody put on is asked, and says yes or that they cannot. Somebody with no account is written in by name.
6. The bus keeps its own schedule. It is read here, never copied.

## Impact

One place to see where everybody is on a Sunday, on the Ministries page, for people who belong to the church.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Ministries page | done |
| Every person | The office, a leader, a member of several teams, somebody with no account; a stranger sees nothing | done |
| Not in the app yet | A bell when somebody is asked, and the day before | open; re-review: 2027-01-07 |
| Not in the app yet | The bus and choir pages do not warn of a clash when they schedule; the choir's days away are not read here | open; re-review: 2027-01-07 |
| Not in the app yet | The Order of Service names people by hand and is not tied to these times | open; re-review: 2027-01-14 |
| What was already there | Every roster and the bus schedule | unchanged |
| What could be lost | Nothing: two new tables | done |
| Every road in | The Ministries page | done |
| When it fails | It says it did not save and changes nothing | done |
| Who watches it | `0475-who-serves-when-smoke.sql`, `who-serves-when.test.jsx` | done |
| Signed in as them | The first real Sunday | open: Darrell; re-review: 2027-01-04 |

## Verification

In the database: a driver done at 10:30 clashes with a 10:00 door and not a 10:30 one; a leader plans only their own team; a member answers only for themselves; a stranger reads nothing. In a phone-sized browser: the day, the open place that fits and the form all fit, and every control is 44 px or more.
