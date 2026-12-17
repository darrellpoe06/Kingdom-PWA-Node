# DR-2012 — L465: Understanding Jewish Identity and Race in Historical Context

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll465-understanding-jewish-identity-and-race-in-historical-context.js` (L465, new, one file to a lesson); `app/src/__tests__/living-lessons-l465-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `9879ad8c-6c35-4d25-8151-d34515e93ae6` (Darrell, typed, 2026-12-07 05:47:37). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5939e125ef7c3ee15ad31eb140b4917b7576b2634e4863deb27e9384fd096e4f`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 139 / 139 | passed | 1360741 ms |

## Impact

The teaching reaches the reader as L465 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L465.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding Jewish Identity and Race in Historical Context in 6 movements: Jewish People as Victims of Racism and Beneficiaries of Privilege; Early Settlements and Religious Persecution; Material Effects of Anti-Jewish Sentiment; Disclaiming Christianity; Anti-Communism and Ideological Turmoil; Settler Colonialism and Zionism. It is placed in living-lessons.

Movements, Word first:

1. Jewish People as Victims of Racism and Beneficiaries of Privilege
2. Early Settlements and Religious Persecution
3. Material Effects of Anti-Jewish Sentiment
4. Disclaiming Christianity
5. Anti-Communism and Ideological Turmoil
6. Settler Colonialism and Zionism

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 139 of 139 verbatim.
- Pinned in `living-lessons-l465-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `9879ad8c-6c35-4d25-8151-d34515e93ae6`.
- re-review: 2027-01-15
