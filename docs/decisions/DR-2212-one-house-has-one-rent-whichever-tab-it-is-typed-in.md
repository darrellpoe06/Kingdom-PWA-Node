# DR-2212: One house has one rent, whichever tab it is typed in

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B
**Type:** bug fix
**Area:** migration `0354`, `app/src/modules/properties/cloud.js`, `PropertiesApp.jsx`
**Sent in by:** Darrell, 2026-12-22, on 1508 Holly Hill: "Properties tab and Real Estate tabs... should be connected... when the rental amount changes on either it does not change the other"
**Reserved:** `refs/heads/reserve/dr-2212` on origin.
**Pairs with:** DR-1239, DR-0394, DR-2177

## Context

A door's record holds the rent and an advertised price copied from it. The public listing on the Properties tab shows the advertised price first. DR-1239 made the Properties form carry an edit onto it; the Real Estate form was never told.

## What was measured

- Real Estate to Properties: the Real Estate save writes `monthly_rent` alone, and the latest `public_vacancies()` (0288) reads `listed_rent` first.
- Properties to Real Estate: a Properties save set no `updated_at`. Real Estate keeps the newer copy of a door, so any earlier edit of its own won. The new test shows the rent staying at 1300.
- A rent changed on a lease reached neither the door nor the listing.
- The live rows were not read; this session has no road to that database.

## Impact

He sees one figure, and a renter is quoted the current one.

## Decision

1. In the database, a new rent carries the advertised price with it on any door ever listed. A save that names its own price is obeyed. A 0 means not entered and changes nothing.
2. A Properties save of anything Real Estate also shows is stamped with its time.
3. A rent changed on a home's only active lease becomes the door's rent. Homes let by the room are left alone.
4. A rent typed on the door never changes a lease, because that is what a tenant owes.
5. Doors whose two figures already differ take the rent. Advertising a door again starts from the rent too.

## Verification

- `0354-one-house-one-rent-smoke.sql` on PostgreSQL 16, in CI's door job after the whole chain. With either trigger off it fails.
- `one-house-has-one-rent.test.js`, with the unstamped save as the case it catches.
