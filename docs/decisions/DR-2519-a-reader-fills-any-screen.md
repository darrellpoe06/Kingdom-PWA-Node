# DR-2519: A reader fills any screen

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (how wide the words are; no data, no access)
**Type:** fix
**Area:** `app/src/components/learn-discover/learn-discover.css`, `app/src/components/learn-studio/lesson-experience.css`, `app/src/components/learn-studio/FullScreenButton.jsx`, `app/src/components/learn-studio/LessonExperience.jsx`, `app/src/components/TTSControl.jsx`, `app/src/lib/reader-controller.js`, `app/src/index.css`
**Sent in by:** Darrell, 2026-12-29, 2:00 PM CT, from the church wall: "Anytime you get on a big screen or a laptop, it only makes it go in the middle. Fix it so that no matter what the device is, it goes the full width." 2:10 PM: "This app needs to look good on a laptop, a big, huge LED wall unit in the church, or on a cell phone... Mac, Apple, iPad, all of it."
**Pairs with:** DR-0406, DR-0785, DR-1654, DR-1661

## Context

DR-0406 gave the lesson the full width of the page on 2026-09-14. The new look (DR-1654) came later with its own limits, 900 pixels for the page and 36 letters' width for the words, and put it back in the middle.

## What was measured

The lesson opened in a real browser at seven sizes: 360, 390, 820, 1180, 1440, 1920 and 2560 wide. Before, the page stopped at 900. After, it runs from side to side at every one, with nothing sliding sideways. In full screen it starts at 0 and ends at the last pixel.

## Decision

1. The lesson page and its words take the whole width of any screen.
2. **Full screen** has a button in the reading bar on every device. It is the full screen a TV already had (DR-0785): the header, the menus and the bottom bar step away.
3. The words grow a little on a wide screen, so a long line can be followed from a seat. A- and A+ go further both ways.
4. The Learn home was held at 1100 pixels. It fills the screen too, and its banner grows with it.
5. The mark that ends full screen was stretched down the screen by another rule, on a TV too. It is its own size again.

## Impact

No control was taken away. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the lesson and the Learn home | full width | closed |
| Every person: phone, iPad, laptop, Mac, the church wall | measured at seven sizes in Chrome | closed |
| Not in the app yet: Safari on a real iPad and Mac | not measured on the real devices | open: re-review: 2027-01-05 |
| What was already there: chapters, bookmark, highlight, picture, Read Aloud | untouched | closed |
| What could be lost: the way out of full screen | the same button, Esc or Back | closed |
| Every road in: a shared link, Learn, the Institute | the same page | closed |
| When it fails: a browser refuses full screen | the menus still step away | closed |
| Who watches it: every release | the test runs on every change | closed |
| Signed in as them: anybody | the page needs no sign-in | closed |

## Verification

`a-reader-fills-any-screen.test.jsx`, and the lesson opened and measured at the seven sizes above.
