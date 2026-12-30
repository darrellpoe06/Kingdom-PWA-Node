# DR-2540 — Tap the book, the chapter, the verse, and it is up

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2268 (project the Word), DR-2529 (the app runs the wall)

## Context

"Why would we need to type it? A person up there speaking would like to just click on Genesis or Revelation or Malachi, and then click to where they're going, and it pops up and they can hit next." He also changed WEB to KJV while verse 19 was up and was put back to verse 17.

## What was measured

Typing a passage took a tap, the keyboard, twelve or more letters and Show. Changing the Bible reloaded the passage at its first screen: his photographs show verse 19 become verse 17. The dark bar drew the chosen one of Slides and The Word as the one not chosen.

## Decision

1. Book, chapter, verse: three taps put a verse on the screen. The counts come from the Bible the app carries.
2. The rest of the chapter stands behind it. Next and Back go on from there and past the end of a chapter.
3. One verse, as many as read well, or a whole section from a first verse to a last.
4. KJV and WEB are one tap each, on the very verse that is up.
5. Back is at the left edge and Next at the right. A tap on the left third of the screen goes back, anywhere else goes on.
6. Scriptures can be lined up ahead on this device, with or without a time. One with a time goes up by itself while the Word is open.
7. Typing stays. What is not a scripture can go up just as typed, for a title.

## Impact

The same picker is on the Scripture page, in every lesson's slides and in the wall's controls. The wall keeps its own planned times (DR-2530), so lining up is left out there.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Scripture page, presenter, wall | done |
| Every person | A thumb on a phone, a tablet, a mouse, a clicker | done; practice people: re-review: 2026-12-31 |
| Not in the app yet | Scriptures and titles kept with a part of the service; the app listening for a scripture that is said | open; re-review: 2026-12-31 |
| What was already there | Typing, both Bibles, Next and Back, the sizes | kept |
| What could be lost | A tap on the left third used to go on | said here; it goes back now |
| Every road in | Slides, the Scripture page, the wall | done |
| When it fails | A chapter that will not load says so; what is up stays up | done |
| Who watches it | `tap-to-the-verse.test.jsx` | done |
| Signed in as them | On the church's computer | open: Darrell; re-review: 2026-12-31 |

## Verification

Tests for three taps, one verse, a section, the end of a chapter and of the Bible, changing the Bible, and all 66 books in order.
