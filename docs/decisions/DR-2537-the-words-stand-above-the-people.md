# DR-2537 — On the wall, the words stand above the people

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall), DR-2530 (a service is planned ahead)

## Context

He looked at the Welcome screen: the seal was on top and the church's name low, where people walk and stand. The choir sings and the preacher speaks in front of the wall. What has to be read belongs in the top half; the lower half can be the logo and design. There are also times for the whole screen.

## What was measured

Every screen with words was centered on the wall's full height, so half of each verse or song line stood behind whoever was on the stage. Welcome, their own words, a verse and a countdown were drawn and photographed before and after.

## Decision

1. Welcome, words, the Word and the countdown are kept in the top 52% of the wall. The seal stands under them.
2. One tap gives them the whole screen, for when nobody is in front.
3. A picture can be lifted whole into the top half. It keeps the whole screen until somebody asks.
4. The same choice is in the live controls and in a plan made ahead, and the small picture shows it as the wall will.

## Impact

What is on the wall now moves up when this goes live. Anything kept earlier shows in the top half unless Whole screen is chosen.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The wall, both previews and planned services share one drawing | done |
| Every person | Whoever runs the wall sees the same two buttons | done |
| Not in the app yet | The line is half the wall; his videos show how tall people stand and could set it closer | open; re-review: 2027-01-03 |
| What was already there | Every kind of screen, look, size and way a picture fits | kept |
| What could be lost | A long verse is drawn smaller to stay in the top half | said here; Whole screen gives it back |
| Every road in | Live, planned, and a wall that restarts | done |
| When it fails | A choice that is missing means the top half | done |
| Who watches it | A test for each kind of screen | done |
| Signed in as them | On the real wall, with people in front | open: Darrell; re-review: 2026-12-31 |

## Verification

`the-words-stand-above-the-people.test.jsx`; six screens photographed.
