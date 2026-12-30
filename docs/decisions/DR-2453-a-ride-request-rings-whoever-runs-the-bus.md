# DR-2453: A ride request rings whoever runs the bus

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:20 CT: the coordinator and those who support him must be able to do the work
- **Extends:** DR-2451 (the bus ministry), DR-2400 (a message rings the phone it is for), DR-0728 (one yes on a phone)
- **Word:** Galatians 6:2

## Context

A coordinator can only plan a pickup he knows about. Two gaps were left open by DR-2451 for this.

## What was measured

- A ride request was saved and nobody's phone rang. The coordinator saw it only if he opened the page.
- Someone signed in who is not in the church yet was told to ask the office to add them first. A person new to the church is the one most likely to need the ride.
- When the coordinator set a pickup, the rider was not told.

## Impact

Deacon Anderson, his assistants and dispatch, riders, and anyone new who needs a way to church.

## Decision

1. A new request rings the coordinator, his assistants and dispatch, once. Where nobody is seated, it rings the office (0414).
2. When the ministry answers, schedules or declines a ride, the rider's phone rings.
3. The lock screen says there is a request, never who asked or where they live. The tap opens the bus page.
4. A person's own choice of quiet, and quiet days, are kept.
5. Anyone signed in can ask for a ride, three in a day. It joins them to nothing: they read their own request and no other row of the church.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A phone rings only after its owner says yes to notifications in the app | Deacon Anderson | open: ask for it on the bus page once he is in; re-review: 2026-12-29 |
| Someone not in the church cannot cancel their own request from the app | agent | open: a cancel that needs no seat; re-review: 2027-01-03 |

## Verification

`0414-a-ride-request-rings-smoke.sql` on the whole database; `a-ride-request-rings-the-coordinator.test.js`.
