# DR-1780: Opening a lesson never erases its place, and the reader has chapters

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (the lesson player's saved place and the reader's bar, with tests)
**Type:** fix
**Area:** `app/src/components/learn-studio/LessonExperience.jsx`, `app/src/components/learn-studio/lesson-experience.css`
**Sent in by:** Darrell, 2026-12-01, on Pastor Darby's Willie Lynch Syndrome lesson, with screenshots showing "Paused at ~8:49" and "paragraph 19 of 23", then the Full Audio Lesson at ~0:00: "Reader didn't let me pick up where I was..... why?!!!!! Fix it!!!!!", then "Not good!!!!!!", then "We should also have chapters... we used to have them inside the reader!!!!!!!!!"
**Pairs with:** DR-0631 (one shared place), DR-1753, DR-1705, DR-0076

## Context

A lesson paused mid-way opened again at the start. The first screen still said "Paused at ~8:49"; the Full Audio Lesson and the Read Aloud bar said ~0:00. The reader's own bar offered no chapters; only the Listen screen did.

## What was measured

- `LessonExperience.jsx:430` on main: `useEffect(() => saved.set(PROGRESS_KEY(lesson.id, level), idx), [idx, …])`. It runs on mount, where `idx` is 0. The engine effect above it reads the saved place first, so the first screen showed it, and then this effect wrote 0 over it. The next time the player loaded the lesson, the place read was 0.
- Reproduced in a test: a saved place of 20 reads `'0'` after one open.
- The reader (`ReadMode`) dock holds rewind, play, forward, time, speed and Auto-scroll. Chapters existed only on the Listen screen.

## Decision

1. **The place is written only once the listener has played or moved:** `idx > 0`, or the player not idle. Opening writes nothing. Start over still writes 0 itself.
2. **The reader has Chapters.** The reader's bar carries a **☰ Chapters** button whenever the lesson has section leads. It opens the same leads above the bar, marks the one being read (or heard), and a tap goes there. While the voice reads, the voice moves there too.

## Impact

A lesson paused at any point opens at that point in Read, Listen and Watch, however many times it is opened. Chapters are one tap away while reading.

## Verification

- `opening-a-lesson-keeps-its-place.test.jsx`: a saved place of 20 survives two opens and the note does not read ~0:00; a lesson never begun writes nothing on open; the reader's Chapters opens Darby's parable leads and closes on a tap.
- Proven to catch: with the save effect as on main, both place tests fail (`expected '0' to be '20'`, `expected '0' to be null`).
- The 14 suites that touch the lesson player: 174 pass.
- Not changed: a place already erased on a device before this lands is gone; the paragraph the reader stood on (`PAGE_KEY`) was never affected.
