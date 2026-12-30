# DR-2526: Every page fills the screen, and a video fills its page

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (widths only; nothing is moved, removed or renamed)
**Type:** build
**Area:** `app/src/components/Choir.jsx`, `app/src/components/Pulpit.jsx`, `app/src/index.css`, `scripts/consistency-baseline.json`, and the other pages that carried a limit
**Sent in by:** Darrell, 2026-12-29, 5:53 PM CT, with a picture of The Word on the church's iMac: "These sections for the videos and like actually the historical stuff, that all should be the width as well... don't make me have to tell you that a million times."
**Pairs with:** DR-0246, DR-2519, DR-2520, DR-2525
**Amends:** DR-0246: the pages it let stay narrow no longer may.

## Context

The list of messages on The Word took a third of the screen, and the rest was empty.

## What was measured

DR-0246 made every page full width in July and froze the limits it had not reached. Those were the pages still narrow. Every open page of the five apps was loaded at 1920 wide after the change, and The Word at 2560, 1920, 820 and 390, with practice messages.

## Decision

1. Every page, list, form and paragraph runs the width of the screen: The Word, Choir, Order of Service, Engagement, Messages, Games, the Institute, the conference and campus request forms, and the rest.
2. A video takes the width of its page and is never taller than the screen.
3. The slides sent to the wall use the wall's width past 1500 pixels.
4. Pop-up windows, sign-in boxes, toasts, and a single short box to type in keep their size.
5. The standing check is set to today's lower count, so a page can not be made narrow again.

## Impact

Nobody's access or records change. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: open pages of the five apps | loaded and measured | closed |
| Every surface: pages only an owner opens | the limits came out of the code; not each looked at on a wall | open: walk them as a practice owner at wall size; re-review: 2027-01-02 |
| Every person: visitor, member, office | one layout for all | closed |
| Not in the app yet: messages as two columns on a wall | one row each | open: if he wants it; re-review: 2027-01-05 |
| What was already there: words, buttons, order | untouched | closed |
| What could be lost: a very long line to read | the text size control stays on every page | closed |
| Every road in: phone, tablet, laptop, wall | four sizes | closed |
| When it fails: a page slides sideways | none did | closed |
| Who watches it: every change | `consistency-guard.mjs` | closed |
| Signed in as them: a visitor | loaded | closed |

## Verification

`consistency-guard.test.js`; the pages opened and measured at the sizes above.
