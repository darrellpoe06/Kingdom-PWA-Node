# DR-2032 — Every lesson from Bishop Gwin's messages wears his portrait, his cover and his name

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Learn (covers, titles, figures); lesson builder
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-1713, DR-0719, DR-1433, DR-0076

## Context

Darrell, 2026-12-17, on L475 (a tower lesson from Bishop Gwin's Wednesday
study) opening under a stock picture of another man with no name on it: his
lessons should have his image and labels as before, and his name in the
titles.

## What was measured

DR-1713 gave his portrait, the shared cover and the Bishop Gwin title to a
fixed list of fifteen lessons. The lessons the towers write from his messages
(DR-1433) were on no list: only Wednesday ones were registered at all
(`TAUGHT_BY_BG_IDS`), and nothing read that list for a picture or a title.

## Impact

A lesson of his now follows from its source, not from a list someone must
remember. The lesson builder runs this on the NAS after the merge.

## Decision

1. One set, `BISHOP_GWIN_ALL_LESSON_IDS` (`app/src/lib/bishop-gwin-lessons.js`):
   the fifteen, every Wednesday study he taught, and every lesson listed in
   `bishop-gwin-message-lessons.js`.
2. The builder adds a line to that list at the birth of any lesson whose
   source row is one of his messages, any service (`bg_message`,
   `register_bg_message`).
3. Each lesson in the set carries his portrait as its figure, the shared cover
   (`public/learn-thumbs/bishop-gwin/`), and a title that names him. A
   generated picture never stands on his lesson.
4. The shared cover is a card and page cover, never a count: a lesson is live
   in the new look only with its OWN cover (the fifteen), as the house's
   own-cover tests hold. The cover is resolved against the app's base.

## Verification

`every-lesson-of-his-wears-his-portrait.test.js` (proven to catch a generated
picture on his lesson); builder test
`test_every_message_of_his_is_listed_for_his_portrait_and_name`. Not yet seen
on a phone.

re-review: 2026-12-19
