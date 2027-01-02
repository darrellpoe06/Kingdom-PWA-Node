# DR-2705: Messages, History and Door history are one record

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (migration 0518, three pages of Poe Properties, the bell)
- **Type:** fix
**Area:** `whose-time.js`, `timeline.js`, `model.js`, `HomeHistory.jsx`, `PropertiesApp.jsx`, `TenantsWaiting.jsx`, `arrivals.js`, `0518-a-tenant-is-waiting-until-somebody-answers.sql`
**Asked for by:** Darrell, 2027-01-02, 12:55 and 12:56 PM Central.
**Changes:** DR-2701 point 6 (the waiting box moves from one home's History to every page). Completes DR-0871, DR-1167 and DR-0870.

## Context

"We have the history of the door, we have the history, and then we have messages. All those work together. Some show the tenant stuff, some don't. Some keep the information historical, so even when somebody moves out, some don't. Read the DRs."

## DRs reviewed

DR-0837, 0870, 0871, 0876, 0903, 0904, 1167, 1198, 1530, 2264, 2309, 2376, 2396, 2400, 2402, 2487, 2497, 2577. The rule was already written: the landlord sees everything that ever happened at a home, a tenant sees only their own time (1167), and every message is in the history (0871). The three pages each applied it their own way.

## What was measured

- Door history never knew which tenant a message, job or note belonged to: the line was made without it. All of it fell outside every tenancy.
- Messages ran a past tenant's words together with the current one's, with no name.
- Live: 11 tenancies, 1 with a move-in day written down. Door history placed things by that day alone. At three homes the record has nobody on it, and it was called a household not named.
- When everybody had moved out, a new message went onto the last tenant's thread.
- A job and its closing share a number, so one could hide the other.
- Door history showed each move a day early, put an old move-out above today's message under Latest, and said one side was photographed where no picture was.
- A tenant's message was in no bell and on no page but that home's.

## Decision

1. **One rule for whose time a thing was:** their tenancy, from the day the home became theirs. What came before is the home's.
2. **Messages** is the thread with whoever lives there now. Everybody before them is under it, by name, and kept when they move out.
3. **History** is everything, newest first. A line from another time says whose.
4. **Door history** is the same lines, under each person who lived there, with the papers now on it too.
5. **Nothing is on one page and missing from another.**
6. **Once everybody is out,** new words are the empty home's, never the last tenant's.
7. **A tenant who wrote is at the top of every page,** in Poe Properties and PoeTech, and in the bell, until somebody answers. One answer clears it for everybody. "No answer needed" does too, and who said so is kept.

## Impact

One look says who is waiting. A question about last year's tenant has one answer wherever it is asked.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The three pages, both apps, the bell | done |
| Every person | Owner and manager see it all; a tenant their own; a worker no thread | done |
| Every road in | In the app; a text logged by hand as ours reads as ours | open: who it was from, when logging one; re-review: 2027-01-05 |
| Not in the app yet | The move-in day for ten tenancies: the page says no dates are recorded | open: the owners; re-review: 2027-01-09 |
| What was already there | Every message, note, job, payment and picture | kept |
| What could be lost | Nothing: the test counts each line on each page | done |
| When it fails | The page says what it could not read | done |
| Who watches it | `one-record-three-pages.test.jsx` and the 0518 smoke | done |
| Signed in as them | Christina answers the next tenant, and it clears for Darrell | open; re-review: 2027-01-03 |

## Verification

The same messages, jobs and notes are counted on all three pages with somebody living there, after she moves out, and before the homes are read. The old code fails it.
