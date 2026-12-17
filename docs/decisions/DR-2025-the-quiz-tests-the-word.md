# DR-2025 — The quiz tests the Word

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Lesson builder (the towers' staged writer) / Living Lessons quiz
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-2010, DR-2023, DR-0098, DR-0076, DR-1908, DR-1929

## Context

Darrell, 2026-12-17, with L423's quiz on screen: the question asked for the
skin color of Jesus "according to historical context", marked "Dark" right
and his answer "Brown" wrong. He asked what the difference is.

## What was measured

- There is none. Two options meant nearly the same thing, and the right
  answer was a claim from the video that was sent in. No verse the lesson
  reads states it.
- The quiz task said a question is "on what the Word shows" and that an
  explanation "may" place a tag. Nothing checked that a verse stood behind a
  question, and nothing spoke about options that overlap.
- Counted across the tower-written lessons on main: 18 lessons hold at least
  one quiz question whose question and explanation name no verse (63
  questions in all). L423 held 3.

## Impact

A reader was marked wrong on a matter the Word does not settle, by a quiz
that was testing the source. The source is weighed by the Word (DR-2010); a
quiz that sets its claim as the right answer teaches it.

## Decision

1. The quiz task now says: every question is answered by a verse in its
   table and its explanation names that verse; never ask about a claim of the
   source that no verse states; never two options that mean nearly the same.
2. A new check refuses a question whose text names no verse and places no
   tag. The quiz bank (DR-1908) still joins sound questions across attempts.
3. L423: the skin-color question and the question about school narratives
   are replaced by questions Matthew 2:13 and Deuteronomy 6:7 answer, both
   verses the lesson already reads.
4. Not done here: the other 61 questions in 18 landed lessons, and the open
   lesson pull requests written before this. re-review: 2026-12-19, with the
   count from the first lessons written under this rule.

## Verification

- `test_lesson_staged.py`: a question resting on a claim is refused; one
  naming its verse, or placing its tag, passes; the task carries the rule.
- The builder suite passes; L423's own verse test passes.
- Not yet proven: a tower-written quiz under this rule.
