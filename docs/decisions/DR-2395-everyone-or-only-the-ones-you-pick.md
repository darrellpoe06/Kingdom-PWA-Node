# DR-2395 — Everyone, or only the ones you pick

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell
- **Extends:** DR-2310 (tell everyone), DR-2275 (a paper for each tenant)

## Context

Darrell, on Every property: "send out a notification for a late fee... to, say, 2 tenants who are late and not to everybody else... We want to be able to do everyone at the same time, but we also want to be able to do specific individual people, however we want to do it... On all opportunities."

## What was measured

The database could already send to a chosen list of homes. The screen started with everyone and hid the choice under "Leave one out". Managers and 1099 workers could only be told all together. A paper went to every tenant or none. A reminder the app sends by itself went to every tenant it matched.

## Impact

To tell two late tenants, he had to uncheck every other one, and one miss sent a late fee to somebody who paid.

## Decision

1. One picker everywhere: everyone, or only the ones you pick. Picking starts with nobody. Quick picks check the ones our record points to: rent not showing, still owe the rest, no form, lease ending, not signed in.
2. It is on Tell everyone, Team talk, a job on homes, a note on homes, a paper for tenants, and each automatic reminder.
3. One manager or worker can be written to by name. Only they, the sender and the owners read it.
4. Words to start from: rent is late, late fee, the rest of the rent, their form, we need to come in. The money ones check only the late tenants. A late fee waits until its amount is written, and says it is the one in their lease.
5. {name} and {home} are filled in for each person, and the first one is shown before sending.
6. "Late" means our record shows nothing for the month, never that they did not pay.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Sending to a few meant unchecking the rest | agent | closed |
| One worker or one manager could not be told alone | agent | closed |
| A tenant's phone does not ring for a message; it waits in the app, and those not signed in get a text button | agent | open: ring the phones that allowed it, as the applicant's does; re-review: 2026-12-27 |

## Verification

- `0404-pick-who-smoke.sql`: one of two tenants is told and the other has nothing; who is late on a day; one worker reads it, the manager and the other worker do not; nobody named is refused; a left-out home is not told or written down as told.
- `every-property-at-once.test.jsx`: every picker, pressed.
