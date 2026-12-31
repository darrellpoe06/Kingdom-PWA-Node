# DR-2583 — Movie night, and the exact seat a person wants

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-1644 (every event lives on its day), DR-0136 (the church's own ways to give), DR-2455 (the owner chooses what each person opens), DR-0316 (campus rentals)

## Context

"A movie theater sort of space in the church app so people can... give a $5 donation for a seat to a movie and pick the exact seat they want." "Collect toward different things that the community will want." "We're not turning anybody away, but if we have all the seats filled up, there wouldn't be a space to sit down unless you donated." "2 different locations... you're not going to be able to do it at the same time... some days it may be on the exact same day, just in a different time."

## What was measured

The app had rooms, conferences and ways to give, and no seat anybody could pick. No floor plan of the sanctuary is on the church's website or in the repository. A movie shown to a room of people needs a license, and the yearly church license (CVLI) covers neither admission nor naming the movie to the public.

## Decision

1. Church > Movie Night shows each open night, what the gifts are for, how far along that is, and the room as seats.
2. A gift of the smallest amount or more ($5 unless changed) for each seat holds the exact seats, up to ten a person. They wait 24 hours for the gift, then open again. One seat cannot be held twice.
3. Nobody is turned away. A person who does not give says how many are coming, and sits where a seat is open.
4. No payment passes through the app. The person gives by the church's own ways with their code in the note, and the office marks it received.
5. The office sets the rows itself, closes seats not used, marks wheelchair spaces, and the room carries over to the next night.
6. A night cannot open until who gave permission to show the movie is written down. With the yearly church license, seats are free and the page says "Movie night".
7. The "events" area runs the night and sees who is coming. Only the office sees an amount. Everybody else sees which seats are gone, never whose.
8. One calendar keeps both buildings right. Services, rentals and movie nights each hold a room for a time: the same day is fine, the other building is fine, the same room at the same time cannot open. Campus Rentals is checked against services and movie nights too, and is otherwise unchanged. Whoever plans a night sees what else is on that day and the weeks around it.

## Impact

The community has a reason to come on a weeknight, and can see what its gifts are building.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Its own church tab; an open night is on the church calendar and the front page's events | done |
| Every person | A visitor with no account, a helper, the office, another church | done |
| Not in the app yet | The sanctuary's right side and balcony (the rest is counted, DR-2587); the community voting on a cause; a gift matched from a statement by its code | open: re-review: 2027-01-15 |
| What was already there | Campus Rentals, Conference and Give | unchanged |
| What could be lost | A held seat when the room changes; a room given twice | both refused |
| Every road in | The church tabs, All Features, a code on any phone | done |
| When it fails | It says nothing was held | done |
| Who watches it | `movie-night-has-seats.test.jsx`, `0465-movie-night-has-seats-smoke.sql` | done |
| Signed in as them | The office, setting the first night | open: Darrell; re-review: 2027-01-08 |

## Verification

By test as a visitor, a helper and the office, by the smoke on a full database, and by photo at phone size.
