# DR-2559 — Bigger words go past the line, and are never cut

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2537 (words stand above the people), DR-2547 (sizes on every screen of words)

## Context

"We're actually trying to stay in the top half of the screen. But that does not mean I want you to cut off the bottom... Keep the parameters. But again, don't constrain us. Allow us to go past those lines. However, keep that as a standard."

## What was measured

A countdown of "1 day 13:06:55" at 180% lost the 1, the last digits and its lower half. Its time could not take a second line, its width was never checked, a change of size did not measure it again, and the box of the top half cut what was left. A long verse at 100% could not be made bigger at all.

## Decision

1. The top half stays the standard. Every screen of words starts there, and media is planned around it.
2. Bigger words may run down past that line, to the bottom of the wall. Nothing is cut.
3. Only the wall's own edges stop it, because past them words would be lost, and it says so.
4. Words that reach the seal send it away until they are smaller. A countdown's days may take their own line; its time stays in one piece.
5. Tapping Top half brings the words back above the line.

## Impact

Whoever runs the wall sees the same buttons. The percent shown is the size seen. Sizes go up to 400%.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The wall, both previews and planned services share one drawing | done |
| Every person | Whoever runs the wall | done |
| Not in the app yet | Nothing | done |
| What was already there | Top half, Whole screen, every size and look | kept |
| What could be lost | The seal, while words stand where it does | said here |
| Every road in | Live, planned, and a wall that restarts | done |
| When it fails | A screen kept from before with a size over 100% goes past the line | done |
| Who watches it | `the-words-stand-above-the-people.test.jsx` | done |
| Signed in as them | On the real wall before New Year's Eve | open: Darrell; re-review: 2026-12-31 |

## Verification

Five kinds of screen measured and photographed at every size: all words inside the wall each time.
