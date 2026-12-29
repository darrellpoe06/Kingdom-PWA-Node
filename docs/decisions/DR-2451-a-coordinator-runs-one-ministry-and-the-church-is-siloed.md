# DR-2451: A coordinator runs one ministry, and the church's people are siloed

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:01 and 12:05 CT
- **Extends:** DR-0180 (the bus ministry), DR-0172 (a phone and a PIN), DR-0187 (invites cost nothing), DR-0060 (tenancy), DR-1032 and DR-1053 (a read that could not be made is not a no), DR-2424 (classes)
- **Word:** Exodus 18:21-22; Acts 6:3

## Context

Deacon Anderson manages the bus ministry and is getting the app today. Darrell asked that he run it without access to what he does not need, and that every administrator and teacher added to the Love Corner app be siloed.

## What was measured

- Only a church owner or admin could change anything on the page. "Coordinator" on the driver list was a word, the "Bus ministry" box under Members opened nothing here, and a phone number on the list never reached a sign-in.
- Darrell, an owner, was shown the rider's page on a weak signal. A read that failed was drawn as a no.
- A row for a family, a landlord and another church was put in 263 of the 299 tables that belong to a space. No admin, teacher, coordinator or member of the church read one, apart from four tables that are public on purpose.
- The test database had loaded without the real rights rules since two stand-ins returned the wrong type; 9 migrations were skipped there. Now 2 are.

## Impact

Deacon Anderson, drivers, riders, the church office, teachers, and every church on the platform.

## Decision

1. **Runs the bus:** the office, a member seated as coordinator, his assistants and dispatch, or a member given the Bus ministry box (0412). They keep drivers, routes, vans, the schedule, reminders and ride requests.
2. **Only the office** makes, changes or removes a coordinator, and only the office brings a person into the church.
3. **One step, and no phone number needed (12:14 and 12:17 CT).** Save makes the invite: a code to scan off the screen, or a link any app can carry over Wi-Fi. Whoever opens it and signs in is seated. It works once, ends in 14 days, is kept only as a fingerprint, and the office trying it does not use it up. Someone already in the church app is picked by name, with nothing to send.
   A person who signed in by phone can also be found by number; then someone looks at who was found and says yes, because a phone sign-in is not proven by a text. All of it is on the audit record.
   **This narrows DR-0187 for ministry seats only.** That record asks the office to approve a second time after an invite is claimed. Here the office has already named the person and the one ministry, the seat opens no office powers, and the list shows who is connected with Remove beside it. Family and admin invites still need the second yes.
4. A coordinator and a teacher are ordinary members with one ministry added. They are never made admins for it.
5. In a church space, its books, giving, legal matters and people's records are read by the office, and by whoever wrote the row (0413). A prayer request is read by those it was given to. No other kind of space changes.
6. The page says it is checking, or could not ask, and never shows a leader the rider's page for a slow signal.
7. **A name carries its title** (Bishop, Elder, Deacon and the rest), then first and last. The title is an honor and opens nothing. The job opens the door, and each job says what it is responsible for (12:25 CT).
8. **His side was walked on a new phone.** The first button on the sign-in sheet, "Sign in with your phone", shows a code to scan with another phone. In a hand it now comes last; on a television or a laptop it is where it was.
   At 1:35 PM he added the coordinator and no invite came up: the list had shown the name before its save answered. The invite now opens either way, says the person is on the list, and says nothing has been sent yet.
9. **The silo test runs on every change**, over every table, as each kind of person. A new table is in it from its first day.

10. **Closed on the live database at 3:01 PM.** 0413 merged at 12:54 PM, but the live prayer table has a different shape from the test copy's, so the house did not take the rule until it fit both. A request the page calls private is read only by its writer, and by the office once it is marked to share. All 15 of the listed tables that exist on the live database carry the rule. The test copy now has the live prayer table.
11. **Live means the house has it.** A finished deploy is not proof that a migration landed. The house's own replay report is read before anyone is told.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A new ride request does not ring the coordinator's phone | agent | closed by DR-2453 |
| Someone new to the app, not yet in the church, cannot send a ride request | agent | closed by DR-2453 |
| 36 tables refuse a made-up row, so the silo test does not try them | agent | closed between spaces by DR-2506, which tries 404; the ministries inside the church: open; re-review: 2027-01-03 |
| The other ministries have rosters and no one who runs only that one | agent | open: the same rule for each; re-review: 2027-01-05 |
| Titles (Bishop, Assistant Pastor, Elder, Deacon) are part of the name here; kept on the person by DR-2457; each ministry's jobs and duties are still to come (12:20, 12:25 CT) | agent | open: jobs and duties for each ministry; re-review: 2026-12-29 |
| An admin opens everything in the church. He wants to choose what each person opens, administrators too (12:20 CT) | agent | closed by DR-2455 |
| The app waits for the network before showing what the phone holds | agent | closed by DR-2452 |

## Verification

`0412-a-coordinator-runs-the-bus-smoke.sql` and `scripts/silo-every-table.sql` on the whole database, the second broken four ways on purpose and each caught; `a-coordinator-runs-the-bus.test.jsx`.
