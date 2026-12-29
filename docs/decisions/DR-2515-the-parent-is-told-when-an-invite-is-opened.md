# DR-2515: The parent is told when an invite is opened

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (a yes nobody knew was being waited for)
**Type:** defect
**Area:** `app/src/lib/arrivals.js`, `app/src/lib/arrivals-watch.js`, `app/src/components/AccessUsageMetrics.jsx`, `app/src/components/FamilyInvitePanel.jsx`, `scripts/e2e/practice-people.mjs`
**Sent in by:** Darrell, 2026-12-28, 8:06 PM CT: "make sure all these workflows work well and don't have any gaps."
**Pairs with:** DR-0187, DR-2502, DR-2514

## Context

DR-0187 has the parent approve each person who claims an invite. Nothing told the parent that somebody had. They had to open Admin, then Invites and access, then press Refresh. The dated gap of DR-2514.

## What was measured

Walked on a phone in the practice copy. The invited person claims; the parent signs in on another phone, is told, lands on the approval and presses Approve; the invited person is then a member, by the name they gave.

## Decision

1. The bell carries one line, "Somebody opened your invite and waits for your yes", to the owners and admins of that space, in PoeTech only. The lock screen names nobody.
2. It opens the approval itself, not the front of Admin.
3. DR-0187 stands: nobody is in before the yes. The count stays until it is given.

## Impact

Claims already waiting show the first time the parent opens PoeTech. The database is unchanged: it reads `list_pending_claims`, which only owners and admins may.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the bell and the approval | both | closed |
| Every person: parent and invited person walked | done | closed |
| Not in the app yet: the invited person is not told they were approved | their next opening shows the family | open: re-review: 2027-01-04 |
| What was already there: both approval lists in Admin | untouched | closed |
| What could be lost: a claim never answered | it stays on the count | closed |
| Every road in: email or cell account | both claim | closed |
| When it fails: the claims cannot be read | the last picture stands | closed |
| Who watches it: every release | the walk runs on every change | closed |
| Signed in as them: parent, invited person | walked from link to approval | closed |

## Verification

`practice-people.mjs --only=family`, `arrivals.test.js`, `what-a-customer-asked-for-reaches-the-shop.test.jsx`.
