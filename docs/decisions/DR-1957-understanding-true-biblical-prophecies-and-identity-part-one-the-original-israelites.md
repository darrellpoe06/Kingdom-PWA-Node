# DR-1957 — L423: Understanding True Biblical Prophecies and Identity — Part One: The Original Israelites

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll423-understanding-true-biblical-prophecies-and-identity-part-one-the-original-israelites.js` (L423, new, one file to a lesson); `app/src/__tests__/living-lessons-l423-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `b103e4e2-bb25-4f0b-89ba-070f28d37859` (Darrell, typed, 2026-11-27 22:02:40). Row `d8cad893-bfc1-4859-ba7e-81a466a4ee15` (Darrell, typed, 2026-12-02 03:03:49). Row `4bd1acea-d668-4956-b555-d5c7dbdae4cd` (Darrell, typed, 2026-12-02 03:04:09). Row `a7681a3f-a357-4f51-831e-b4d8cfd90ae8` (Darrell, typed, 2026-12-02 03:17:48). Row `4862bbcd-4cac-4819-8e76-cb17e87c3844` (Darrell, typed, 2026-12-02 03:18:07). Row `796294e5-9172-41e6-b9a1-f195f3f01593` (Darrell, typed, 2026-12-06 03:47:46). Row `e5a43cce-c820-4cce-b830-4a344b757905` (Darrell, typed, 2026-12-06 22:20:36). Row `a69c4f3f-4244-474b-a62e-ffe43b514502` (Darrell, typed, 2026-12-07 00:02:48). Row `76eeaacf-65d9-4ad8-98ee-3bae59e9d8f5` (Darrell, typed, 2026-12-07 05:32:58). Row `3a778c4a-981c-4037-8b67-ecba6c411cd4` (Darrell, typed, 2026-12-15 18:03:37). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `9e17c55ff2c26ce9765a52dd354b7a9ff2893d5dbba2f33c5f3575fcd4b00ca3`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 107 / 107 | passed | 1104029 ms |

## Impact

The teaching reaches the reader as L423 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L423.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding True Biblical Prophecies and Identity — Part One: The Original Israelites in 6 movements: The Burden of Bondage in Ancient Egypt; The Covenant Promise of Blessing; The Historical Reality of Jesus' Appearance; The Gathering of Scattered Israelites; The True Children of Abraham; The Importance of Recognizing False Narratives. It is placed in living-lessons.

Movements, Word first:

1. The Burden of Bondage in Ancient Egypt
2. The Covenant Promise of Blessing
3. The Historical Reality of Jesus' Appearance
4. The Gathering of Scattered Israelites
5. The True Children of Abraham
6. The Importance of Recognizing False Narratives

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 107 of 107 verbatim.
- Pinned in `living-lessons-l423-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `b103e4e2-bb25-4f0b-89ba-070f28d37859`, `d8cad893-bfc1-4859-ba7e-81a466a4ee15`, `4bd1acea-d668-4956-b555-d5c7dbdae4cd`, `a7681a3f-a357-4f51-831e-b4d8cfd90ae8`, `4862bbcd-4cac-4819-8e76-cb17e87c3844`, `796294e5-9172-41e6-b9a1-f195f3f01593`, `e5a43cce-c820-4cce-b830-4a344b757905`, `a69c4f3f-4244-474b-a62e-ffe43b514502`, `76eeaacf-65d9-4ad8-98ee-3bae59e9d8f5`, `3a778c4a-981c-4037-8b67-ecba6c411cd4`.
- re-review: 2027-01-15
