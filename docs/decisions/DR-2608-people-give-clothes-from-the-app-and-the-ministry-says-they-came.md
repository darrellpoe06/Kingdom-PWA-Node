# DR-2608 — People give clothes from the app, and the ministry says they came

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2586 (what came in and who it went to), DR-2607 (each step tells the next person)

## Context

"People in the app can actually take pictures of their own clothes and upload it, and then Deacon Clarence Smith can then approve that they did receive what the person put in there... So you would know who gave it, when they gave it... and also who got it, and then the whole process."

## What was measured

Only whoever runs the ministry could write down what came in, and who it was from was typed by hand. A giver had no way to say it was coming or to know it came. Who a thing went to was kept but not shown beside it.

## Decision

1. Anybody signed in taps Give clothes on the Clothes Ministry: pictures, what it is, for whom, size, how many, and whether they bring it or ask us to pick it up.
2. It is not on the shelf until whoever runs the ministry says it came, and how many really did. Then it is there with who gave it, the day, and the same pictures.
3. They may say it is one the ministry cannot use, and write a line back.
4. Both sides are told on their phones. A lock screen says no name.
5. Beside each thing on the shelf the ministry sees who it went to and when. The giver sees how many of theirs have gone to somebody, and never who.
6. A giver may take a gift back until it is answered.

**Kept.** DR-2586's shelf, its counts, giving to a person, and who may open it are unchanged.

## Impact

One coat can be followed from the person who gave it to the person who got it, with nobody writing it twice.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The card, the ministry's space, the clothes tab | done |
| Every person | A giver with no seat in the church, a member, whoever runs it, the office, a stranger | done |
| Not in the app yet | A place and time for a pickup; today it is written in the note | open; re-review: 2027-01-14 |
| What was already there | Everything in the clothes tab | kept |
| What could be lost | A thing taken off the shelf by mistake | its gift waits for an answer again |
| Every road in | Camera, the phone's photos, a computer | done |
| When it fails | A picture that does not go sends nothing, and the words stay | done |
| Who watches it | `0477-people-give-clothes-smoke.sql`, `give-clothes-from-the-app.test.jsx` | done |
| Signed in as them | A real gift, and the deacon's yes | open: Darrell opens the clothes area for him; re-review: 2027-01-04 |

## Verification

In the database: a giver with no seat offered three coats, two were received, one was given out, and the giver read two came and one gone with no name; a member read none of it, nor the picture; nobody answered their own gift without running the ministry. In a phone-sized browser everything fits and every control is 44 px or more.
