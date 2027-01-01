# DR-2627 — Notifications stay on through an update

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-0584 (notifications), DR-2452 (kept on the phone), DR-0139 (the app heals itself)

## Context

"It seems like I gotta turn the notifications back on every single time an update happens with the app... Make sure that I don't have to do these types of things... It's just the changes that are updated."

Two causes. When an update stumbled, the app repaired itself by throwing away its whole registration on the phone, and the notifications and everything kept on the phone went with it. Nothing ever put them back. And right after an update the page asked before its worker was ready, and said off to somebody who was on.

## What was measured

By reading the code: the repair let go of every registration and every kept copy; no line anywhere turned notifications on again; and the card asked before the worker was ready.

## Decision

1. The repair clears only the app's own old pages. The registration, the notifications, and the voices, lessons and pictures a person put on the phone stay.
2. A yes is written down on the phone for that person and that app. Each opening, each sign-in, and each time the browser says it swapped the address, the app looks quietly and puts back what is missing. It never asks.
3. Turn off is off. Nothing puts it back.
4. It is never put on for somebody else who signs in on the phone, or where the phone does not allow it.
5. The page waits for its worker before it says on or off.

## Impact

People who said yes are reached: messages, a service going live, a call from the rentals. Nobody is asked twice.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | All five apps, each with its own yes | done |
| Every person | Anybody signed in | done |
| Not in the app yet | A phone whose browser data is cleared by hand starts again | open; re-review: 2027-01-14 |
| What was already there | What they chose to be told about; a second yes adds to it | kept |
| What could be lost | Nothing | done |
| Every road in | The card in Engagement, Messages, live service, and the rentals prompt | done |
| When it fails | The next opening looks again | done |
| Who watches it | `once-on-it-stays-on.test.js` | done |
| Signed in as them | His phone, through the next two updates | open: Darrell; re-review: 2027-01-03 |

## Verification

By test: lost in an update and put back with no question; off stays off; another person's sign-in; no permission; and the repair keeps the worker. What else an update could reset was looked for: text size, theme, voice and sign-in live in storage no update touches.
