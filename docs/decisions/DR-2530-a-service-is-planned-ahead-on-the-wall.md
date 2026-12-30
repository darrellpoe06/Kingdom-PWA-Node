# DR-2530 — A service is planned ahead on the wall, and watched before the day

- **Status:** Accepted
- **Date:** 2026-12-29
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall, migration 0451), DR-2526

## Context

He asked to choose what the wall shows for each part of a service, ahead of the day, press Play to see it as it will be, have it ready and preset, and let one person run it from anywhere, with somebody still at the church.

## What was measured

- The Order of Service already holds each part, its minutes and its order; nobody should type it twice.
- A wall that asks for one thing at a time shows nothing new when the internet drops.

## Decision

1. A plan is made from the Order of Service in one tap, or blank. When the order changes, the changes can be brought in and what was chosen stays with its line.
2. Each part has what the wall shows, how long it is, and how it goes up: when somebody presses Next, by itself at its time, or by itself when the part before is done.
3. "Play it and watch" shows the service at its day and times, at real speed or faster. Nothing goes on the real wall.
4. While it runs, one button moves it along. Hold, back, go to any part, and end are beside it. Something put up by hand waits for nobody, and the plan holds.
5. The wall computer keeps the plan and its pictures before the day. With no internet it goes on by itself, and the arrow keys or a clicker move it.
6. The database gives the time, so a computer with a wrong clock does not run early. Two people cannot overwrite each other's plan.
7. Migration 0452 adds to the rules of 0451 (DR-2529); the same people run it and nobody else.

## Impact

The media, IT and AI teams and the office. No cost.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Planned and run on a phone; shown on the wall | walked |
| Every person | A member and another church are refused by the database | done |
| Not in the app yet | OBS scenes, side screens and the stream on the same plan | open; re-review: 2027-01-05 |
| Not in the app yet | The words of the songs | open; re-review: 2027-01-05 |
| What was already there | Everything run by hand stays, beside the plan | kept |
| What could be lost | Two people changing one plan: the second is told and shown the first's | done |
| Every road in | Only the wall's own key and the people who run it | done |
| When it fails | No internet: the wall goes on from what it keeps | walked |
| Who watches it | The controls say what is up and whether the wall answers | done |
| Signed in as them | The real wall, with somebody at the church | open: Darrell; re-review: 2026-12-31 |

## Verification

`0452-a-service-is-planned-ahead-smoke.sql`, `a-service-is-planned-ahead.test.jsx`, and the `wall` walk of `practice-people.mjs`.
