# DR-2435 — The lesson does not stop when the app leaves the screen

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-0627, DR-0633, DR-0718 (a started lesson keeps playing), DR-1705 (the lesson player), DR-2426, DR-2428

## Context

At 03:59 he asked why a lesson is not still playing in the background, when that was already decided and built. It was decided four times. The page reader had every part of it; the lesson player, which most lessons open in, was missing several.

## What was measured

Each was a failing test on the player as it stood:

- **The lesson player never fetched the key to the church's voice.** The page reader does. A signed-in phone that had not opened one of a few other screens read in the phone's own voice, and Android silences that voice when the app leaves the screen.
- One slow answer rested the road for 30 to 45 seconds; Play pressed inside that time sent the **whole lesson** to the phone's own voice.
- Only one sentence was ready ahead. When a sentence did not come, the player gave up: since DR-2426 it waited for a tap, and before that it changed to the voice that cannot be heard there.
- When the phone paused the sound for a call, the player still said it was playing, so Play on the lock screen did nothing.
- An app update was ruled out: it waits while a lesson reads. The house voice was up (voice-lite-health, 04:02 CT).

## Impact

Everyone who listens to a lesson with the screen off or another app open.

## Decision

1. The lesson player fetches the key when the lesson opens.
2. With a key, a lesson is always real sound.
3. Ten sentences are kept ready ahead, asked for one at a time.
4. Off the screen, a missing sentence is asked for every 5 seconds, for up to 15 minutes, while the app is held awake. Nothing is skipped or read twice.
5. A pause made by the phone is shown as a pause, and Play goes on from there.
6. The 80 MB voice download waits until the reading rests.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Which of these stopped his phone at 03:59 is not known; the lesson player keeps no record of why it stopped | agent | open: give it the page reader's trip record (DR-0738); re-review: 2026-12-30 |
| Not yet heard on his own phone | Darrell | open: one lesson, screen off, five minutes; re-review: 2026-12-29 |
| Someone signed out, with no voice kept, still gets the phone's own voice, which stops | agent | open: the player says so and offers to keep a voice; decide a road for guests; re-review: 2027-01-05 |

## Verification

`the-lesson-does-not-stop-in-the-background.test.jsx`, eight cases, and the lesson and voice suites.
