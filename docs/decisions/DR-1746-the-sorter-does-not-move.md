# DR-1746: the sorter does not move

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — the Learn home, the control every reader presses
**Type:** orchestration
**Area:** `app/src/components/learn-studio/LessonsInOrder.jsx`, `app/src/__tests__/the-sorter-does-not-move.test.jsx` (new)
**Pairs with:** DR-1686 (pictures first — still held), DR-1661 (the lessons are first), DR-0075, DR-0076 §3
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01, on the Learn home with the Pictures/List strip and "Newest
first" in front of him: *"The top of the sorter keeps going opening the pictures
tab above the menu sorter and below for the list which is awkward... fix it...
asap!!!!!! It's confusing!!!!!!!!!!"* — with three screenshots.

## What was measured

`LessonsInOrder` rendered its control strip in **two** places:

- `{!picturesFirst && controls}` before the content, and
- `{picturesFirst && controls}` after it.

So the strip sat **above** the list in List and **below** the grid in Pictures.
The very control a reader presses to switch jumped from one side of the content
to the other under their finger. His second screenshot shows the consequence
plainly: in Pictures the strip ends the page with nothing beneath it — the grid
had already gone by, far above, and the toggle is stranded at the bottom with
one "every tool" row under it.

The split came from DR-1686's "start with the images... so the images below are
showing initially". That intent is served by the fold summary and the strip
being two short rows; it never required the control to move.

## Impact

One place for the controls, in both views: above what they control. A reader who
switches sees the strip stay where their finger left it, and Pictures no longer
ends the page.

## Decision

1. **The control strip renders once**, before the content, in both views.
2. **DR-1686 still holds** — the pictures are what follows the strip, and the
   fold summary above it is unchanged.
3. The list-only controls (Who is reading, Fold all) stay hidden in Pictures;
   only the **placement** changed, never which controls a view offers.

## Verification

- **Proven to catch:** restoring the split fails the reported case —
  `expected false to be true` on the strip preceding `inorder-pictures`.
- 4 cases: Pictures, List, exactly one strip in the document in each view, and
  a live switch from Pictures to List that keeps the strip above its content.
- 34 cases green across the four suites that render this component; lint clean.
