# DR-2349: Every workflow was read, and the ones that cried wolf were mended

**Date:** 2026-12-24 · **Status:** Accepted · **Declared by:** Darrell

## Context
Darrell, 2026-12-24 (19:55 and 20:05 CT): make sure all our workflows are ones we want and need, efficient and effective, without taking away any option; limit who can do what; and "fix all those issues and make the actual workflows we want work."

## What was measured
- 115 workflows; about 41 had not run in 30 days, most of them tools started by hand. None is removed.
- **The voice:** the cameras and the house's own voice were both given address 8773. The cameras hold it. The voice road asked it "are you well?", heard yes from the camera door, and called itself ready while every sentence came back 404.
- **The Learn check** had failed every run for ten days on a page that worked. It looked for a border color, and the tabs were redrawn.
- **The lesson copy check** counted 28 old drafts as out of step. Each one's pull request was read: 17 merged and then folded into the lesson that already taught it, 11 closed with a written reason (a duplicate, or sent back to be built again).
- **The database rules check** made two rows and looked for them among the hundred oldest, on a copy that now holds more than a hundred of its own.
- Several failures in the list were from before the move to the house runners earlier today; intake-autofix succeeded there.

## Impact
A check that fails every night on something that works teaches everyone to stop looking, and the voice fault hid behind a green light.

## Decision
1. The house's voice has its own address, 8774, and the voice road accepts "ready" only from a program that says it is the voice.
2. A test refuses two installed services at one address.
3. The Learn check reads what the page says is selected, as a screen reader hears it.
4. Settled drafts are listed with their reason and kept as history; a draft with no reason is still flagged.
5. The database rules check puts its own rows first in line.

## Gaps
| Where | Before | After |
|---|---|---|
| Reading aloud with the left tower off | told a voice was ready, then 404 | told it is not, so the app uses the house's plain voice |
| A research question asked while an update goes in | cut off (measured 21:02 CT) | the program finishes that answer, then switches over |
| Reading in his own voice at the house | never installed: its software needs a newer Python than the NAS has | open, re-review: 2027-01-07 |
| house-devices and node-availability | fail while the left tower is off | open: true until the tower is on, re-review: 2027-01-07 |
| node-availability on the retired key road | fails | open: read the house's own device list instead, re-review: 2026-12-31 |
| lesson-builder-health | says no writer is ready | open: read after tonight's updates land, re-review: 2026-12-26 |
| house-runner-pull, church-site-archive, openclaw-tower, fleet-census | fail | open, re-review: 2026-12-31 |
| Who may start each workflow | not known: GitHub keeps it to people with write access, and the list of them could not be read from here | open: read the list and review by role, re-review: 2026-12-31 |

## Verification
`voice_forwarder.py --selftest` (another program at that address is never called a voice), `no-two-house-services-share-an-address.test.js`, `curriculum-round-trip.test.js` (one settled draft kept, one unexplained still drift). The Learn check, the lesson copy and the database rules are proven only by their next runs after the merge.
