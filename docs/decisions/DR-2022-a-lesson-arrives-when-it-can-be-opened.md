# DR-2022 — A lesson arrives when it can be opened

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Arrivals / Your lessons / Messages
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-1253, DR-0639, DR-0616, DR-0076, DR-2010

## Context

Darrell, 2026-12-17, with the Arrivals card on screen: a card read "Your
lesson is published" and under it only "L474", with no title. He asked why a
lesson has no title.

## What was measured

- The lesson builder tags a row `lesson-published` and `lesson-id:` as soon as
  its branch is pushed (`infra/nas-lesson-builder/lesson_builder.py`, the
  publish step). That is before the pull request merges.
- L474's pull request (#3257) was open when the card showed. 28 lesson pull
  requests were open at that hour, the oldest about 21 hours old.
- `publishedLessonOf` reads the title from the lessons this build of the app
  holds. A lesson not merged yet is not there, so the title was empty and the
  card fell back to the bare number. OPEN pointed at a lesson the app did not
  have.
- L423 on the same card was merged, and its title showed.

## Impact

A card said published for a lesson nobody could read yet, and it had no name.
The Message for the same event would have carried the same bare number.

## Decision

1. `publishedLessonOf` reports `live`: whether this build holds the lesson.
2. `lessonArrivals` makes no published arrival for a lesson that is not live.
   The card appears when the lesson can be opened, and it carries its title.
3. `publishedMessage` returns nothing until the lesson is live, so the
   Message is still owed and is sent with the title once it is.
4. Not changed here: the phone push for the same event is queued by the
   database when the tag is written, so it can still arrive early. Moving the
   tag to after the merge is builder work. re-review: 2026-12-19.

## Verification

- `arrivals.test.js`: a lesson tagged published and not live is no arrival;
  the same lesson live is an arrival with number and title.
- `member-lesson-messages.test.jsx`: not live gives no Message; a merged
  lesson reads live.
- 162 tests across the arrival, inbox and message files pass.
- Not yet seen on the live site; the proof there is the L474 card showing its
  title after #3257 merges.
