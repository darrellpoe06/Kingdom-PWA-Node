# DR-2594 — The video plays where you run the wall

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall)

## Context

He put a YouTube message on the wall from his phone: "It's 10 minutes in and it's still not actually showing anything."

## What was measured

- The phone drew YouTube's cover picture and never the video. That was how it was built.
- The time beside the buttons is counted from when it was put up. It ran whether or not a wall was playing.
- Nothing on the page said whether the wall computer was really playing it, or that YouTube had refused.
- A pause made the player start over from its first place, because its address changed.

## Decision

1. The phone plays the video itself, at the wall's place, with no sound until "Hear it on this phone".
2. A video that is chosen and not up yet can be played and looked through first, with YouTube's own controls.
3. One line says what the wall computer itself reports: playing, paused, finished, not started, not on, or waiting for Start.
4. When YouTube will not play a video, both the phone and the wall's report say so and what to do.
5. The player's address is made once for each video. Pause, sound and place are told to it.

## Impact

The person at the controls sees what is on the wall and knows when nobody else does.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The controls, what is next, the wall screen | done |
| Every person | Whoever runs the wall | done |
| Not in the app yet | The video inside the practice walk of a planned service, which shows its cover | open; re-review: 2027-01-07 |
| What was already there | Back 10, Ahead 30, From the start, Pause, the wall's sound | kept |
| What could be lost | Data on a phone: a video now plays there while it is on the wall | kept; the page can be left at any time |
| Every road in | A link, a church message, a planned part | done |
| When it fails | The reason is said, on the phone | done |
| Who watches it | `the-app-runs-the-wall.test.jsx` | done |
| Signed in as them | A real YouTube video on his phone and on the wall computer | open: Darrell; re-review: 2027-01-01 |

## Verification

The tests play a video at the controls, pause it without starting over, turn its sound on, refuse it as YouTube does, and read each thing the wall may report. No real YouTube video was played from the build machine, which cannot reach YouTube.
