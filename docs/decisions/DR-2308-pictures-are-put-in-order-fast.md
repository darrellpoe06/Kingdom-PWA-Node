# DR-2308 — Pictures are put in order fast

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-0160 (his order), DR-0947 (one refresh, not one per picture), DR-0274 (never move the screen)

## Context

"Why does it take so long to move a listing picture in the order you want? Can we just drag and move these? Is there an easier way than just a left or right arrow? It takes forever... keep that, and also add others."

## What was measured

Each arrow tap wrote, then reloaded the home and the whole board before the next tap could land. On a gallery never numbered, one tap wrote and reloaded once for every picture: 24 of each on the apartment he was arranging.

## Impact

Moving one picture from last to first took 23 waits.

## Decision

1. **The picture moves at once; the order is saved once,** after the last move (`arrange_photos`, 0374). A refused save puts them back and says why.
2. **The arrows stay.** Beside them, a place number takes a picture straight to a spot.
3. **"Set the order"** shows them all small: press, hold and drag, or tap them 1, 2, 3. A quick slide still scrolls the page and moves nothing.
4. **Ordering records never changes a home's front picture.**

## Verification

`pictures-are-put-in-order-fast.test.jsx` (three taps, one save) and the 0374 smoke (a stranger moves none; another home is untouched).

**re-review:** 2027-01-07, on his phone: whether the hold is long enough, and whether people drag or tap.
