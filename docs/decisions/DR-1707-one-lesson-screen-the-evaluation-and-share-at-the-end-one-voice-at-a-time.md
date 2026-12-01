# DR-1707: One lesson screen: the evaluation and Share at the end, one voice at a time, the picture with the words

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (the new-look Learn; no schema, no new storage, no automation)
**Type:** feature + fix
**Area:** `app/src/components/learn-studio/` (LessonEnd.jsx new; LessonExperience, LessonExperienceTools, LessonsInOrder, LearnStudio and their CSS), `app/src/lib/voice-floor.js` (new), `app/src/lib/speech-shape.js`, `app/src/lib/use-read-aloud.js`, `app/src/lib/learn-discover-index.json` (regenerated), three new tests
**Sent in by:** Darrell, 2026-11-30, with twelve screenshots: "comprehensive review... make sure we can read everything and our readers don't conflict... the adult reading spaces need to put the evaluation at the end of the lessons... especially the children lessons with the pictures and words... can they coexist properly"; "the share button takes you back to the old system... we need one quality system that has all features"; "Our list view looks weird too... the level text is way bigger"; "There isn't really a share button to the new system or from the new system."
**Narrative:** `docs/99-session-notes/2026-11-30-learn-comprehensive-review.md`
**Pairs with:** DR-1674, DR-1677, DR-1680 (PR #2930, carried in by this change), DR-1685, DR-0698, DR-0718, DR-0076, DR-0239

## Context

Darrell asked for one quality lesson system with every feature, readable on every screen, with readers that do not conflict. The upgrade toward that had stopped mid-way.

## What was measured

- The upgrade that stopped mid-way is PR #2930 ("Learn, whole", 77 files): open since 2026-11-26, conflicting with main, red.
- `learn-discover-index.json` held 338 Living Lessons; the catalog holds 345. Nothing compared them. The page said 338 beside a list that said 345, and `learn-discover.test.js` failed on main for every pull request after L347 joined the Relationships shelf.
- The quiz lived only under Study, in a closed fold. The lesson screen had no Share; its one button left for the classic page.
- The lesson screen's narrator and the app's READ panel did not know of each other: with a cloned voice both played.
- The reader cut "In October 1997 Dr. Frederick K.C. Price began..." into four pieces at each full stop.
- At 390 px with the reader on, the book's picture ran 2 px and the docked bars 8 px past each edge.
- The list view drew five age buttons under every lesson; search showed 1 of 31 results in a sideways row.
- All 1,040 lessons in 51 courses resolve from their link, can be read aloud at every version they carry, and carry a quiz. 64 have no cover of their own (38 Prophetic Voices, the 10 newest Living Lessons, 16 others).

## Decision

1. **PR #2930 lands through this change**, merged with main. Where they disagreed on Relationships, main's later work stands (DR-1686, DR-1692, DR-1702); DR-1675's four-part grouping and its gate are not carried.
2. **The lesson ends with what comes next** (`LessonEnd`), in Watch, Read and Listen: the same quiz, graded and filed by the same function, open for Adult and Senior and one tap away for younger readings; then Share (the classic recorded share) and the downloads. The "open the full lesson page" button shows only where no tools are handed in.
3. **One voice at a time** (`voice-floor`): a reader takes the floor before it speaks and the holder is quieted first.
4. **A full stop after a title, an initial or inside a number does not end the sentence.**
5. **The picture stays with the words**: during Read Aloud the picture pins under the header, at most 30% of the screen. On for Child and Youth, off for others; "Picture on/off" is kept on the device.
6. **The list chooses who is reading once**, kept on the device ("Ask me" opens the cover as before); Play sits on the lesson's own row.
7. **Search results are a grid.** The phone overflow is closed.
8. **The index is checked against the catalog** (`learn-discover-index-is-fresh.test.js`).

## Impact

- No schema, storage or automation changes. The spoken catalog goes from 47,403 pieces to 47,167 (false sentence ends joined), so the pinned voice sample was regenerated.
- A lesson with tools handed in no longer shows the button to the classic page; the classic page stays reachable from "the old look".

## Verification

- Measured in Chromium on the running screens at 390x844 and 900x1000: no sideways scroll; the pinned picture and the highlighted sentence on screen together; the quiz and Share at the end of the lesson; 31 of 31 search results; one line per lesson in the list.
- New tests: `voice-floor.test.js`, `learn-discover-index-is-fresh.test.js`, and the list test in `learn-functions-in-new-look.test.jsx`.
- Not yet seen on his phone, and not heard with a real voice: the browser used for measurement has none, so a stand-in spoke.

## Not done, with why

- The 64 lessons without a cover need the art lane (the church tower, DR-0579) and Darrell's approval of the pictures. `re-review: 2026-12-07`.
- PRs #2955, #2965, #2947, #2938, #2958 (hold) are other sessions' branches, red or conflicting; listed in the session note. `re-review: 2026-12-03`.

`re-review: 2026-12-07` (on Darrell's phone and the fold: take a quiz at the end of a lesson, share from the lesson, start READ over a playing lesson and hear one voice, read a child lesson aloud with the picture pinned).
