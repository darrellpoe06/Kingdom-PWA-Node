# DR-2402 — Whose phone can ring is shown, and the app's own reminders ring

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell
- **Extends:** DR-2400 (a message rings the phone it is for), DR-2395 (everyone, or only the ones you pick)

## Context

Darrell, 2026-12-25, asked to notify the tenants he picks. DR-2400 rings them, but only where they said yes to notifications, and he could not see who that is. It named two gaps; this closes them.

## What was measured

- The picker said "has not signed in" and nothing about a signed-in tenant whose phone stays silent. The text buttons after sending left that tenant out.
- The house clock (a step in `site-health.yml`) sends reminders with no app open, and nothing asked for the ring.

## Impact

A landlord could believe a tenant was told when no phone rang.

## Decision

1. Beside each tenant in the picker: phone will ring, phone will not ring, or has not signed in. "Phone will not ring" is also a quick pick.
2. After sending, it says how many will hear a phone ring, and offers a text to every one who will not.
3. It never says why a phone will not ring. A person's own choice of quiet stays theirs. A tenant cannot read any of this.
4. A phone counts when it belongs to the tenant, to their household, or to an account joined to theirs.
5. After the clock sends reminders it asks for the ring. That request names nobody. (Until DR-2701 only what the app itself sent could ring from it; now a message that never rang does too.) Reminders themselves stay off until an owner turns them on.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| No real tenant's phone has been seen to ring | Darrell | open: carried from DR-2400; re-review: 2027-01-02 |
| A tenant is offered notifications only by the app's general card | agent | closed 2026-12-26: DR-2412 asks once in their own Messages |

## Verification

- `0407-can-ring-smoke.sql`: a household phone, a joined account, a stranger, a quiet choice, a phone that is gone, a tenant refused, and the clock ringing only for the app's own.
- `a-message-rings-the-phone-it-is-for.test.js`, `every-property-at-once.test.jsx`.
