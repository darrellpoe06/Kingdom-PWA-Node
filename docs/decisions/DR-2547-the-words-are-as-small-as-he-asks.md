# DR-2547 — The words are as small as he asks, on the screen itself

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-0451 (the room's size), DR-2529 (the app runs the wall), DR-2541 (a clean screen)

## Context

"No matter what the text size is, it still shows the size being large... I need that to be adjusted also on the screen, so when I'm on the screen I can actually adjust it and see that it works." His photograph shows Matthew 18:13-18 filling the screen on the smallest setting there was.

## What was measured

The smallest step was 85%. A long passage is also drawn smaller until it fits, so on a clean screen a press for smaller changed the number and not the words. On his size of screen that passage stood 37 pixels tall at every setting; now the first three presses give 29, 23 and 17.

## Decision

1. Four smaller steps: 70, 55, 40 and 30%. The number is shown.
2. A press for smaller always goes under what is seen. Nothing bigger than fits is promised.
3. The clean screen has A− and A+ beside Back and Next. The + and - keys do the same.
4. With the controls open the words keep the size asked for and can be scrolled. On a clean screen all of them show.
5. On the wall every kind of words has Smaller and Bigger, and the small picture shows it. The next verse stands as the last one did.

## Impact

The size is kept on the device, as before. The normal size is unchanged.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The presenter, the Scripture page, the second screen, the wall | done |
| Every person | A thin phone, a fold, a computer: the buttons fit all three | done |
| Not in the app yet | A lesson's own slide does not shrink to fit; A− does it by hand | open; re-review: 2027-01-03 |
| What was already there | Every size there was | kept |
| What could be lost | Nothing | checked |
| Every road in | Buttons, keys, the wall's controls | done |
| When it fails | The normal size | done |
| Who watches it | `smaller-words-on-the-screen.test.jsx` | done |
| Signed in as them | On the wall | open: Darrell; re-review: 2026-12-31 |

## Verification

Measured in a real browser at three sizes, one press at a time, and by test.
