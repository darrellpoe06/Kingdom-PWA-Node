# DR-2273: A paying home is a rented home, on every page

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-0870 (an empty unit's own file), DR-1169 (Real Estate), DR-2272
- **re-review:** 2026-12-30

## Context

Darrell: *"We only have the advertised places empty... the others we have their data and they pay currently... for all doors except the ones being advertised."*

## What was measured

On the live pages, over the same homes: the Doors board looked only for a tenancy record, so paying homes read "Available". Real Estate looked only at the word on the home, so advertised homes read "paying". Current tenants listed only homes with a name.

## Impact

A paying tenant's home was offered an application code and an Advertise button, and most tenants could not be found on the page that sends them their login.

## Decision

`lib/door-occupancy.js` answers for every page:

1. A tenant on record is rented, even while the home is advertised for the next one.
2. Advertised is empty.
3. Paying or late is rented, with or without a tenant written down. The Doors board then offers **Add the tenant**.
4. Anything else is empty. Fixing up and for sale keep their own words.

No home's record was changed.

## Verification

`a-paying-home-is-a-rented-home.test.js`, with made-up homes: eight paying and three advertised give the same count on each page.

## Follow-through, 2026-12-23

Read on the live site after the merge: Doors said 8 rented and 3 available, and Overview still said 1 lived in of 12. Overview now asks the same rule. It also counted the family's own home, which was wrong: DR-2288.
