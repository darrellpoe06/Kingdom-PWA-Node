# DR-2562 — The questions match the level that was read

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-1386 (how a check is taken), DR-2084 (a lesson at every age)

## Context

"The questions for the kids have to align with the lessons that they're receiving at the levels that they're receiving. And every level has to have questions that match... How could a kid answer that when it's not even in a lesson?"

## What was measured

Each lesson carried one set of questions, written from the grown-up text and shown at every level, under the words "The answer is in what you just heard." A child's own text answered 41 of every 100, and 102 of 598 lessons had none a child could answer. Youth, teens and seniors: about 70 of 100.

## Decision

1. A level is asked only what its own text answers: the answer, what is asked about, and any verse named must be in it.
2. The rest come from that same text: what a word means as the lesson explained it, a verse to finish, or something the lesson said to finish. Child 5, youth 7, teen and senior 8.
3. What stands in quotation marks may be a lie the lesson is answering, and is not asked that way unless it is a verse with its place.
4. Questions written for a level (`quiz.levels.child`) come first. The grown-up lesson keeps its own.
5. Ari gives a child no answer that is only in the grown-up text.

## Impact

Every lesson at every level has questions it answers: 2,262 levels. What was passed before stays passed.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Kids, Teens, the lesson page and its study page, the older reader | done |
| Every person | Every level | done |
| Not in the app yet | Questions written by hand for each level of a new lesson | open; re-review: 2027-01-06 |
| What was already there | The grown-up questions, scores and stars | kept |
| What could be lost | A question a child could have reasoned out and was not told | said here |
| Every road in | Read, heard, in class | done |
| When it fails | A level with no words is left with the lesson's own set | done |
| Who watches it | `questions-match-the-level.test.jsx` reads every lesson at every level | done |
| Signed in as them | A child on his fold | open: Darrell; re-review: 2026-12-31 |

## Verification

By test over every lesson, and by a child's check taken and passed on the lesson he sent.
