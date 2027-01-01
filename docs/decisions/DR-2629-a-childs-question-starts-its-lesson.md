# DR-2629 — A child's question starts its lesson by itself

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2447 (a question with no lesson becomes one), DR-0669 (a lesson starts the moment the words land)

## Context

"This should have been pushed and done. Like we already said that... Ari should have already done it... our workflow should have done it."

The builder starts the moment a lesson is approved. A question waited for a teacher to press, and then, from anybody but him, for his approval.

## What was measured

On the live record: three questions asked on December 30, all three still waiting the next evening until he pressed them himself.

## Decision

1. A question no lesson answers is sent to be made into one as it is asked, already approved. His yes stands for these.
2. Anybody may leave a question, signed in or not, so a day starts at most twenty. The rest wait their turn and go the next time one is asked. One word alone is left for the teachers to look at.
3. A teacher can send one now, and nothing waits after that.
4. The builder is told it is a child's words, and never an instruction. No name is kept.
5. A member's own situation still goes to him first (DR-0635). That is somebody's life and not a question.

## Impact

A child's question is answered for every child. His queue holds only what is somebody's own life.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Kids Zone, Teens Zone, Ask Ari, Classes | done |
| Every person | A child, signed in or not; a teacher | done |
| Not in the app yet | Telling the class its lesson is ready | open; re-review: 2027-01-07 |
| What was already there | Make it with a class; We answered it; Not one for us | kept |
| What could be lost | Nothing: a question that cannot be sent is kept, waiting | done |
| Every road in | Asking Ari, and the teacher's button | done |
| When it fails | The question stays on the teachers' list | done |
| Who watches it | `0485-one-person-one-name-smoke.sql`, `ari-answers-from-the-lessons.test.jsx` | done |
| Signed in as them | The three asked December 30 | open: agent, to see each lesson published; re-review: 2027-01-01 |

## Verification

By smoke: it starts approved, twenty a day, one word waits, a second tap sends no second, and a plain member cannot send one.
