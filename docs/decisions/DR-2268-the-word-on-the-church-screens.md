# DR-2268: The Word on the church screens, beside the slides

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-0451, DR-0453 (the presenter and the room's size), DR-1103, DR-2266 (the voices)
- **re-review:** 2026-12-30, after it is tried on the sanctuary's own screens

## Context

Darrell: *"We also need to be able to project the Word on the screens in the church... So choose between slides and the actual Word... either way."* With it came a picture of Matthew 24 in the World English Bible under his purple highlight.

## What was measured

- The presenter sent slides to a second screen and had no way to put up a passage. The Scripture page had no way to a screen at all.
- On his highlight the dark theme's bright red sat on a light plate and could not be read.
- "So will the coming of the Son of Man **be**" lost its red on the last word. Sixteen verses were short by a word or a closing phrase, because the publisher's release and ours order those words differently.

## Impact

The preacher's passage could not go up beside his slides, and the words of Jesus were cut short in the reader.

## Decision

1. `lib/project-word.js` turns a passage into slides: whole verses, verbatim, in either Bible the app carries. A passage that does not resolve is refused, never guessed.
2. The presenter has **Slides** and **The Word** side by side. The clicker walks whichever is up, and the deck keeps its place.
3. The Scripture page has **Project**: a second screen, or this screen for a tablet cast to a TV.
4. A failure is told to the operator and never shown to the room.
5. A verse the publisher marks His from end to end is marked so in our copy. A highlight carries the daylight inks in every theme.
6. The workflow is `docs/02-modules/PROJECT-THE-WORD.md`.

## Verification

`the-word-on-the-screens.test.jsx` walks each situation in the workflow with a real wall window listening. Two browser windows were driven side by side in Chromium. Not yet seen on the sanctuary's wall.
