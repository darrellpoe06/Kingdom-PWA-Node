# DR-2029 — The Bible has its own door in the menu

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Navigation (More menu, sidebar) / Scripture
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-1424, DR-2027, DR-0065, DR-0076

## Context

Darrell, 2026-12-17, with a screenshot of the phone's More menu: the Soul
group listed Church, Study, Library, Store, Academy, Learn and Institute, and
no Bible. The Bible reader sat two taps deep: Church, then its Scripture tab.

## What was measured

`NAV_QUICK_LINKS` in `app/src/lib/nav-items.jsx` held two doors, Learn and
Institute (DR-1424). The Bible reader is the Church section's `scripture` tab.

## Impact

The Word is the center of the house, and the menu did not name it.

## Decision

The Bible is a quick link in the Soul group, first among the doors. It opens
the Church section on its Scripture tab. It is a door, not a section: no new
id in the navigation contract, and it shows only where Church is in the
reader's list, so it is gated exactly as Church is.

## Verification

`learn-is-a-quick-link-under-soul.test.jsx` proves the Bible door is first in
Soul, opens `church` on `scripture`, stays out of the section ids, and is
absent when Church is absent. Not yet seen on a phone.

re-review: 2026-12-19 — see it on the live menu on a phone.
