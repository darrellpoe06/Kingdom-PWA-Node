# DR-2480 — Chapter quizzes load from the owner's private file

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell (priority: the manuscript integrated into all five courses)
- **Extends:** DR-2465, DR-2474

## Context

A course issues no certificate until it has a published quiz, and typing 26 quizzes by hand is slow.

## What was measured

- 130 questions drafted for all 26 chapters; each rests on a sentence found verbatim in that chapter.
- The loader accepted all 26 quizzes of the real file in a test. The file stays out of this public repository.
- In 74 of 130 the correct choice is the longest or ties for longest, a clue a student could use.

## Decision

The administration page loads quizzes from the owner's file and publishes them. Loading is the owner's approval. A
lesson that already has a published quiz keeps it.

## Impact

No database change and no permission change.

## Verification after merge

Deploy and site-health green, then the owner loads the lessons and the quiz file.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Questions not yet read by the author; answer length is uneven | owner | open: review and say what to change; re-review: 2027-01-11 |
| The manuscript file ends chapter 22 mid-sentence | owner | open: supply the ending or a newer file; re-review: 2027-01-11 |
