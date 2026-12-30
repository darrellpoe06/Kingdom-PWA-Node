# DR-2263: "0 doors" is said only when the books said so, and homes load first

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (what one tab says and the order one page loads in; no table, grant or policy)
**Type:** fix
**Area:** `app/src/lib/table-sync.js` (`getDoorsInstanceId`); `app/src/lib/doors-loaded.js`; `app/src/components/RealEstateDoor.jsx`, `Rentals.jsx`, `PoePropertiesWelcome.jsx`; the load order in `poe-financial-mvp-v28.jsx`
**Sent in by:** Darrell, 2026-12-23, with a screenshot of Real Estate at "0 doors": "What happened to the doors!!!!?!!!!!!" Then: "No longer see each door!!!!!!!!"
**Reserved:** `refs/heads/reserve/dr-2263` on origin.
**Amends:** DR-0743, whose lookup answered a failure with the family instance.
**Pairs with:** DR-0076 (unknown is never zero), DR-0708 (sync freshness), DR-1169 (the Real Estate door)

## Context

No door was lost. The same page, signed in on another computer at the same hour, showed every one of them.

## What was measured

- Homes were read last, after some thirty other tables, among them the whole transaction ledger. An empty list was drawn as "0 doors" all that while.
- One failed lookup of the landlord's space was answered with the family's, which holds no homes, and that answer was kept until the page was reloaded.
- Which of the two happened on his device was not observed. Both end in the screen he sent, and both are closed.

## Impact

A family that opens the tab and reads "0 doors" believes its records are gone, and stops trusting every other figure on the page.

## Decision

- **Homes are read first**, before every other table.
- **A failed lookup is asked once more, then it fails.** It is never answered with a different space.
- **Zero is said only after the database answered in full with none.** Until then the tab says it is bringing in the homes, or that they did not load and nothing has been deleted; it tries again by itself three times, and "Load them now" asks at once.
- The four money cards under it line up.

## Verification

- `zero-doors-is-said-only-when-true.test.jsx` holds the three states, the retry, and the order.
- `the-doors-show-in-the-family-app.test.js`: a failed lookup never asks for the family instance, and the next ask finds the doors.
