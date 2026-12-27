# DR-2443: The lesson player says why it stopped

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, who asked at 03:59 CT why a lesson stopped in the background
- **Extends:** DR-2435 (the lesson does not stop off the screen), DR-0738 (the page reader's trip record), DR-0744 (it rides with a feedback note)

## Context

DR-2435 closed five ways a lesson could stop, and could not say which one had stopped his. The page reader has kept a record of each reading since DR-0738. The lesson player, which most lessons open in, kept none.

## What was measured

Each ending was driven through the real player with a fake clock and a fake phone: closed in the dark, paused by the phone, frozen, the house voice never answering, stopped by hand, left by hand, and finished.

## Impact

Everyone who listens to a lesson. The record stays on the device. Its last line goes with a feedback note only when the person sends one, as the page reader's already does.

## Decision

1. The lesson player writes into the page reader's own log: the lesson, the voice, the sentence, when the screen went dark, and what ended it.
2. Each sentence is kept as it starts. When the phone shuts an app down nothing runs, so a reading found still open the next time was cut off there. The lesson says so once, with the time and the sentence.
3. When the listener comes back, one plain line says if the phone paused the lesson, froze the app, or the voice did not answer. The line leaves when the lesson plays.
4. The listener's own pause, stop or leaving is never told as the phone's doing.
5. It does not claim to know who closed the app: a swipe and a shutdown look the same from inside.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Not yet seen on his own phone | Darrell | open: the five-minute listen; the line shows itself if it stops; re-review: 2026-12-29 |
| The 03:59 stop itself was not recorded | agent | accepted: nothing kept it; the next one will be |

## Verification

`the-lesson-says-why-it-stopped.test.js` (7 cases), with the page reader's trip tests and the background-play tests.
