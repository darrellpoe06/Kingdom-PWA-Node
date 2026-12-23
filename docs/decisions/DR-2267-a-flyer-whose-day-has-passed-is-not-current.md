# DR-2267: A flyer whose day has passed is not a current event

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (what one church panel reads and shows; no table, grant or policy)
**Type:** fix
**Area:** `app/functions/api/church-site.js`; `app/src/lib/church-site.js`, `church-flyers.js`; `app/src/components/lovecorner/ChurchOfficeBoard.jsx`, `ChurchHome.jsx`
**Sent in by:** Darrell, 2026-12-23, with a screenshot of a December 13 flyer under "Current events": "Current events from the live site isn't working appropriately... we have an older flyer... why..."
**Reserved:** `refs/heads/reserve/dr-2267` on origin.
**Pairs with:** DR-1550 (the church website in the app), DR-1585 (the calendar as events)

## Context

The app copies the Current Events page of the church's own website.

## What was measured

Read in a browser on 2026-12-23:

- The page's slideshow holds 26 flyers. Our relay returned one: the slideshow names its pictures in a script without `/uploads/`, and only the page's preview picture matched.
- The two newest are for December 13 and December 20. The office has posted none for a later day.
- The office's calendar does hold what is next: New Year's Eve worship on December 31.

## Impact

A member read a service ten days gone as current, and never saw the New Year's Eve service.

## Decision

- **The relay reads every slide**, in the office's order.
- **A flyer's day is learned from the church calendar, by name**, or from a date in its file name. Past its day, it moves under "Earlier flyers".
- **"Coming up" leads with the next events on the church calendar**, flyer or not.
- **A newest flyer nobody can date** (a visitor who is not signed in cannot read the calendar) is called the latest, never current.
- The daily archive still keeps what it kept; the slides come in a field of their own.

## Verification

- `a-flyer-whose-day-has-passed-is-not-current.test.jsx` uses the office's own file names from that day.
