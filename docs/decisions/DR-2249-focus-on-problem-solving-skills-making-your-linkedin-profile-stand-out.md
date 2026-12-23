# DR-2249 — L593: Focus on Problem-Solving Skills — Making Your LinkedIn Profile Stand Out

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll593-focus-on-problem-solving-skills-making-your-linkedin-profile-stand-out.js` (L593, new, one file to a lesson); `app/src/__tests__/living-lessons-l593-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `b9493c74-ddce-4b54-b743-73f6dddde42a` (Darrell, typed, 2026-12-16 02:00:31). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `58ae2f15d04db1c7a7f7ec59e1eff5ea4eee0014fd3adf52d4c7b7f2781fb441`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 52 / 52 | passed | 1334760 ms |

## Impact

The teaching reaches the reader as L593 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L593.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Focus on Problem-Solving Skills — Making Your LinkedIn Profile Stand Out in 5 movements: Do Not Waste Time on Fruitless Endeavors; Make Your Skills and Achievements Visible; Use AI Tools to Enhance Your Profile; Post Regularly to Show Your Thought Process; Prepare Problem-Solving Stories for Interviews. It is placed in living-lessons.

Movements, Word first:

1. Do Not Waste Time on Fruitless Endeavors
2. Make Your Skills and Achievements Visible
3. Use AI Tools to Enhance Your Profile
4. Post Regularly to Show Your Thought Process
5. Prepare Problem-Solving Stories for Interviews

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 52 of 52 verbatim.
- Pinned in `living-lessons-l593-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `b9493c74-ddce-4b54-b743-73f6dddde42a`.
- re-review: 2027-01-22
