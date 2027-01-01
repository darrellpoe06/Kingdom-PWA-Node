# DR-2622 — See the seats, and try it, before a movie night

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2583 (movie night has seats), DR-2588 (seats, then you, then the ticket), DR-2614 (the sanctuary is drawn as it looks)

## Context

"Where's the seating chart for the movie night? I don't even see it... I'd like to be able to click and see this is the potential seats you can get." And: "We need to be able to test that before we have a movie night."

The chart was drawn only inside an open movie night. None is set, so nobody could see it, and the only way to try it was to open a real one to the public.

## What was measured

- The live page, from his phone at 6:22 PM on December 31, 2026: "No movie night is open yet", and no picture of the room.
- `MovieNight.jsx` drew `SeatMap` only inside an open night (`OneNight`), and on a ticket. The church's list had no movie night that day.

## Decision

1. With no night open, the Movie Night page shows the sanctuary and its seats to anybody, signed in or not. A tap opens the rows, and says what a seat is called. Nothing is held.
2. Whoever runs movie night has "Try it before a movie night": seats, name, ticket, and the gift marked as come, with a $5 gift or free. It uses the same screens people get.
3. The practice answers from the page's own memory. It never asks the church's list, keeps no code on the phone, and shows no link to give.

## Impact

`BeforeANight.jsx` and `movie-practice.js` are new; `MovieNight.jsx` shows them. The database is not touched.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Movie Night page on a phone and a computer. The church's home page still says nothing of the seats with no night set, as before | done |
| Every person | A visitor sees the seats; whoever runs the night sees the practice too | done |
| What was already there | The seat map, the picture of the room, the steps and the ticket, all used as they are and not copied | done |
| What could be lost | Nothing was taken away. With a night open the page is as it was, with the practice added for whoever runs it | done |
| Every road in | Church, then Movie Night, in both the church's app and PoeTech; the page is the same one | done |
| When it fails | The seats and the practice need no answer from the church's list. When the list cannot be read, the page says so and does not claim there is no night | done |
| Who watches it | `movie-night-has-seats.test.jsx`, on every change | done |
| Signed in as them | Tried in a browser as a visitor sees it and as whoever runs it sees it, with the church's list stood in for. Not yet looked at signed in on the live site | open: look at it live; re-review: 2027-01-08 |
| Not in the app yet | The practice does not try the real list, so two people asking for one seat at once is proven by the database's own test and not here | kept: a real night is the only place that happens; re-review: 2027-01-31 |

## Verification

`movie-night-has-seats.test.jsx`: a visitor opens the seats and nothing is asked for; the practice goes from a seat to a ticket to a gift, with no call to the church's list, no link out, and no code kept. Looked at in Chrome at a phone's width.
