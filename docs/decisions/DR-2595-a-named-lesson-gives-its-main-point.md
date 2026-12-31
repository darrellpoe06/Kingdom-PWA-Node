# DR-2595 — A named lesson gives its main point

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-0610 and DR-1185 (what is already taught is named, not taught twice)

## Context

Reading lesson 687, he met "Named, not re-taught... they are not taught again here." He said: "I think we should just touch on it lightly with the main point so it could be clear in that lesson. And then I even think we should link to the other message so they can get the full dose of that."

## What was measured

- 184 lessons name 214 others by number. None of those numbers opened anything.
- 25 lessons told the reader outright that something would not be taught there, across 43 readings.
- Every lesson that is named already carries its own promises to its reader, most of them with the verse.

## Decision

1. Where a lesson passed over another, it now says "Go deeper", keeps the sentence that named it, and gives that lesson's title and main point.
2. The main point is the named lesson's own words, never new ones. It is on the screen and in Read Aloud, at every age.
3. "Open the whole lesson" stands under each. A lesson's number anywhere in the reading opens it too.
4. The lesson that opens has "Back to where you were" at the top, and the first lesson keeps its place.
5. New lessons name another by number and say its point. The guide they are written from says so.

## Impact

A reader who wants more goes to it and comes back, without searching.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Read, Listen and Read Aloud in the lesson reader | done |
| Every person | Every age version | done |
| Not in the app yet | The classic page and the big-screen presenter keep the lesson's first wording | open; re-review: 2027-01-14 |
| What was already there | The teaching is still in one place, so no lesson is taught twice | kept |
| What could be lost | Nothing: no lesson file was changed | done |
| Every road in | The number, and the button | done |
| When it fails | A number that cannot be found stays as it was written | done |
| Who watches it | `a-named-lesson-gives-its-main-point.test.jsx`, over the whole catalog | done |
| Signed in as them | Lesson 687 on his phone | open: Darrell; re-review: 2027-01-02 |

## Verification

The test reads every lesson at every age and fails if one passes over a lesson the reader could open.
