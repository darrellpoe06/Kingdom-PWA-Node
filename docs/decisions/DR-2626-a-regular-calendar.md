# DR-2626 — A regular calendar

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2618 (one live calendar), DR-2583 (movie night has seats), DR-2625 (the chairs are already there)

## Context

"I like a regular calendar... a look where we can just look at it in a square, click it, and then drop down... put multiple things on that day, but just let it look like a calendar. And you can give a weekly view, 5-day view, 7-day view, monthly view... a calendar that can integrate all these things." "I'm not saying we don't have to have this view. It could be an option, but I want the calendar."

## Decision

1. The month is squares. What is on a day is in its square, by name where there is room and as a bar for each on a narrow phone. A square tapped drops its day open under its week; tapped again, it closes.
2. Seven days, five days (Monday to Friday) and one day are drawn with the hours down the side. Things at one time stand side by side and none is hidden. The list and the timeline stay.
3. Movie Night picks its day from the same calendar, with everything on it that person may see and what holds the rooms. The list of days stays as one of its looks.
4. When a phone's saved church record has no service times, the church's known ones are shown. Wednesdays were saying "Open" over Bible Study.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech, the church, Poe Properties, Moore Divahs, TLC, Movie Night | done |
| Every person | Each sees only what they may read, as before | done |
| Not in the app yet | Campus Rentals and the office's own day pickers still use a plain date box | open; re-review: 2027-01-08 |
| What was already there | Every look, and what feeds the calendar | kept: the week of stacked lists is now the list and the day under the hours |
| What could be lost | Nothing | done |
| Every road in | The calendar tab in each app; planning a movie night | done |
| When it fails | The rooms held still show when the whole calendar cannot be read, and it says so | done |
| Who watches it | `one-live-calendar.test.jsx`, `movie-night-has-seats.test.jsx` | done |
| Signed in as them | Darrell, on his phone | open: Darrell; re-review: 2027-01-02 |

## Verification

By test, and by picture at 390 and 780 wide.
