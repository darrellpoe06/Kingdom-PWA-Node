# DR-2382 — A lesson opens with the issue, then what King Jesus says of it

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (11:54 CT, from his phone, on L405)
- **Extends:** DR-0127 (Word first), DR-2284, DR-1894

## Context

"Context is king... our lessons need to be able to give clarification on the need to use the Word for clarification... of the issues in the world… what does the King Jesus Say? Should we start with the main narratives? Or keep our process? Opportunities and constraints..."

## What was measured

- L405 opened with Daniel 5:27, then "WHAT WAS SENT". The issue was not stated before the Word was, so a reader did not know what the Word was answering.
- "What was sent" is our own errand. A reader was not sent anything.
- 151 of 270 lesson files carry a heading of that kind.

## Impact

Every reader, at all five levels. Nothing in L405 was removed.

## Decision

1. Keep the Word first. Do not open with the world's story: it would set the terms and He would answer to it.
2. After the title: THE ISSUE, in a sentence or two. Then WHAT DOES KING JESUS SAY?, in His own words from the KJV. Then the lesson as it was.
3. Where He left no saying on it, the lesson says so and gives the Word that speaks to it. Nothing is put in His mouth.
4. The heading a reader sees is WHAT THE REPORTS SAY.
5. L405 is the first. Every lesson added from 2026-12-26 opens this way, and its own check fails without it.

## Gaps

| Where | Before | After |
|---|---|---|
| L405, five levels | the Word, then "what was sent" | the issue, King Jesus, the lesson |
| A new lesson written here | no such opening | the template asks, the check holds |
| The house's own lesson writer | no such opening | open: it needs a read list of His sayings to choose from, so it never credits Him with another's words; re-review: 2026-12-27 |
| Lessons already written | no such opening | open: worked back from the newest; re-review: 2027-01-08 |
| Whether a Gospel verse is Him speaking | not marked in our Bible text | open: read by the writer each time; re-review: 2027-01-08 |

## Verification

`living-lesson-gate.test.js` plants the report first, a verse that is not His, and a long issue, and each is caught. L405's own test runs the check on all five levels, and every quotation is matched to the KJV.
