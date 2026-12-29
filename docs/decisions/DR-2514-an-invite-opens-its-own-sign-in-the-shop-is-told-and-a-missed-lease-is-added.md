# DR-2514: An invite opens its own sign-in, the shop is told, and a missed lease is added

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (three workflows that stopped short; nobody's access changes)
**Type:** defect
**Area:** `app/src/components/ClaimInviteBanner.jsx`, `app/src/lib/arrivals.js`, `app/src/lib/arrivals-watch.js`, `app/src/lib/shop-requests.js`, `app/src/lib/lease-sync.js`, `app/src/lib/rentals-sync.js`, `scripts/e2e/practice-people.mjs`
**Sent in by:** Darrell, 2026-12-28, 8:06 PM CT: "make sure all these workflows work well and don't have any gaps." 8:22 PM: "Gap analysis."
**Pairs with:** DR-0187, DR-0741, DR-2451, DR-2502, DR-2508, DR-2509

## Context

Dated gaps of DR-2502 and DR-2509: a family invitation walked as a stranger on a phone, the shop told when a customer asks, and the lease copy that never ran at sign-in.

## What was measured

- The family link opened a page that said "Sign in (top right)" under a full-screen "Who's using this device?" with sample names. The sign-in could not be reached. After signing in another way, the page did not notice until the link was opened again, and the welcome covered the Claim button.
- The shop's app already puts a number on its icon and rings the phone. Nothing told it about customers.
- `rentals-sync.js` handed the sweep an object where a list was read, so it stopped every time. The live database holds no lease at all (read 2026-12-29). The cloud's copy of a home holds no lease, so mended as written it would still have found none. It also wrote over a lease already kept.

## Decision

What was decided before, and how it stands:

| Decision | How it stands |
|---|---|
| DR-0187: the parent hands over the link, the person claims, the parent approves | kept. Nobody is in before the parent says yes |
| DR-2451: the bus invite opens its own sign-in | the family invite now does the same |
| DR-2509: requests lead the shop's Orders | kept, and the shop is now told |

1. The family link opens the sign-in itself. Signing in is heard at once. The invite stays above the welcome and the tour until it is claimed.
2. The shop is told of a customer's request, and of a message with no answer: one line each, in the shop's app and PoeTech only. The lock screen names nobody.
3. At sign-in a lease this device holds is added when the home has none. It never writes over a lease that is kept, never adds one for a tenant who has left, and never adds one that has ended.

## Impact

A home with no lease in the cloud may gain the one on the owner's own device. Nothing kept is changed.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: PoeTech, Moore Divahs, Poe Properties | done | closed |
| Every person: thirteen kinds walked | Moore class student and TLC colleague and office are not | open: re-review: 2026-12-31 |
| Not in the app yet: the parent is told that somebody claimed | done in DR-2515 | closed |
| What was already there: the Claim button and the parent's approval | untouched | closed |
| What could be lost: a newer lease written over by an old phone | cannot happen in the sweep | closed |
| Every road in: signed in already, new, or dismissed the sign-in | each reaches Claim | closed |
| When it fails: a lease or a list cannot be read | nothing is written, and the last picture stands | closed |
| Who watches it: every release | the walk runs on every change | closed |
| Signed in as them: invited person, shop, customer | walked | closed |

## Verification

`practice-people.mjs --only=family` and `--only=customer`, `lease-sync.test.js`, `what-a-customer-asked-for-reaches-the-shop.test.jsx`.
