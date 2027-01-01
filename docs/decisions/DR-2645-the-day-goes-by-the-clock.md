# DR-2645: The day’s cards go by the clock, and no service is a blank card

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A
- **Type:** feature
**Area:** `CalendarViews.jsx`, `live-calendar.js` (`faceOf`)
**Asked for by:** Darrell, in the build channel, 2027-01-01, 10:58 AM Central, with January 3 open.
**Pairs with:** DR-2630 (the cards), DR-2634

## Context

Haircuts at 12:30 stood before Sunday Worship at 11:00, and Sunday Worship was a plain green box.

## What was measured

The cards put whatever had a flyer first. A weekly service has no flyer of its own.

## Decision

1. **By the clock, left to right.**
2. **A service shows Bishop Gwin:** the portrait the Institute uses.
3. **A different flyer wins:** one put on the calendar for that same hour, such as a guest’s, is what that service shows.
4. **Any other church day with no flyer shows the church’s seal.** Nobody’s money, homes or projects are given the church’s picture.
5. The month’s squares stay as they are, so a special flyer still stands out.

## Impact

The day reads in the order it happens, and looks like the church.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The open day under the month, and the day’s own cards, in both apps | done |
| Every person | Everybody, signed in or not | done |
| Not in the app yet | Wednesday Bible Study shows the Bishop too; its own picture when the office has one | open; re-review: 2027-01-08 |
| What was already there | Flyers, as before | kept |
| What could be lost | Nothing on a day is hidden | done |
| Every road in | The office puts a guest’s flyer on at the service’s hour | done |
| When it fails | A picture that will not load leaves the name and the time | done |
| Who watches it | `one-live-calendar.test.jsx` | done |
| Signed in as them | January 3 on a phone | open; re-review: 2027-01-02 |

## Verification

`one-live-calendar.test.jsx`.
