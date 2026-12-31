# DR-2577 — A home's messages stay on that home

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-0904 (a door's own tenancy is not another door's), DR-1167 (the landlord reads every tenancy a door has had), DR-2278 (who is waiting, at the top)

## Context

On 1003 Koehn Drive's Messages tab: "What happens when you send messages... why do we see messages for one property in another etc?!"

## What was measured

- Sending was right. A message is written to the tenancy of the home it is sent from, and a tenancy is on one home (`sendMessage` and `ensureDoor` in `PropertiesApp.jsx`).
- Reading was not. The landlord's read of a home asks for every tenancy that home has had. That list came from the home open before until the new home's list arrived. If the older home's list arrived last, it stayed.
- A read that failed left the last home's messages on screen under the new home's name.
- The "rental forms are waiting on you" banner covers every home, as DR-2278 asked. It sits above every home's tabs and did not say so. On 1003 Koehn it named 1508 Holly Hill.
- Reproduced with two homes in `a-homes-messages-stay-on-that-home.test.jsx`. Koehn's message showed on Holly Hill (2 of 3 failed before the fix).

## Decision

1. A home's data is stamped with the home it was read for. An answer for a home that is no longer open is dropped (`door-scope.js`).
2. The earlier tenancies asked for are this home's own: read for this home and naming it.
3. A home's record is shown only on the home it was read for. While its own read is on the way, nothing from the last home shows. A failed read shows nothing from the last home and says the history could not be read.
4. On a home's page, the banner opens "Every home:". It stays at the top, as before.

## Impact

Owner and manager, on every home's Messages, History, Work and Rent, which all read the same record. A tenant's read was already their own.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Messages, History, Work, Rent on a home; the banner on a home | done |
| Every person | Owner, manager; tenant unchanged | done |
| Not in the app yet | Nothing: the fix is in the app | done |
| What was already there | The banner stays at the top; earlier tenants' messages still show on their own home | kept |
| What could be lost | An earlier tenant's messages on their own home: still read, now only from that home | kept |
| Every road in | Picking a home from the list, a link to a home, the board's cards, Every property | done |
| When it fails | A failed read says it could not read, never the last home's | done |
| Live data | Whether any message was ever written to the wrong tenancy is not measured: the live database is on the NAS, and the cloud copy holds no messages | open; re-review: 2027-01-06 |
| Signed in as them | Owner on a phone, switching from 1003 Koehn to 1508 Holly Hill | open: Darrell; re-review: 2027-01-02 |
| Who watches it | `a-homes-messages-stay-on-that-home.test.jsx` | done |

## Verification

By test with two homes, a slow road and a failed read, proven to fail on the code before this change.
