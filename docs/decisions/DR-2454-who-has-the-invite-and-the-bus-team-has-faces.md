# DR-2454: Who has the invite, and the bus team has names and faces

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 1:35 and 1:37 PM CT
- **Extends:** DR-2451 (the bus ministry), DR-2453 (a ride request rings), DR-0342 (one profile for a person)
- **Word:** John 10:3

## Context

He added the coordinator and could not tell whether anything had been sent. He asked that the app show who has been sent an invite, who the leaders are and what they do, and the driver's name and face, so a rider knows what to expect.

## What was measured

- The list said only "not connected". It did not say whether an invite was made, handed over, or had run out.
- A rider saw a driver's name in small print, no face, and nothing about who runs the ministry.

## Impact

The church office, the bus team, and every rider.

## Decision

1. **Each name on the list says where it stands:** no invite, made, handed over (how, and when), ran out, or connected and since when. A line at the top names who is not in yet.
2. **It says only what the app knows.** Opening a text is written down as that. It never says a text was delivered or read. The database writes the times; nobody can type them (0415).
3. A second invite is called a new one, and says the last one stops working.
4. **Riders see the team:** title, name, job, what the job does, and the person's own picture from My profile. Until there is a picture, their initials stand there.
5. **A rider's own request shows who is driving, with their face, and what happens next.**
6. Someone in the church sees the whole team. Someone signed in and not in the church sees the coordinator's name, and the driver given to their own ride. No phone, email or note is shown to either.
7. The person on the list is told that riders see their name, job and picture.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Someone who scans the code off the screen is not marked as handed over; it goes straight to connected | agent | open: mark it when the link is opened; re-review: 2027-01-03 |
| The other ministries do not show their leaders, jobs and faces this way | agent | open: with titles and names kept on the person; re-review: 2026-12-29 |
| Each driver's picture is theirs to add | Deacon Anderson | open: ask each driver once they are in; re-review: 2027-01-03 |

## Verification

`0415-the-bus-team-smoke.sql` on the whole database; `the-bus-team-has-faces.test.jsx`.
