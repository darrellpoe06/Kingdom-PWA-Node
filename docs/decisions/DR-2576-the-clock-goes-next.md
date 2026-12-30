# DR-2576 — The full-screen clock goes next and back, and fills the screen

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2570 (a clock for every service), DR-2530 (a service planned ahead)

## Context

The clock on the iMac at the church, "1:23:06 past the time for Welcome": "Countdown works weird now too. We don't have access to go next or anything like that... and it don't even look like a full screen."

## What was measured

- "Full screen" filled the app's window and left the window's own bar and scroll bar showing.
- It had one button, Close. While the wall runs a planned service, moving it along meant leaving the clock.
- It followed a part that had been left on the wall for an hour and twenty-three minutes, and counted it as over.

## Decision

1. Full screen is the whole screen, with no window around it, where the browser allows it. Leaving it by the browser's own way closes the clock.
2. While the wall runs a service, the clock has Back and Next with the names of the parts, for whoever runs the wall. The arrow keys, Page Up, Page Down and a clicker do the same, and nothing underneath moves.
3. A speaker timed by hand has 5 more minutes, 5 fewer and They are done there. With nothing running, one push starts the speaker's timer.
4. The buttons go away after five seconds and come back when the mouse moves or the screen is touched.
5. A part of a plan more than 20 minutes past its time was left up. The time it is stands alone and it says what is still up. A speaker timed by hand is counted however long he goes.
6. The clock on the page has Back, Next and End the service on the wall too.
7. The minutes offered are the speaker's on the service that is open, not on any service.

## Impact

The speaker sees his time, and one person can run the service from the same screen.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Order of Service, the wall's controls, the full screen | done |
| Every person | Who runs the wall has Back and Next; a member has Close and nothing else | done |
| Not in the app yet | Back and Next for somebody who keeps only the Order of Service, not the wall | open; re-review: 2027-01-04 |
| What was already there | The time left, the last five minutes in gold, what each one took | kept |
| What could be lost | Being told a part ran over, in its first twenty minutes | kept |
| Every road in | Mouse, touch, keys, clicker | done |
| When it fails | It says the clock is as it was; where full screen is refused it fills the window | done |
| Who watches it | `the-clock-goes-next.test.jsx`, `a-clock-for-every-service.test.jsx` | done |
| Signed in as them | On the iMac | open: Darrell; re-review: 2026-12-31 |

## Verification

By test, and by photo in a real browser.
