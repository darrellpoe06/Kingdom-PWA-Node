# DR-2535 — The church app fits the church's wall

- **Status:** Accepted
- **Date:** 2026-12-29
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall), DR-1011 (the frame holds while the words grow)

## Context

He opened the app on the church's video wall and sent the picture: far too big, the image cut, not fit to show the church. He asked for it to be analyzed and fixed.

## What was measured

The wall is 2560 by 1440. In a browser that size, signed out:

- Institute: the Bishop's picture took 42% of the width whatever the height, so it was taller than the screen. His face filled it and his name fell below it.
- Youth Zone: the children's picture was 150 px tall at every width, a strip of their eyes.
- Learn: the grandfather's head was cut. Church: the Watch button ran the width of the screen.
- Words were 16 px, the size they are on a desk.

## Decision

1. Those pictures are sized by the screen's height, and the whole of each shows. The Watch button stops at a button's width.
2. In The Love Corner app, on a screen at least 2200 by 1100, everything is one and a half times bigger. The size a person picks under Aa multiplies it.
3. No phone, laptop or everyday desktop screen changes its word size, and no other app does.

## Impact

Anyone showing the app on the wall. A desk with a screen as big as the wall sees bigger words in the church app too; Aa makes them smaller.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Institute, Learn, Youth Zone, Ministries and Church were looked at; the other tabs get the bigger words and were not looked at one by one | open; re-review: 2027-01-02 |
| Every person | Phones keep the pictures and words they had | done |
| Not in the app yet | Pages only a signed-in owner sees, at this size | open; re-review: 2027-01-02 |
| What was already there | Every button, link and word stays | kept |
| What could be lost | Less of a page shows at once on the wall, because the words are bigger | accepted |
| Every road in | The Love Corner app and its links | done |
| When it fails | A window that cannot be measured keeps the ordinary size | done |
| Who watches it | A test for the sizes and the pictures | done |
| Signed in as them | On the real wall | open: Darrell; re-review: 2026-12-31 |

## Verification

`the-app-fits-the-wall.test.js`; five tabs photographed at 1280 by 720 and 2560 by 1440.
