# DR-1731: The Word leads Learn's courses, one tap shows them all, and a tapped lesson opens that lesson

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (Learn presentation and its open-lesson door; no schema, no money, no identity)
**Area:** Learn — `app/src/components/learn-discover/LearnDiscover.jsx`, `app/src/lib/learn-discover-word-first.js`, `app/src/lib/use-open-lesson-request.js`, `app/src/components/ChurchLearn.jsx`
**Pairs with:** DR-0642 (the one lesson landing, `learn-open.js`), DR-1662 (every classic function lives in the new look), DR-0061 (a surface is a live view of real state), DR-0076, DR-0108

## Context

Darrell, 2026-12-01, from the live build (tablet):

- On the All Courses grid: *"We need the Word lessons first... and one click to see all of them... make sense?"*
- On the lesson rails: *"When I click one of the lessons it doesn't go to the lesson!!!!!"* — *"It goes here no matter what!!!!!!!! Fix it!!!!!"* (Learn's home) — *"All individual lessons are going here first then we have to find what we wanted to read!!!!!!!"* — *"Verify all lessons go to their respective lessons!!!!!!!!!!"*

## What was measured

1. **Order.** The grid followed the index's order: Learning A.I. first, the six deep-processing walks through the books last. Courses paged six at a time ("Show more courses"), so seeing all 51 took eight taps.
2. **The dead tap, reproduced in a real browser** (Chromium, 390px and 900px, the built app): a tap on the first Relationships card landed on Learn Studio's home (`.ls-root` on screen, no lesson open). Cause, traced: `LearnDiscoverEntry` posts the lesson through `requestOpenLesson` and mounts Learn; `ChurchLearn` took the request and answered on the **classic** path (`resumeNow`), while the **new look** (DR-1662, on by default) was the surface on screen, so nothing the reader could see moved. Second gap: a request taken before the catalog had loaded was dropped.

## Impact

A reader opening Learn meets the Word first and reaches every course in one tap. A lesson card on the Learning Zone page opens that lesson, at every rail, instead of dropping the reader on Learn's home to hunt for it again. No schema, storage or automation changes; ChurchLearn gets smaller.

## Decision

1. **The Word leads.** Who He Is (the whole Word), then Torah & History, Wisdom & Psalms, the Prophets, the Gospels, the Epistles and Revelation (canon order), then Living Lessons from the Word, lead the grid; every other course keeps its order. The Word departments lead the department chips.
2. **One tap shows them.** A "The Word" chip beside All Courses shows the Word courses, all at once. The six-at-a-time paging becomes one "Show all N courses" button. The first view holds eight courses: the Word.
3. **A tapped lesson opens that lesson.** `useOpenLessonRequest` (new, out of ChurchLearn) answers through the new look's own opener first and uses the classic path only when the new look cannot open it; a request whose lesson is not in the catalog yet waits for it, lapsing at learn-open's own 15-second age. ChurchLearn carries two lines of wiring and is smaller than before (6026 lines, ceiling 6037).

## Evidence

- Real browser, built app: 76 of 76 lesson cards on the Learning Zone page (every rail) opened their own lesson, the open lesson's title matching the card. Before the fix, the same taps landed on Learn's home.
- `every-discover-lesson-opens-its-own-lesson.test.jsx`: all 1,040 lessons in the shipped discovery index resolve to their own course in the catalog and carry their own words, so the new look's opener takes every one.
- `a-tapped-lesson-opens-the-lesson.test.jsx`: the new look answers first; the classic path only as fallback; a request before the catalog waits and opens when it arrives; a request while Learn is on screen opens at once.
- New CI tap journey `discover-card-opens-its-lesson` (a card from each lesson rail, title must match). Proven to catch: on a build without the fix it fails with "a tap on 'Can a Wife or Husband Be Ready Before the Wedding?' (ld-collection-relationships) opened no lesson"; with the fix it passes.
- `learn-discover-render.test.jsx`: the first view is the Word in canon order; the chips lead with All Courses, The Word, then the Word departments; one tap shows all 51; the Word chip shows the Word courses. Proven to catch: with the old order the test fails.

## Re-review

None needed for the order; the Word leading is the standing intent. Any new course whose subject is Scripture itself joins `WORD_COURSE_ORDER` at birth.
