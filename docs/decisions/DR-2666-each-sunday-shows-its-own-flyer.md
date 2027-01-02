# DR-2666: Each Sunday shows its own flyer, and a new one on the website is taken within 15 minutes

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A (calendar cards, the church website reader)
- **Type:** fix
**Area:** `app/src/lib/live-calendar.js`, `app/public/lovecorner/sundays/`, `infra/nas-church-archive/install.sh`, `scripts/church-site-archive-collect.mjs`
**Asked for by:** Darrell, 2027-01-01, 4:25 to 4:28 PM
**Pairs with:** DR-2645 (never a blank card), DR-2630 (flyers on their days), DR-1650 (the NAS reads the church’s website)

## Context

"We don’t want a close-up of just Bishop’s face. We want the whole image." Then: "we have a flyer pretty much for every Sunday for the speaker", and with Bishop Gwin speaking, "the basic flyer that we always use". Then: "Are we also watching for exactly when something’s published to the website?"

## What was measured

- The card used the 800-wide picture, which is a close crop; the 1200 one is the whole portrait.
- The speaker flyers go out as the picture in the church’s weekly email. The website did not have them on our calendar.
- The website was read every 6 hours, 2 on Wednesdays, so a new flyer could wait most of a day.

## Decision

1. **A Sunday shows the flyer made for it:** a guest’s on the calendar at that hour, else the office’s own for that Sunday, else the basic Sunday Worship Service flyer with Bishop Gwin.
2. **Six Sundays carry their own,** October 18 to December 20, 2026, copied from the emails as they were sent.
3. **Anywhere his portrait stands, it is the whole picture.**
4. **Every 15 minutes the NAS looks at the church’s pages.** A picture that was not there starts the full reading right then. A reading that fails is tried again in an hour.
5. The Youth Christmas flyer stands on its Sunday like the rest (Darrell, 4:36 PM; DR-2667).

## Impact

Anyone who opens the calendar sees who is speaking, and a flyer posted at noon is on its day before one.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The calendar cards in every app | done |
| Every person | Everybody | done |
| Not in the app yet | A flyer that is only in an email reaches the calendar when the office adds it or puts it on the website | open; re-review: 2027-01-03 |
| What was already there | The guest rule, the seal, the 6-hour pass | kept |
| What could be lost | Nothing | done |
| Every road in | The calendar, the day’s cards | done |
| When it fails | The basic flyer stands; the last reading stands | done |
| Who watches it | `one-live-calendar.test.jsx`, `church-archive-on-the-nas.test.js` | done |
| Signed in as them | The first look on the NAS, 5:03 PM: it ran, and the reading was refused (docker on this NAS takes no processor limit). The limit is gone; the same step then read the whole website there in 20 seconds | done |

## Verification

The pass is run for real against stand-ins: news starts it, no news does not, and a failing one does not repeat every 15 minutes.
