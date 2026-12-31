# DR-2598 — Trivia is new every day, from our own lessons

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell (sent the page as it stood)
- **Extends:** DR-0076 (real, never painted) and DR-0236 (nothing waits)

## Context

Engagement → Trivia still asked two questions from June 10 and said fresh ones "will follow the pastor's weekly message once the church inbox is connected." It had waited on that for six months.

## What was measured

- 601 lessons hold 5,224 questions. 4,176 of them quote a verse in the answer.
- 365 lessons have three that play well: short, answered by a verse shown, not given away by the longest choice, and fit for a table with children at it.

## Decision

1. Each day has one lesson's three questions, the same for everyone, turning at midnight at the church. No lesson comes round again inside 60 days.
2. An answer shows the verse. The first answer is the one kept. The set is scored, "Read this lesson" opens it, and "Three more questions" gives another set.
3. The Bishop's own question still stands first when there is one.
4. June's two questions stay as the backup when today's cannot load.
5. The questions are the lessons' own words, taken when the app is built. No model and no cost.

## Impact

There is a reason to open the page tomorrow, and it leads into a lesson.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Love Corner and PoeTech share this page | done |
| Every person | Signed in or not. Children have the same set as grown-ups | open: an easier set; re-review: 2027-01-14 |
| Not in the app yet | Questions from this week's message, and who is playing | open; re-review: 2027-01-14 |
| What was already there | The Bishop's live question, its history, and answers kept for the church | kept |
| What could be lost | Nothing | done |
| Every road in | The Trivia tab | done |
| When it fails | The kept questions, and words that say so | done |
| Who watches it | `trivia-is-new-every-day.test.jsx`, over every question | done |
| Signed in as them | On his phone | open: Darrell; re-review: 2027-01-02 |

## Verification

The tests check every question against its own lesson, and 120 days in a row for repeats.
