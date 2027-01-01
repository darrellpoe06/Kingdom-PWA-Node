# DR-2659: Half the questions have no false choice in them

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A (the questions after every lesson)
- **Type:** feature
**Area:** `app/src/lib/quiz-all-true.js`, `quiz-at-level.js`, `StudyQuiz.jsx`, `ChurchLearn.jsx`, `eternal-algorithms-course.js`
**Asked for by:** Darrell, 2027-01-01, 2:56 and 2:57 PM
**Pairs with:** DR-2562 (the questions match the level), DR-1404 (every pattern has a test), DR-2025 (the quiz tests the Word)

## Context

He took a Gospels check where every choice was true and one was the answer: "it actually reinforces all the truth in everything. You’re not trying to get I gotcha... I think you need both." Ten questions, five of this kind and five of the usual, and "I don’t want to be confusing either".

## What was measured

- 607 lessons, 5,284 questions, nearly all with false choices. Most ask ten.
- The 156 Gospels and Algorithms patterns already ask with other patterns’ truths, and did not say so.
- Setting other right answers beside a question gave choices that did not fit, and was thrown away. What a lesson says a person will learn is already paired with its verse: 743 such questions in all.
- Little, Bjork, Bjork and Angello (2012): good choices beside the right one helped people remember what those choices said as well.

## Decision

1. **Every choice is a verse from that lesson, word for word.** The question is the lesson’s own point.
2. **The page says so above it:** all of these are true. After an answer each other verse is said again with what it does answer, and a true choice is never called simply wrong.
3. **A lesson with too few pairs** asks its own question with verses as the choices, and then, three at most, which verse is which. What a liar says in the Word is never set under "all of these are true".
4. **Ten at a sitting.** Taken again, it asks the ones that were not asked. None is lost.
5. **A child gets two, youth three, teen and senior four,** and only from that level’s own words.

## Impact

People hear three truths for every question of this kind, and nobody is tricked.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The lesson, its study page, the older reader, Kids, Teens | done |
| Every person | Every level | done |
| Not in the app yet | Older lessons with two or three of these, not five: more pairs written for them | open; re-review: 2027-01-15 |
| Not in the app yet | The lesson writer writes this kind for each new lesson | open; re-review: 2027-01-08 |
| Not in the app yet | Which kind people remember better, from their own answers a week later | open; re-review: 2027-01-22 |
| What was already there | Every question written before, every score and star | kept |
| What could be lost | Nothing | done |
| Every road in | Read, heard, in class, taken again | done |
| When it fails | A lesson with no verses to choose from keeps its own set | done |
| Who watches it | `every-choice-is-true.test.jsx` reads every lesson | done |
| Signed in as them | A lesson he has not taken | open; re-review: 2027-01-02 |

## Verification

`every-choice-is-true.test.jsx` and `questions-match-the-level.test.jsx` over all 607 lessons.
