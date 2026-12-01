# DR-1733: A lesson opens on the lesson; the level row is in it, never a screen in front of it

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (removes one screen from the new-look lesson; no schema, no storage)
**Type:** fix
**Area:** `app/src/components/learn-studio/LessonExperience.jsx`, `app/src/__tests__/lesson-experience-public.test.jsx`
**Sent in by:** Darrell, 2026-12-01, on the screen that reads "Who is learning? Pick first, then start" above a "Start this lesson" button: "What happened?!!!!!! Why not the lesson?!!!!!!!!", "Another layer?!!!!!!!!!!", "How many click.... ?!!!!"
**Pairs with:** DR-0717 (the level is picked before the lesson starts; amended here for the new-look lesson), DR-1702, DR-0075, DR-0076

## Context

**SHOULD.** Tapping a lesson shows the lesson.

**ARE.** In the new-look lesson (`LessonExperience.jsx`) a lesson with more than one age version opened on a start screen: the title, the classic level control and "Start this lesson". The lesson's words and its Watch / Listen / Read tabs were one more press away. From the Learning Zone that made three presses to reach a lesson: the topic, the lesson's card, then Start.

## What was measured

- `LessonExperience.jsx`: `started` began false whenever `lessonTools.levelFirst` existed, and the lesson body rendered only when `started` was true.
- The lesson already carries a Child..Senior row at the top of every mode (`LevelChips`, in Watch, Listen and Read), which changes the version in place.
- DR-0717 (2026-10-01) asked for the level "in the reader.... at the beginning before the lesson starts". The row at the top of the lesson, above its first words, still answers that. The extra screen was how it was built for the new look, and it is what he rejected today.

## Impact

Every lesson with age versions cost one more press than it needed, on the screen a newcomer meets first. A person who taps a lesson and sees a button instead of the lesson reads it as the lesson not opening.

## Decision

1. **The lesson opens on the lesson.** The start screen is removed from `LessonExperience.jsx`; the lesson body renders at once at the level the device already holds.
2. **The level is still chosen at the beginning.** The Child..Senior row stays at the top of each mode, above the first words. DR-0717 stands for where the level is offered; it no longer means a screen in front of the lesson in the new look.
3. **The classic lesson card is unchanged.** Its own "Start this lesson →" opens a closed guide and is a different control (DR-0702).

## Verification

- `lesson-experience-public.test.jsx`: the opened lesson has no `lesson-experience-start`, no "Start this lesson" button, the mode tabs present and the level row with at least five levels (proven to catch: with the start screen back the first assertion fails). The file's other nine cases pass with their Start presses removed.
- The seven other test files that open a lesson (`feature-presence`, `lesson-opens-fast`, `the-room-is-the-lesson`, `the-place-is-visible-and-continue-stays`, `learn-lesson-space`, `the-level-is-picked-before-the-lesson-starts`, `learn-discover-nav`) pass unchanged.
- **Honest limits.** Not yet walked on the live build. `re-review: 2026-12-03`, open a lesson from a topic on a phone and count the presses.
