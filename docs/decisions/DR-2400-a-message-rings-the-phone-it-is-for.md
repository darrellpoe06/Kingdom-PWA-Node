# DR-2400 — A message rings the phone it is for

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell
- **Extends:** DR-2395 (everyone, or only the ones you pick), DR-2278 (an application rings the office), DR-2387 (each person picks what rings)

## Context

Darrell, 2026-12-25: "send out, say, a notification for a late fee or a late this... to, say, 2 tenants who are late and not to everybody else." DR-2395 let him pick them. Their message then waited in the app until they opened it.

## What was measured

- A message to a tenant, to the office or to one worker rang no phone. Only a new application, a tenant form and an applicant's news did.
- The house has an outbox for rings (0220), but its sender is switched off, and its last six starts were four to seven hours apart. It could not ring a phone in time.
- `/api/rental-alert` rings a phone the moment something is saved, and it is on.

## Impact

A tenant told of a late fee did not know until they happened to look.

## Decision

1. When a message is saved, the phones it is for ring: from the family, a manager or a worker, the tenant and their household; from the tenant, the owners and the managers on that home; to the team, the ones it was written to. Every place a message is written does this, in Poe Properties and in PoeTech.
2. The database names who rings (`phones_to_ring`, 0406): only people who may already read it, never the one who wrote it, and once for each message. Only the site's own sender may ask.
3. The lock screen says there is a message. It never carries the words, a name or a home. A tap opens the messages for that home.
4. A person rings only on a phone where they said yes to notifications. Someone who chose quiet for "Someone writes to you", or keeps the day quiet, is left alone; the message is still there.
5. A message that could not be saved rings nobody, and a ring that fails never holds up the message.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| No real tenant's phone has been seen to ring | Darrell | open: he sends one to a home whose tenant agreed to test; re-review: 2027-01-02 |
| A tenant who has not signed in, or not turned notifications on, is not rung | agent | open: show beside each tenant whether their phone can ring; re-review: 2026-12-29 |
| A reminder the house clock sends while no one has the app open rings at the next opening within three hours, or not at all | agent | open: ring from the clock's own step before any reminder is turned on; re-review: 2026-12-29 |

## Verification

- `0406-phones-ring-smoke.sql`: two late tenants, a household, a tenant's answer, one worker by name, managers' talk, a quiet choice, an old message, once only, and a person refused.
- `a-message-rings-the-phone-it-is-for.test.js`: the real sender with real encryption to stand-in phones, and every place that writes a message.
