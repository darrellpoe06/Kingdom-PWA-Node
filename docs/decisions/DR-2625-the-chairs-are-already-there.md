# DR-2625 — The chairs are already there

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2614 (the sanctuary's chairs are counted), DR-2583 (movie night has seats)

## Context

"Why not default the data that we already have and let it be editable?" "Each week we're going to have to count the rows... when it's no chairs even really move ever unless we got too many people just bringing extras." "We're going to have the exact same seating over and over... unless we get overfilled, and then we're going to add more chairs. It is very simple." "I still don't see the map of the room."

## What was wrong

The count was kept behind a button, so the form opened at 0 seats, and a room with no seats draws no map.

## What was measured

The live counts on record: 513 chairs in the sanctuary, set the same way every week. A new night opened with none of them, and the map was below the form.

## Decision

1. A movie night opens with the chairs as they stand: how the room was last set, or the 513 that were counted. The map is drawn at once, right under where it is.
2. Chairs brought in are one number. They are drawn as a part of their own and belong to that night only; the next night opens with the usual chairs.
3. The rows are still there to change, under "Change the usual chairs", with one press to put the counted ones back.
4. A night saved before its chairs were set opens with them set.

## Impact

Whoever plans a night starts from the room as it is and adds only what was brought in. Nobody counts chairs again.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The office's form, the seats people pick, who is coming | done |
| Every person | Whoever runs the night; a visitor sees the extra chairs as a part to pick | done |
| Not in the app yet | The other building's rooms have no count yet, so their chairs are set once and then kept | open; re-review: 2027-01-08 |
| What was already there | Typing rows, closing a seat, wheelchair spaces, the 903 limit | kept |
| What could be lost | Nothing | done |
| Every road in | A new night, a saved night, another room | done |
| When it fails | A room with no count opens the boxes to set it | done |
| Who watches it | `movie-night-has-seats.test.jsx` | done |
| Signed in as them | Darrell, planning a night on his phone | open: Darrell; re-review: 2027-01-02 |

## Verification

By test, and by picture at a phone's width and an open fold's.
