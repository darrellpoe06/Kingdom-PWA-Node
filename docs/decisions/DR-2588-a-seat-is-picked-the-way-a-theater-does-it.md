# DR-2588 — A seat is picked the way a theater does it

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2583 (Movie Night)

## Context

He sent Phoenix Theatres, the local theater's company: "Inspired for process and picking seats." Then pictures of its seat page and of another seller's: "Something like this. However, we want to use the Church of the Living God as our foundation... so we know exactly when we are full... and they will walk directly to their seating."

## What was measured

Movie Night showed one part of the room at a time, as buttons with words. A person never saw the whole room, and the seats, the gift, the name and the number were all on one long page. After holding seats there was a code in a sentence, and nothing to show at the door.

## Decision

1. The whole room is drawn at once with the screen on top: every seat, which are gone and which are yours. On a phone, tapping a part opens it large under the drawing. On a phone opened wide, a tablet or a computer, every seat in the house is ready to tap, with + and − to make them larger or smaller.
2. Three steps: pick the seats, then the gift and who it is, then the ticket. What was picked and the gift stay at the bottom of the screen while picking.
3. The ticket has the movie, the day, the place, the seats and the code in large letters, and says to show it at the door. It draws the room with that person's seats marked, so they walk straight to them.
4. A bar and the words say how full it is, and say when every seat is held. A row of seats fits a phone's screen with nothing to slide.
5. The look is ours. Nothing of the theater's is copied.
6. What was decided before stays: nobody is turned away, no payment passes through the app, and one seat is never held twice.

## Impact

Anybody who has bought a movie ticket already knows how to use it.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Picking a seat, the ticket, the office's own drawing of the room | done |
| Every person | A visitor, somebody not giving, the office | done |
| Not in the app yet | A picture and a trailer for the movie; the license decides whether they may be shown | open; re-review: 2027-01-15 |
| What was already there | Every rule of DR-2583 | kept |
| What could be lost | Seats picked, when somebody goes back to change them | kept |
| Every road in | Phone, tablet, computer | done |
| When it fails | A seat somebody else just took is dropped, the others stay picked | done |
| Who watches it | `movie-night-has-seats.test.jsx` | done |
| Signed in as them | On his phone, with the first night | open: Darrell; re-review: 2027-01-08 |

## Verification

By test as a visitor and as the office, and by photo at phone size with the sanctuary's own counted rows.
