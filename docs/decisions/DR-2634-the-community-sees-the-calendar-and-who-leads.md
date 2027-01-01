# DR-2634 — The community sees the calendar and who leads, with no sign-in

- **Status:** Accepted
- **Date:** 2027-01-01
- **Declared by:** Darrell
- **Extends:** DR-2630 (Ari keeps the calendar), DR-2591 (those who lead together)

## Context

Darrell: "the community should be able to know what's happening on Sundays, and the things that we are obviously pubbing." "Including the past things like we've done." "Once people logged in, they can see all the other things that are associated with their stuff." And of Ministries: "Why can't the people see who is in leadership so they know who to discuss."

## What was measured

Signed out, the calendar was one sentence asking for a sign-in, though the same events are on the church's public website. Each ministry told a visitor "Nobody is listed", because only people in the church could be told who leads.

## Decision

1. The church calendar shows to everybody: the weekly services, special services, open movie nights, and every event the church posted in public, past and coming, with its flyer.
2. Signing in adds a person's own. Nothing a team keeps, who serves, rooms, homes or money is ever in the open one.
3. Whoever adds an event says who it is for: the whole community, the church, or one team.
4. Each ministry names who leads and who assists, to everybody. A name only: no number, no address, no picture, and nobody else on the team. A name that is only a sign-in is left off.
5. The Ministries page names the pastor and the office's number for whoever does not know who to ask.

**Corrected 2027-01-01, 3:29 AM:** the weekly services were missing for a visitor, who holds a blank church record. In the church's own app it is always this church.

**Added 2027-01-01, 3:30 AM (“remember even historical things”):** under a month that is here or still to come, the calendar shows what the same month held in the last two years and is not on it yet. It says when it was, and never promises a day.

## Impact

A visitor can plan a Sunday and know who to ask for, before having an account.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Calendar and Ministries tabs of the Love Corner app | done |
| Every person | Visitor, member, leader, office | done |
| Not in the app yet | A share link and a print of the open calendar | open; re-review: 2027-01-14 |
| Not in the app yet | Events people added before today say "the church" until somebody changes who they are for | open; re-review: 2027-01-08 |
| What was already there | What a signed-in person sees is unchanged | kept |
| What could be lost | Nothing is taken away | done |
| Every road in | Both apps that show the church's calendar | done |
| When it fails | The last copy on the phone, and the weekly services, still show | done |
| Who watches it | The 0488 smoke, `one-live-calendar.test.jsx` | done |
| Signed in as them | A visitor on a phone, after it lands | open; re-review: 2027-01-02 |

## Verification

By the smoke, as a visitor: a posted event shows; the church's own meeting and a team's do not; a leader's name shows; a member's name and an address do not.
