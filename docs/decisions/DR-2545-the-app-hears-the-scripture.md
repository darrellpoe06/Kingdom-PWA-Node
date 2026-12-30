# DR-2545 — The app hears the scripture

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2540 (tap to the verse), DR-0076 (never guessed)

## Context

"Maybe even have something listening. So if they say a scripture it'll automatically start populating... that local AI pay attention... turn that on and off as we see fit, and tune it."

## What was measured

The words of a reference follow a small set of patterns, so rules read them; no model is needed. Twelve ways of saying one read right, and ordinary talk ("John said to me three times") brings up nothing.

## Decision

1. A button in the scripture picker listens. What it hears shows as a button for one tap; it goes up by itself only when that is turned on.
2. The hearing runs on the device. A browser that can only send speech away is not used, and says so.
3. Nothing heard is kept or sent. The words are read for a scripture and let go.
4. A verse the Bible does not have is never shown. "Verse twenty" means the chapter just said.
5. Each one it misses is added to a list with a test. That is how it is tuned.

## Impact

Off until somebody turns it on, each time. It costs nothing.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every scripture picker | done |
| Every person | Whoever is running the screen | done |
| Not in the app yet | Phones and browsers with no hearing of their own, through our own machine; hearing a verse that is quoted and not named | open; re-review: 2027-01-05 |
| What was already there | Tapping and typing | kept |
| What could be lost | Nothing | checked |
| Every road in | The device's own microphone | done |
| When it fails | It says the microphone is not allowed, or missing, or stopped | done |
| Who watches it | `the-app-hears-the-scripture.test.jsx` | done |
| Signed in as them | On the church's computer, with a preacher speaking | open: Darrell; re-review: 2026-12-31 |

## Verification

Twenty tests: what was said, the hearing, and the button.
