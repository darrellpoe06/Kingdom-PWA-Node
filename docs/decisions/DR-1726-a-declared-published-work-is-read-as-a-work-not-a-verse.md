# DR-1726: A declared published work is read as a work, not a verse

- **Date:** 2026-12-01
- **Status:** Decided
- **Grounds:** The Malcolm X lessons (DR-1725) quote him from his books and letters, each quotation followed by its source in plain words, as DR-0331 requires of any quoted words. The shared Living Lesson gate read every such parenthesis as a Bible reference and failed it as an "unresolved reference"; without the parenthesis, the bare-quote check failed instead.
- **Pairs with:** DR-0331 (no words in quotes without their source), DR-0076 (verification), DR-1477 (the shared gate), DR-1712 (a quote is verified against the words the record holds).

## Context

`verbatimFaults` in `app/src/__tests__/helpers/living-lesson-gate.js` checks that every `"..." (Ref)` is the KJV text of Ref. A lesson that teaches a person's own words, from a book or letter, has quotations whose source is a work, not a verse.

## What was measured

- On L337 and L363, the only gate failure was those labels: `unresolved reference (The Autobiography of Malcolm X)`, `(letter from Jedda, 1964)`, `(letter from Mecca, The Autobiography of Malcolm X)`, `(Malcolm X Speaks)`. Every other check passed.

## Impact

A lesson can quote a person from a named published work and still pass the gate that holds every verse to the KJV, without that gate being loosened for anything else.

## Decision

`livingLessonGate` and `lessonGateFaults` take `quotedWorks`: the names of the published works the lesson's own test declares. A quotation whose label is exactly one of those names, or one of them followed by a comma and more ("The Ballot or the Bullet, Cleveland, 1964"), is not read as a verse. Every other label is still read as Scripture. Each declared work is named in the lesson's `sources`, and its quotations are checked word for word against the work when the lesson is written (the books are in copyright and are not kept in this repository).

## Verification

`living-lesson-gate.test.js`: 28 green, three of them new. Proven to catch:
- the same quotation with no declaration is still an unresolved reference;
- a label that merely starts with a declared name ("The Autobiography of Malcolm X Revised") still fails;
- a misquoted verse beside a declared quotation still fails.
