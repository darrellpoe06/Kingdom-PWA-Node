# DR-1792: Every lesson ends in prayer, in Jesus' Name

**Date:** 2026-12-07
**Status:** Accepted
**Tier:** A (one pure library, one line in the reading every mode shows and speaks, an optional field the NAS builder carries; no schema, no new refusal path)
**Type:** feature
**Area:** `app/src/lib/lesson-prayer.js`, `app/src/components/learn-studio/LessonExperience.jsx` (`readingTextFor`), `infra/nas-lesson-builder/lesson_writer.py` (the SHAPE), `infra/nas-lesson-builder/lesson_builder.py` (`lesson_prayer`, `lesson_module`), their tests
**Sent in by:** Darrell, 2026-12-07: "All lessons should have a prayer in the end... make sense? In Jesus Name", "In context prayer based on the lessons... make sense?", "Build the prayer at the end of every lesson".

## Context

A lesson taught, answered its title and stopped. Nothing prayed.

## What was measured

- No lesson carried a prayer. `grep -i prayer` over the lesson builder and the lesson screen found no field and no surface; the builder's shape ends at `lesson_close`.
- All 1,082 mounted lessons carry a title and an anchor reference (walked through `learnInventory` on 2026-12-07: 0 without a reference, 0 without a title). So a prayer in the lesson's own context can be made for every one of them today.
- `readingTextFor` is the one text Watch, Read and Listen show and speak. What it ends with is what the reader hears last.

## Decision

1. **The reading ends in prayer.** `readingTextFor` now ends with one paragraph: "Let us pray." and the lesson's prayer. It follows the title’s answer, which still stands last in the teaching.
2. **A lesson's own prayer is prayed when it has one.** `lesson.prayer` may be one string or one per reading level. The NAS builder now asks every writer for it, written for that lesson, and carries it into the lesson.
3. **A lesson without one prays the house's prayer, made from that lesson.** It names the lesson's title and its first anchor reference and asks for the doing of it. Child and youth readers get a shorter prayer in the first person. It quotes no verse.
4. **Every prayer is addressed to Yahweh and closes in Jesus' Name.** A written prayer that forgot its close is given it, in the app and in the builder. It is never shown without it.
5. **A written prayer may hold no quotation.** The prayer is not part of the text the verse gates read, so the builder leaves out any prayer with a quotation mark and the app prays the house's prayer for that lesson. Nothing here refuses a build.

## Impact

Every lesson, at every reading level, now ends in prayer on the screen and in the reading voice. New lessons from the builder arrive with their own. The 1,082 lessons already in the library pray the house's prayer until a written one is given to them.

## Not done here

- **Written prayers for the lessons already in the library.** The house's prayer names each lesson and its reference, but it is one form of words. A prayer written for each of the 1,082 needs a writer and the gates. `re-review: 2026-12-14`.
- **The classic lesson page.** This lands on the lesson screen (Watch, Read, Listen). The older full-page view does not read `readingTextFor`. `re-review: 2026-12-14`.

## Verification

- `lesson-prayer.test.js`, 8 tests: the whole catalog is walked and the reading ends in the prayer for every lesson at all five levels; each house prayer names its own lesson's first anchor reference. Proven to catch: a prayer without its close is given it, and one that has it is left alone.
- `lesson-title-answers.test.js` and `lesson-experience-prototype.test.jsx`: four claims that the reading ENDS on the answer or the stories failed when the prayer was added, as they should. Each now proves the prayer is there, takes it off, and checks the older claim against the teaching. 88 pass.
- `python3 -m unittest test_lesson_builder`: 179 OK, 5 new. Proven to catch: a prayer with a quotation mark is not carried.
- After merge: open any lesson on Read and scroll to the end; play it on Listen and hear the last paragraph.
