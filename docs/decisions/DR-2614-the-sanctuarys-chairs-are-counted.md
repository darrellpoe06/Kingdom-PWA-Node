# DR-2614 — The sanctuary's chairs are counted, and the room says how many it may hold

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2583 (movie night has seats), DR-2587 (the first count)

## Context

"We can actually bring in more chairs and add more or less, but we do have the capacity numbers, so I want to make sure that says that. But as far as chairs themselves, you can count the ones that we have here now."

## What was measured

Thirteen photos he took on December 31, 2026. The sign reads "Sanctuary and mezzanine total occupants 903". Each row was counted on an enlarged photo, and the balcony from both ends.

| Part, facing the screen | Rows | Chairs |
| --- | --- | --- |
| Left side | 15 | 101 |
| Left middle | 14 | 126 |
| Right middle | 14 | 124 |
| Right side | 15 | 102 |
| Balcony, left and right | 3 | 60 |
| Together | | 513 |

## Decision

1. Movie Night starts the sanctuary with these 513 chairs. The balcony is drawn behind the main floor.
2. The office adds or takes out chairs row by row, as before.
3. The room says the sign allows 903 people, balcony included. A night with more seats than that does not open, and the list of who is coming says how many of the 903 it has.
4. "Make the room look like it does... make sense so people know where they are": the sanctuary is drawn with its three screens, the platform, pulpit and band, the front doors, the four parts turned toward the platform, the walkways, the sound booth, and the balcony behind its rail. The office, the person picking and the ticket see the same picture. Another room is drawn as before.
5. The loose chairs by the doors, on the platform and at the ends of the balcony are not seats people pick.

## Impact

Nobody has to count the room before the first movie night.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The office's room, the seat map on a phone and a computer, who is coming | done |
| Every person | Whoever runs the night sees the limit; a visitor sees the seats | done |
| Not in the app yet | People coming for any open seat are counted against 903 on the list, and not stopped | open: we turn nobody away in the app; re-review: 2027-01-08 |
| Not in the app before | The way most people come in. Darrell marked it on the picture: the main doors at the back on both sides, under the balcony. He also marked a door on each side wall and said all doors lead out to the restrooms; the front two restrooms are outside the side doors, where he marked them ("The restrooms are not out the back of this actual stage"), and two are at the back, from his words on 2026-06-16 (`ChurchObservation.jsx`) | closed here |
| Not in the app yet | No plan or picture of the restrooms was found in the repository, the database's files or his Drive, so the two at the back show about where they are, and which are men's or women's is not said | open: Darrell; re-review: 2027-01-08 |
| What was already there | Typing rows, closing a seat, wheelchair spaces | kept |
| What could be lost | A seat somebody holds: no night was saved yet | none |
| Every road in | A new night | done |
| When it fails | It says how many to take out | done |
| Who watches it | `movie-night-has-seats.test.jsx` | done |
| Signed in as them | Walking the room against the drawing | open: Darrell; re-review: 2027-01-08 |

## Verification

By test, and by a second count of each section from another photo where one shows it.
