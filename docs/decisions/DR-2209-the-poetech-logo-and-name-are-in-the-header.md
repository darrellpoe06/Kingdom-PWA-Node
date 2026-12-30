# DR-2209: The PoeTech logo and name are in the header

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B
**Type:** correction
**Area:** `poe-financial-mvp-v28.jsx` (header), `components/shell/BrandMark.jsx`, `TextSizeControl.jsx` (`BrandLockup`), `lib/app-doors.js`, `public/sw.js`, `lib/hub-camera.js`
**Sent in by:** Darrell, 2026-12-22, with his phone's header: "Still didn't get PoeTech logo back into the header"
**Reserved:** `refs/heads/reserve/dr-2209` on origin.
**Pairs with:** DR-2178, DR-0640, DR-1483

## Context

DR-2178 put the PoeTech name back by reversing one change. The header had carried the longer phrase at tablet width since before that change, so the reversal left it there, and his folding phone is that width.

## What was measured

- On build `010a1ed` his header, his tucked-away header and the tab row all read Family Operating Systems, with no logo.
- The same phrase named the app in its notifications, its offline page and the list of doors.
- The installed name was already right: his phone offered PoeTech. His wife's phone still offered the older name, read from the manifest before the fix.

## Impact

The name and the mark are the same on the home screen, in the header, in a notification and offline.

## Decision

1. The header, the tucked-away header and the tab row show the logo on the left and PoeTech beside it. At tablet width the phrase follows in smaller type, as the explanation.
2. The logo is the door's own icon, read from one list, so a church view shows the church's emblem.
3. Notifications, the offline page and the door list say PoeTech.

## Verification

- The tests that pinned the phrase as the name now pin PoeTech, and `header-layout.test.js` requires the logo before the name.
- Measured in a browser at 360, 728 and 1280 pixels wide: the logo loads and nothing runs off the side.
