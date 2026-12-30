# DR-2415 — A member is told before a home disappears

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (2026-12-25: only he, his wife or an admin delete for good); the gap named in DR-2396
- **Extends:** DR-2396

## Context

The database lets only an owner or an admin delete a home. The Real Estate page in PoeTech did not know that.

## What was measured

- A member who pressed Delete saw the home go from the list. The database refused, and the home came back at the next load. Nothing was ever lost.
- The page never read who was asking.

## Impact

Members of the business who open Real Estate in PoeTech.

## Decision

1. Who is asking is read first. A member is told only an owner or an admin can delete a home, and nothing moves.
2. If that could not be read, nothing is deleted and the page says so.
3. An owner or an admin is asked as before.
4. A home kept only on the person's own device is still theirs to remove.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Any other Delete in PoeTech whose rule lives only in the database | agent | open: read each one; re-review: 2027-01-06 |

## Verification

`a-member-is-told-before-the-tap.test.js`.
