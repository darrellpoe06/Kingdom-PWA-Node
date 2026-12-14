---
id: DR-1788
title: The chatbot that did not know your state - L369 teaches near counsel, proved and owned
date: 2026-12-07
status: accepted
supersedes: []
superseded-by: null
tier: A
entities: [poetech]
grounds: [WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS]
source: lesson lane; Gmail thread `1a1f08ca65a25e73` (a higher-education leaders' digest, forwarded with the word Lessons)
---

## Context

Darrell forwarded a multi-story higher-education digest with one word above it, Lessons. One teaching, one lesson (DR-0610): of its dozen items this lesson takes ONE, teens asking general AI chatbots for college advice while the chatbots, as reported, miss the state's own programs (direct admission, virtual advising) and fall back on generic advice. The same digest's AI-portfolio course item is carried only as the practice that answers it (write down what you asked, what it said, what you checked), not as a second lesson. `lesson-already-built.mjs --thread` found nothing; a search of app/src/lib, docs/decisions and open `claude/lesson-*` branches found no lesson on either story. College cost and debt stay with DR-0407 (ll339); the grade-lawsuit item names private people and is left out.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| States run direct admission and virtual advising; general chatbots tend to give generic advice and overlook them; one state's project embeds local information in tools students use | REPORTED | the digest's summary of a national business magazine; the article was not read; trust but verify |
| The AI-portfolio course (3 to 5 documented runs, a values statement, a journal; metacognition, ownership, critical literacy) | REPORTED | the digest's summary of one coordinator's plan |
| A general chatbot answers from training text plus what it is handed, and states a guess in the same tone as a fact | ESTABLISHED | stated plainly |
| Our tutor: tutor not ghostwriter, and told to remind students to test and verify any AI, itself included | MEASURED | `app/src/lib/class-tutor.js:92-93` |
| Our tutor is handed the week's lesson each request; offline it shows the authored walkthrough, never a made-up reply | MEASURED | `class-tutor.js:22-26`, `:96-101` |
| Child mode answers only from the lesson; outside it nothing says stay in the lesson or send a student to a near source on a local question; no record of asked-and-checked is kept | MEASURED (gap) | `class-tutor.js:56-58`, `:82`; chats live only in screen state (`ChurchLearn.jsx:1301`, `kids/KidsAdventure.jsx:91`); `re-review: 2027-02-01` |

Bands written by hand. Adult 1,399 prose words; shares child 0.55, youth 0.62, teen 0.60, senior 0.64; grade child 1.1 < youth 3.9 < teen 5.6 < senior 9.9; worst overlap 0.01. 55 quotations, every one filled from app/public/bible/kjv by `fill-verses.mjs`.

## Impact

Word first on Proverbs 14:15 (the simple believe every word), Proverbs 27:10 (a neighbor near over a brother far off) and Proverbs 27:23 (know the state of thy flocks); Proverbs 18:17 and 18:13 weigh the first voice; 1 Thessalonians 5:21 and Acts 17:11 teach proving without cynicism; Proverbs 15:22 the many counselors; James 1:5 and Proverbs 3:5-6 the bright line; Psalms 32:8, John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17 close. Two invented parables (a washed-out bridge; a market agent and the district office). The house's two open edges are named in the lesson and every band, so the app does not teach a discipline it hides its own gap in.

## Decision

1. L369 is placed in **Living Lessons**, not Sovereign A.I.: its reader is a teen and the family who counsels them, and the Sovereign course holds seven reserved weeks ahead (sov104 to sov110) under a contiguity gate.
2. The tutor's gaps are recorded, not changed here; widening its prompt is its own change with its own proof.

## Verification

The L369 gate (9 tests) green, with a quotation floor of 55, the measured count; title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage and a-record-that-considered-a-thread green; the shared-verse suites rerun. Not verified: the magazine article, how often chatbots miss state programs, which states run these programs. `re-review: 2027-02-01`.
