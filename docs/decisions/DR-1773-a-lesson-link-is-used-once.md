# DR-1773: A lesson link is used once

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (one Learn helper, one component line and their tests; nothing leaves the device)
**Type:** fix
**Area:** `app/src/lib/lesson-links.js`, `app/src/components/ChurchLearn.jsx`, `app/src/__tests__/lesson-links.test.js`, `app/src/__tests__/learn-deep-link.test.jsx`
**Sent in by:** Darrell, 2026-12-01, with a screenshot of a course cover: "Keeps defaulting to this page.... why not the home or the last lesson I was on even?!!!!!!!!!!!!!!!! Make it make sense and fix it!!!!!"
**Pairs with:** DR-1772 (the lists keep the last choices), DR-0076

## Context

A shared or tapped lesson link carries `?course=…&lesson=…`. Learn read it on mount through `parseLessonLink(window.location.search)`, but nothing ever took it out of the address. Every later mount of Learn read the same link again (a tab switch back, a reload, the PWA reopening on its last address), so the app kept landing on that course instead of Learn's home or the last lesson read.

## What was measured

- `ChurchLearn.jsx` read the link with `parseLessonLink(window.location.search)` on every mount, and nothing removed `course`/`lesson` from the address.
- The browser probe `lesson-link-lands` then caught a second load-time mount that found the address already clean and opened no lesson, so the arrived link is held. A 15-second hold then failed the same probe on a loaded CI runner (the second mount came later), so the hold is no clock: it ends at the reader's first click or keypress.

## Decision

1. **`takeLessonLink()` reads the link once and lets it go.** It returns the same `{ courseKey, lessonId }` the parser does, then removes `course` and `lesson` from the address with `history.replaceState`. Every other parameter (`view=church` and the rest), the hash and the history state are kept.
2. **No link, no change:** an address without one is left untouched.
3. **A refused `replaceState` never blocks the lesson:** the link still opens, and only the address keeps it.
4. **Held until the reader first acts.** The arrived link answers every load-time mount until the first click or keypress (`LINK_RELEASE_EVENTS`); scrolling does not release it. A return to Learn always follows a click, so it never replays the link.
5. **The Learn door honours the held link and decides once.** `LearnDoor` and `LearnDiscoverEntry` read the address too. After Learn cleared it, the door's next render traded the lesson for the Learning Zone; the browser probe `lesson-link-lands` caught it. They now also ask `hasHeldLessonLink()`, and the door makes its choice once, when it opens, so a later click never swaps a lesson being read.
5. ChurchLearn takes the link once, in its first render, through `takeLessonLink()`.

## Verification

- `learn-door.test.jsx`: the door keeps Learn after the address is cleared (fails without the decide-once change) and while the link is held; after the first click the Learning Zone is offered again.
- `scripts/e2e/app-journeys.mjs --only=lesson-link-lands`: fails on the first version of this change, passes now, and the `--break=taps` run passes it too.

- `lesson-links.test.js` (3 new cases) and `learn-deep-link.test.jsx` (1 new case): 31 pass.
- Proven to catch: with the `replaceState` line taken out, 2 cases fail.

## Impact

Opening a link still opens its lesson. Coming back to Learn afterwards opens Learn's home, or the last lesson through Continue, never the old link's course.
