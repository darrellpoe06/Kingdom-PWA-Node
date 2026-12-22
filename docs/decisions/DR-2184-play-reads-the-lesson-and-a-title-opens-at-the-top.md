# DR-2184: Play reads the lesson, and a title opens it at the top

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B
**Type:** correction
**Area:** `LessonExperience.jsx`, `LearnStudioPreview.jsx`, `LearnStudio.jsx`, `ChurchLearn.jsx`, `use-open-lesson-request.js`, `learn-open.js`
**Sent in by:** Darrell, 2026-12-22: "when a user hits play should begin to actually Open the lesson and start reading it with voice... if you hit the link instead of play it opens to the top of the read version"
**Reserved:** `refs/heads/reserve/dr-2184` on origin.
**Supersedes in part:** DR-1808 (the mode and place a title opens in)
**Pairs with:** DR-1733, DR-1748, DR-1753, DR-1780, DR-1809

## Context

On the Latest list each lesson has a title, a Play button and, once begun, a Continue button. Play opened the Listen screen, which held another Play button. A title opened whatever mode was used last, at the last place.

## What was measured

- No path from any Play button started the voice in the new look.
- In his screenshots of L517 and L514 the title is printed twice, and the picture pushes the anchor verse and Read Aloud below the first screen.

## Impact

Each of the three buttons does one thing. A person who has never used the page sees the verse and Read Aloud first.

## Decision

1. **Play** opens Read and the voice begins. A kept place is read on from, said plainly, with Start over beside it. Listen and Watch Video begin on their own screens.
2. **A title** opens Read at the first words, silent. The kept place is not erased, and "You stopped at paragraph N. Go there." is offered.
3. **Continue**, More Lessons and a page reload keep DR-1808: the last mode, at the kept place.
4. The anchor verse and Read Aloud come before the picture. A title that equals the author's title is printed once.

## Not done

- A picture card, and a shared link, still open the lesson's cover, which holds Share and the ages. Both of its buttons now follow this rule. `re-review: 2026-12-29`
- Some phones may refuse a voice that starts after a slow load. The lesson is then open with Read Aloud on the first screen. `re-review: 2026-12-29`, on his phone.

## Verification

- `play-reads-and-a-title-opens-at-the-top.test.jsx`, driven through the Learn page's own opener with a recording voice.
