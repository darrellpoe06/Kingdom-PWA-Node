# DR-2177: A blank cloud value never erases a typed rent or mortgage

**Date:** 2026-12-22
**Status:** Accepted (held for Darrell's review before merge: real money records)
**Tier:** B
**Type:** bug fix
**Area:** `app/src/lib/rentals-sync.js` (`mergeRemoteRentals`), `app/src/__tests__/rentals-sync.merge.test.js`
**Sent in by:** Darrell, 2026-10-28, from his phone: the Real Estate door keeps updating to zero. Rebuilt on current main 2026-12-22 after the decision record review found the fix unmerged.
**Reserved:** `refs/heads/reserve/dr-2177` on origin.
**Pairs with:** DR-0394 (a fresher local edit wins), DR-0076, DR-0103
**Replaces:** PR #2478, which carried this fix as DR-1277, was held on 2026-10-28 and now conflicts with main. That number never landed.

## Context

A rent typed on a device went back to zero after a sync. DR-0394 stopped a blank cloud value from erasing a typed one only when the two rows were the same age or the age was unknown. A newer cloud row still won, even when it carried 0.

## What was measured

- On 2026-12-22 the new test was added to main at `e8ecbae5f` with no fix. It failed: a typed rent of 1150 became 0. The other 15 cases passed.
- #2478 recorded on 2026-10-28 that the cloud held 0 for rent and mortgage on every door but one. That reading was not repeated here.

## Impact

A typed rent, rent collected or mortgage figure no longer disappears on a sync. One limit is accepted: a deliberate 0 set on one device does not travel to another, because the app reads 0 as not entered. A vacant door is carried by its status.

## Decision

1. For `rent`, `actual` and the mortgage balance, rate, monthly payment and escrow, a blank or 0 cloud value never replaces a real local one, whichever row is newer.
2. A newer cloud row with a real figure still wins.
3. Every other field keeps the DR-0394 rule, so a tenant name cleared on another device is still cleared.

## Not done

- Figures already lost are not restored. They need typing again, or a device that still holds them.
- Why typed figures did not reach the cloud for most doors is a separate fault, not found here. `re-review: 2026-12-29`

## Verification

- Two new cases: a newer blank row keeps the typed figures (proven to catch, above), and a newer real figure still lands.
- 137 tests pass across the 12 files that touch the rent and lease sync.
- After merge: type a rent on one device, open the app on a second, return to the first, and the rent is still there.
