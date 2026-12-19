# DR-2071: The reviewer-mode banner is a slim bar that opens with one tap

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (steward-only overlay; presentation only)
**Type:** fix
**Area:** `app/src/lib/reviewer-mode.jsx`
**Sent in by:** Darrell, 2026-12-19: the reviewer banner took a third of the phone screen; make it hideable with a click.
**Reserved:** `refs/heads/reserve/dr-2071` on origin.
**Pairs with:** DR-0104, DR-1240

## Context

In reviewer mode the banner showed the lens name, a paragraph, two buttons and the recent-reviews strip, stacked above the app on every screen.

## Decision

1. The banner is one slim row by default: lens name, Exit, and a chevron that opens the explanation, the switch-lens button and the recent reviews.
2. The open or closed choice is kept on the device (`poe-reviewer-banner-open`).
3. Exit is in both states and is never hidable (DR-0104).

## Impact

Presentation only. No data, lens, or storage-of-records change. Tests: collapsed default, Exit present, toggle, remembered choice.
