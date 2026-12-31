# DR-2607 — Every ministry has its own space, and people are told

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2606 (who serves when), DR-2605, DR-2458 (every ministry has its jobs), DR-2402 (the house clock rings)
- **Amends:** DR-2593 (a yes put a person on the team and showed them nothing), DR-2603

## Context

"Just create the spaces and make sure that we have the ability to do it. Why does it matter if they're still meeting or not on the website?... we're trying to get something that's a workflow. Take the workflows and understand them and make sure that those work."

## What was measured

One person's path was walked from asking to serving, and it broke in two places.

- Somebody with no seat in the church's app was put on a team by a leader's yes, and then saw no team, no times and nothing to do.
- Somebody put on a time was never told, and whoever leads was never told that somebody could not come.

## Decision

1. Every ministry has its own space: its people, its posted flyers, when it serves, how it works, and notes the team writes to one another.
2. A leader's yes now shows that person their own team, its times and its space, and nothing of any other team.
3. Phones ring when a person is asked to serve, when somebody cannot (whoever leads hears it), the day before in the daytime, and when the team writes, once an hour at most. A lock screen says no name and no ministry. Quiet days and each person's choices are kept.
4. **The Way:** a ministry's space does not wait on whether it is meeting. It is there, and the office takes it down if it ends.
5. A step in a workflow is not done until the next person in it is told.

**Kept and changed.** DR-2593's `ministry_teams` and DR-2606's `serving_board` answer everybody with a seat as before; they now also answer somebody on a team, for that team alone. DR-2606's `shift_answer` also keeps when it was answered and by whom.

## Impact

Asking, a yes, being asked, answering, the day before: each step reaches the next person without a phone call.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The space, the family list, the card | done |
| Every person | New with no seat, a member, a leader, the office, a stranger | done |
| Not in the app yet | A time that is taken away tells nobody who was on it | open; re-review: 2027-01-07 |
| Not in the app yet | The bus and choir pages do not warn of a clash | open; re-review: 2027-01-07 |
| What was already there | Every card, roster, guideline and the bus and choir threads | kept |
| What could be lost | Nothing: one new table, two empty columns | done |
| Every road in | The card, the family list, the phone's Back | done |
| When it fails | The words stay and it says so; a phone that allows no news still shows it on the page | done |
| Who watches it | `0476-a-ministry-has-its-own-space-smoke.sql` walks the whole path; `a-ministry-has-its-own-space.test.jsx` | done |
| Signed in as them | A real person asked, and their phone | open: Darrell; re-review: 2027-01-04 |

## Verification

In the database, one new person went from asking, to a yes, to being asked, to a no, to a yes, to the day before; each time the right person was rung, once, and nobody else. In a phone-sized browser the space opens, fits, and the phone's Back returns to all ministries.
