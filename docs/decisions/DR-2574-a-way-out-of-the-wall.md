# DR-2574 — A way out of the wall

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall)

## Context

At the church, with the iMac made the wall: "I can't escape to get out of making it go to the wall. Doesn't make any sense. Fix it."

## What was measured

Once a computer was the wall, its page had no way back. The app's own window has no Back button and no address bar, so the only way out was to quit the app. "Take off" was only on some other device.

## Decision

1. Move the mouse on the wall and "Leave the wall" shows in the corner, in full screen too. It hides again by itself.
2. The Escape key opens the same choice. In full screen the first press leaves full screen, which is the browser's own doing, and the next one asks.
3. The choice is three buttons: go back to the church app, stop using this computer as the wall, or stay.
4. The "wall is ready" page has it too, and Video Wall can stop this computer being the wall.
5. Before a computer is made the wall, it says how to come back.

## Impact

Whoever sets up a wall computer can undo it where they stand.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The wall, its ready page, Video Wall | done |
| Every person | Somebody at the wall computer, signed in or not | done |
| Not in the app yet | Stopping it here leaves its name in the list until Take off is pressed | open; re-review: 2027-01-02 |
| What was already there | Take off from any phone, the clicker and arrow keys | kept |
| What could be lost | A button showing in a service | only when the mouse is moved, for 2.5 seconds |
| Every road in | Mouse, touch, keyboard | done |
| When it fails | With no internet it still leaves | done |
| Who watches it | `a-way-out-of-the-wall.test.jsx`, the `wall` walk | done |
| Signed in as them | On the iMac | open: Darrell; re-review: 2026-12-31 |

## Verification

By test, by the practice walk in a real browser, and by photo.
