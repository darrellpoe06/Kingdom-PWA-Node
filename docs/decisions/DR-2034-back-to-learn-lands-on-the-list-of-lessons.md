# DR-2034 — Back to Learn lands on the list of lessons

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Learn (new look)
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-2031, DR-1606, DR-1699, DR-1741

## Context

Darrell, 2026-12-17: Back to Learn should be back to our list of lessons, and
the listing should be easy to get to.

## What was measured

Closing a lesson set the lesson aside and left the reader wherever the page
underneath happened to be: a cover, or the top of the home. The Learning Zone
front page had no door to the lesson list near its top; Browse All Lessons
sat far down the page.

## Impact

One tap out of a lesson, and one tap from the front of Learn, reach the list.
The front page itself stays as DR-1699 decided.

## Decision

1. Back to Learn, from a lesson and from a lesson's cover, lands on the list
   the reader came from: a course page, a shelf or a search where one is
   open; otherwise the Learn tools on the home, brought into view on the tab
   last used (Latest on a first visit, DR-1606).
2. The Learning Zone front page carries one button under its search box, All
   Lessons, Newest First, which opens the list on Latest.

## Verification

`back-to-learn-lands-on-the-list.test.jsx`. Not yet seen on a phone.

re-review: 2026-12-19
