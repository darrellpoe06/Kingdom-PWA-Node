# DR-2609 — Nobody is left not knowing

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Closes gaps in:** DR-2606 (who serves when), DR-2607 (people are told), DR-2608 (giving clothes)

## Context

"Take the workflows and understand them and make sure that those work." Three steps were written down as still open: a time taken away told nobody, the bus and the choir did not warn about two places at once, and a clothes pickup had no day or time.

## What was measured

- Taking a time away erased it and everybody on it, so there was nobody left to tell.
- The bus schedule put a driver on with one tap and looked at no other ministry. The choir's schedule names a day and not people; what it does keep about a person is the days they are away, and nothing outside the choir read those.
- A giver could ask for a pickup, and the only place for a day was a note.

## Decision

1. A time is called off, not erased. Whoever was on it, or on a later week of it, is told once.
2. The bus coordinator is told where else a driver is before the driver is put on, and may still go ahead.
3. A day a person told the choir they are away counts for every ministry. It says they are away, and never why.
4. Whoever runs the clothes ministry sets the day and time of a pickup. The giver is told, and told again if it changes.

**Kept and changed.** From DR-2606: `serving_all` leaves out what is called off, `serving_clash` adds days away, `shift_drop` calls off, `shift_put` refuses a time called off. From DR-2607: `serve_to_ring` adds who hears a time is off. From DR-2608: `clothes_i_gave` and `clothes_gifts` add the pickup time, and `clothes_to_ring` rings for it. Who may read, plan, answer and be rung is word for word as it was.

## Impact

Nobody drives in for a time that is off, and nobody waits at home not knowing when we are coming.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Ministries page, each space, the bus schedule, Being given, Give clothes | done |
| Every person | Whoever leads, the coordinator, a driver, a giver, somebody not on the team | done |
| Not in the app yet | The Order of Service names people by hand and is not tied to these times | open; re-review: 2027-01-14 |
| What was already there | Every schedule and roster | kept |
| What could be lost | Nothing: a time called off is kept in the database | done |
| Every road in | The same buttons as before | done |
| When it fails | The bus check that cannot be made lets the driver be put on, as before | done |
| Who watches it | `0478-nobody-is-left-not-knowing-smoke.sql`, `nobody-is-left-not-knowing.test.jsx` | done |
| Signed in as them | A real time called off, and the phone that hears it | open: Darrell; re-review: 2027-01-04 |

## Verification

In the database: a driver on security from 10 to 12 is named to the bus coordinator for a 9:45 run and not for one done at 10; a day away shows with no reason; three weeks called off told the one person once; a giver could not set their own pickup.
