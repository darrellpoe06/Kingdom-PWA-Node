# DR-2460: A shared lesson shows before the rest of Learn

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:09 PM CT: the app must open quickly; closes the first gap of DR-2459
- **Extends:** DR-2459 (the lesson books open with Learn), DR-1889 (an index is made, not committed)
- **Word:** Habakkuk 2:2

## Context

A lesson link is how a person outside the church first meets the app. On a new phone it loaded every lesson before it showed one.

## What was measured

The Living Lesson 380 link, on a phone-sized browser with a 10 Mb signal and a processor slowed four times, nothing kept yet:

| | Before | After |
| --- | --- | --- |
| The lesson's title is on the screen | 34.3 s | 5.3 s |
| Sent for that one lesson | every book | 9 KB |

## Impact

Everyone who opens a lesson someone sent them.

## Decision

1. **Every lesson has a small file of its own:** title, verses, and words for each age. It is made from the catalog with the discover index, never written by hand, so it says what Learn says.
2. A link to a lesson shows that file first, in the words for the reader's age, while the books load behind.
3. **When Learn is ready it takes over by itself, unless the person has begun to read.** Then nothing moves under them, and a button opens listening, pictures and the quiz.
4. A link to a lesson that is not there opens Learn, as before.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Opening the rest starts at the lesson's cover, not at the line being read | agent | open: carry the place across; re-review: 2027-01-05 |
| A lesson link with no signal still needs the books kept, or the lesson seen before | agent | open: keep each lesson opened; re-review: 2027-01-05 |

## Verification

`a-shared-lesson-opens-first.test.jsx` compares the file of every lesson with the catalog; the built app timed old and new, and looked at.
