# DR-2589 — The people pick the movie

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2583 (Movie Night), DR-2588 (picking a seat)

## Context

"We can have a place where people can do a survey and say, this is the movie we want to show... the highest ranking movie or the different type of movies... obviously all Christian movies." He named movies and TV.

## What was measured

Movie Night let whoever runs it choose a title. Nobody else could say what they wanted, and nothing counted it.

## Decision

1. Movie Night has "Which movie next?": a list anybody votes on, the most wanted first, all of it or one type at a time. A tie shares its place.
2. A person votes for as many as they like, once each, and can take a vote back. No name and no sign-in.
3. Anybody asks for a movie or a series that is not there. It waits until whoever runs movie night looks at it, so every title on the list is a Christian one the church chose to put there.
4. Whoever runs it puts a title up, turns one down, marks one shown, or adds their own.
5. The counts are for everybody. Who voted is for nobody: only a scramble of the phone's own random mark is kept.
6. The vote says what people want. The church still chooses, and the license rule of DR-2583 still decides whether it can be shown.

## Impact

People come to the movie they asked for.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Movie Night, for everybody; the list to look over, for whoever runs it | done |
| Every person | A visitor, a member, whoever runs movie night | done |
| Not in the app yet | Asking which night of the week suits people; asking other questions the same way | open; re-review: 2027-01-15 |
| What was already there | Seats, gifts and the office's planning | unchanged |
| What could be lost | A vote, on a phone whose browser is cleared; that phone can vote again | accepted: no sign-in is worth more here |
| Every road in | The church tabs, All Features | done |
| When it fails | It says so and nothing is counted | done |
| Who watches it | `the-people-pick-the-movie.test.jsx`, `0469-…-smoke.sql` | done |
| Signed in as them | Putting up the first titles | open: Darrell; re-review: 2027-01-08 |

## Verification

The database smoke votes from two phones, asks as a visitor, and looks as a member and as whoever runs it. The screen was photographed at phone size.
