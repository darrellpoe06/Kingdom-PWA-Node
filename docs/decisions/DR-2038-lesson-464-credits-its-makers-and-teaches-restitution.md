# DR-2038 — Lesson 464 credits its makers and teaches restitution as written

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Learn (Living Lessons content)
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-2035, DR-2036, DR-0415, DR-0076, DR-1353

## Context

Darrell, 2026-12-17, on Lesson 464: the lesson is from a content creator, not
from him, and credit belongs to the people each time. On its line about
reparations: Yahweh said repaying and repair. He asked that the correction be
explained in the lesson so A.I. is better understood, with the source cited.

## What was measured

Lesson 464 was written before DR-2035 and DR-2036 and merged on 2026-12-17
(#3246). Its adult text named Darrell as the speaker in 24 places and held
four sentences that called repaying a wrong a simplified narrative needing
nuance. Its research row holds a link: a documentary, "Ancient Black Europe:
The Complete Documentary (Remastered Edition)", by African History Fountain,
read from the video's own public card.

## Impact

The lesson stops putting a filmmaker's words in Darrell's mouth, and stops
hedging where the Word is plain. Its length stays under the reader ceiling
(2,993 words).

## Decision

1. The 24 places now name the documentary. His name stands once, in the
   correction note.
2. The four sentences now quote Leviticus 6:5 from the KJV, verbatim, and say
   in our voice that whoever took is to restore it and add to it.
3. A correction note and the cited source stand before the closing
   confession, as in Lessons 453 and 457.

## Verification

`a-sent-in-lesson-is-not-credited-to-darrell.test.js` now holds Lesson 464;
`living-lessons-l464-verses.test.js` resolves every quoted span verbatim;
`new-lessons-keep-a-reader-length.test.js` passes. The adult text, three age
bands, the family line and four quiz items were changed; only the adult text
was read back in full. Not yet seen on a phone.

re-review: 2026-12-19
