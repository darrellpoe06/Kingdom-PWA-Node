# DR-2591 — Those who lead together are side by side

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2458 (every ministry has its jobs)

## Context

The media team has several people who lead, each in their own way. "I don't want anybody to think that they're under somebody, over whatever." Nobody should be called an assistant who is not assisting, and a person can go straight to whoever leads a thing. Then he said how to show it: "leader 1, leader 2, leader 3 kind of energy... I would like it to reflect reality."

## What was measured

The database already let a ministry have any number of leaders. The words did not: each was told they alone "run this ministry", and the only other choice near it was "Assistant".

## Decision

1. When two or more lead a ministry, each is shown as Leader 1, Leader 2, Leader 3, in name order, with what they answer for beside their name. The number is a count, not a rank, and the form says so.
2. The words say to go to them directly. Nobody is shown over or under another.
3. "Leader" and "Assistant" stay for a ministry that wants them. An assistant is somebody learning from those who lead. The app makes nobody one.
4. Adding somebody to a team now says it was saved.
5. The Ministries page opens on the people: the search, then each ministry with who leads it under its name, led ones first. The four families and the verse come after.

## Impact

A team that shares the lead sees itself described the way it works.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The team list and the ministry's page, for every ministry | done |
| Every person | The office names who leads, as before; what each may do is unchanged | done |
| Not in the app yet | The team's names and pictures under those who lead, for everybody in the church | open; re-review: 2027-01-01 |
| What was already there | One leader, assistants, the bus team's own list | kept |
| What could be lost | Nothing: only words change | done |
| Every road in | Both places that show a job read one function | done |
| When it fails | The job shows as "Leader" | done |
| Who watches it | `every-ministry-has-its-jobs.test.jsx` | done |
| Signed in as them | His media team with a second person who leads | open: Darrell; re-review: 2027-01-07 |

## Verification

The tests draw a team with two who lead, and the ministry's page, and find Leader 1 and Leader 2 on both and "Assistant" on neither.
