# DR-2587 — What the church office keeps putting up has a place in the app

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-1550 (the website read into the app), DR-1596 (what the office posts is kept), DR-2583 (Movie Night)

## Context

"You're not a good crawler of a website... Figure out what we actually do have on the website and what they constantly keep putting up, so that way we can have a location for it inside of the Church of the Living God app." He sent the class points page and the trivia page, and photos of the sanctuary for its seats.

## What was measured

- The site map lists 635 addresses. 57 standing pages were read. Nearly all the rest are Bible trivia posts, a question and an answer each week since August 2021.
- The app read five pages: home, calendar, letters, current events and previous events.
- Put up again and again, and never read: the Bible study class points (one page, replaced every week, so the week before was lost), the Bible trivia, and the Bible reading weeks. The newest class points and trivia were dated December 30, 2026.
- The website turns away a reader that asks quickly. The app asked once an hour for a page, and an old copy could stand an hour more. Now it asks every ten minutes, reads again when a person comes back to the app, and shows the last good page if it is turned away.

## Decision

1. A tab, From the Office, holds it all: this week's class points, the Bible trivia, the calendar, letter and flyers, the Bible reading, and the standing pages (services to watch again, ways to serve, openings, the Givers Creed, events that have passed).
2. A trivia question shows first and its answer only when asked for. Every older week is there, a page at a time, read from the website when somebody asks.
3. Each week's class points are kept in the church's archive before the office replaces them.
4. The church's front page has a button to it beside the calendar, letter and flyers.
5. A page that cannot be read says so, offers to try again, and links to the website.
6. Movie Night can start the sanctuary with 356 seats counted from photos: 105 on the left, 126 and 125 in the middle. The right side and the balcony are typed in once somebody counts them.

## Impact

People find the week's study without leaving the app, and the office changes nothing about how it works.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The tab, the phone's sheet, the front page's board, the archive, help | done |
| Every person | A visitor with no account sees it all; the archive stays for signed-in members | done |
| Not in the app yet | Answering the trivia or writing notes on the points in the app | open; re-review: 2027-01-14 |
| Not in the app yet | The old event albums from 2018 to 2024 | open: they are years old and stand on the website; re-review: 2027-02-01 |
| What was already there | The calendar, letter, flyers and archive | unchanged |
| What could be lost | Class points from weeks before today | gone from the website; the archive keeps them from now on |
| Every road in | The church tabs, All Features, the front page | done |
| When it fails | It says so and keeps the way to the website | done |
| Who watches it | `the-office-posts-have-a-place.test.jsx`, `0468-…-smoke.sql`, `movie-night-has-seats.test.jsx` | done |
| Signed in as them | On his phone | open: Darrell; re-review: 2027-01-04 |

## Verification

By test on markup shaped as the site's own, by reading the live site on 2026-12-31, and by photo at phone size.
