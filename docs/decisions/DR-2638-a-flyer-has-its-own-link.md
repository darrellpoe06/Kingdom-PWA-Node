# DR-2638: A flyer has its own link, and it opens in the Love Corner app

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (one new public page and a button on the calendar)
- **Type:** feature
**Area:** `app/src/lib/flyer-link.js`, `app/functions/_lib/flyer-page.js`, `app/functions/lovecorner/flyer/`, `LiveCalendar.jsx`, `CalendarThing.jsx`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 3:05 to 3:08 AM Central, with one of the church's texted links.
**Pairs with:** DR-2634 (the open calendar), DR-2630 (flyers on their days), DR-1751 (the lesson's short link)

## Context

The church texts people links to a page on its texting service. The page holds one flyer and nothing else. He wants the same thing to open in the Love Corner app, so a person sees the flyer and is already in the app.

## What was measured

- The link he sent leads to a page with the church's mark, one picture and no links: Free Back to School Haircuts, Sunday, January 3, 12:30 to 2:30 PM.
- That flyer is already on our calendar for that day, read from the church's website (0486).

## Decision

1. **Each thing the whole community may see has a link:** `/lovecorner/flyer/270103-ab12cd`, the day and the start of its id.
2. **In a text it shows the flyer's picture, its name and its day.** A tap opens the Love Corner calendar on that day with the flyer up, and no sign-in.
3. **"Send this flyer"** is on every such thing for everybody. It opens the phone's own share sheet, or copies the link where there is none. The app sends nothing itself.
4. **A link never shows more than the open calendar does.** What is for the church only, or one team, has none.
5. **A link never fails.** If the flyer is gone or cannot be read, the calendar opens on its day and says so.

## Impact

The office can put our link in the texts it already sends, and each one brings people into the church's own app.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The church calendar, in both apps that show it, and the page a text shows | done |
| Every person | Visitor, member, leader, office | done |
| Not in the app yet | A flyer that is not on the website: the office adds its picture from the phone | open; re-review: 2027-01-02 |
| Not in the app yet | Texting a whole list from the app; sending texts costs money, so it is his to decide | open; re-review: 2027-01-15 |
| What was already there | The calendar opens as it always did with no flyer in the address | kept |
| What could be lost | Nothing is taken away; the texting service’s own links still work | done |
| Every road in | The text, the share sheet, a copied link, an old link | done |
| When it fails | The calendar opens on the day and says so | done |
| Who watches it | `a-flyer-has-its-own-link.test.jsx` | done |
| Signed in as them | A visitor on a phone, from a real text, after it lands | open; re-review: 2027-01-02 |

## Verification

`a-flyer-has-its-own-link.test.jsx`: the code both ways, the page in a text, the app opening in another month with no sign-in, a flyer taken off, and the house not answering.
