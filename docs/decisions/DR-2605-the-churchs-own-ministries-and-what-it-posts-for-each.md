# DR-2605 — The church's own ministries, and what it posts for each

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2604 (where each ministry works), DR-2587 (the website read into the app)

## Context

"We have all those ministries in the church. They're literally on the website. I wanted you to integrate the website, pull the data from that, and put it inside the ministries." On counseling and TLC Therapy Solutions: "Is that the same thing, same ministry? Sure. Yes, it is... take them to that as well."

## What was measured

- The website's site map was read whole on 2026-12-31. Its menu names no ministry. Four have a page the menu does not show: Single Mothers' Ministry, Sista Circle, TLC Kings, Youth Praise Dancers. Three post their own flyers on Current Events: GriefShare, Men's Fellowship, Women's Fellowship. None of the seven was in the app.
- The volunteer flyer on the Stay Connected page names twenty-one. All were already in the app.
- 36 pictures stood on Current Events. The app showed them together and tied none to a ministry.

## Decision

1. The seven join the one list. Each says only what the church's own page or flyer says.
2. A flyer finds its ministry by the name of its picture and shows on that card, read live. A flyer that names no ministry stays with Events & Special Programs.
3. Counseling Support opens TLC Therapy Solutions. Nothing about who tapped it is kept or told.
4. No name or photo from the website is copied into the code. Photo albums with children in them are not shown on a card.

## Impact

Twenty-nine ministry cards. What the office posts reaches the right team with nobody typing it twice.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The page, the families, the feedback list, search | done |
| Every person | Signed out as well; TLC's own door decides who is seen | done |
| Not in the app yet | Who leads the seven: the flyers name facilitators, and the office puts them on in the app | open: the office; re-review: 2027-01-07 |
| Not in the app yet | Whether each older group still meets: its page has no date | open: Darrell or the office; re-review: 2027-01-07 |
| What was already there | Every ministry and every flyer in From the Office | kept |
| What could be lost | A flyer named after nothing we know | it stays with Events |
| Every road in | The card, the family list, search | done |
| When it fails | The card stands without flyers | done |
| Who watches it | `church-ministries.test.jsx`, `flyer-roster-is-live.test.js` | done |
| Signed in as them | On his phone | open: Darrell; re-review: 2027-01-02 |

## Verification

The site's 57 standing pages and 22 of its pictures were read. The match was run on the live list of 36: GriefShare 2, Men 2, Women 2, Children 1, Youth 1, School Outreach 3.
