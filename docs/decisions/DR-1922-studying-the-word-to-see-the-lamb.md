# DR-1922 — L408: Studying the Word to See the Lamb — Pray and Look, Understand in Context, and Live It Out

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons-class.js` (L408, `ll408-studying-the-word-to-see-the-lamb`); `app/src/lib/living-lessons-dates.js`; `app/src/__tests__/living-lessons-l408-verses.test.js` (new); the counts a new lesson moves (`learn-crosslist.test.js` and the six baselines).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `29d2c703-6692-44aa-88d2-c347bea1ae3c` (Darrell, typed, 2026-11-12 12:17:15). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `eddd07003713fcf56396f368a9228dfea8ff3da2e7aba973c051347eaf34417a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| gemini | gemini | 236 / 236 | passed | 34861 ms |

## Impact

The teaching reaches the reader as L408 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L408.** Shipped version: **gemini** (primary writer gemini passed every gate). Darrell sent a link to a public podcast episode on how to study the Bible. Its automatic captions were fetched and studied on our own machines; their wording is not verified, and the tail of the episode was not read. The lesson teaches from the Word that the whole Bible reveals Jesus (Luke 24:27; John 5:39-40), shows the Lamb in the five books of Moses, and teaches study as prayer, slow reading, context and obedience. It corrects the episode’s Psalm 8 claim by Hebrews 2:7-9, tests its vision account and its advertisement by Isaiah 8:20 and 2 Peter 1:19, and is placed in Living Lessons.

Movements, Word first:

1. One Book, One Author, One Person
2. The Lamb in the Five Books of Moses
3. Pray: Begin With the Author
4. Look: Read Slowly, Word Beside Word
5. Understand: Never a Verse Alone
6. Who Is Discipling You: Meditate Day and Night
7. Live It: The Word Asks for a Response
8. Test Every Light, This One Included

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 236 of 236 verbatim.
- Pinned in `living-lessons-l408-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `29d2c703-6692-44aa-88d2-c347bea1ae3c`.
- re-review: 2027-01-14
