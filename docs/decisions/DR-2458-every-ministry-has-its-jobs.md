# DR-2458: Every ministry has its jobs, and its leader runs it

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:20, 12:25 and 1:37 PM CT
- **Extends:** DR-1052 (who is on this team), DR-2451 (a coordinator runs one ministry), DR-2455 (the owner chooses), DR-2457 (names)
- **Word:** 1 Corinthians 12:18; Exodus 18:21-22

## Context

He asked for titles and names, and for operational guidelines, so everyone knows who leads each ministry and what each person who supports it does.

## What was measured

- 23 ministries are named in the app. Each could list people, with one typed line for what they do. None could say who leads.
- Only the office could change a team. A leader could not keep their own.

## Impact

Every ministry leader, those who serve with them, and members who want to know whom to ask.

## Decision

1. **Three jobs in every ministry:** leader, assistant, and on the team. Each says in plain words what it is responsible for (0418).
2. **What one person answers for** is written beside their name, in the church's words.
3. **"How this ministry works"** is written by the office or that ministry's leader. The app writes no rule for the church. Until something is written, it says nothing.
4. **A leader keeps their own team and its guidelines, and nothing else.** The office names leaders and assistants, and connects a person's sign-in.
5. The church's people see who leads each ministry: title, name, job and face. They see no roster, phone or email.
6. The bus shows its coordinator and assistants the same way, from its own list.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Who leads each ministry, and how each works, are the church's to write | Darrell and the office | open: start with ushers, media and hospitality; re-review: 2027-01-10 |
| The choir's director shows on the choir's own page and not yet on its tile | agent | open: read the choir's list too; re-review: 2027-01-05 |

## Verification

`0418-ministry-jobs-smoke.sql` on the whole database; `every-ministry-has-its-jobs.test.jsx`.
