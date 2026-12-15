# DR-1911 — A workman that needeth not to be ashamed: sov125 from one word over a college-news digest

**Date:** 2026-12-15 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 125; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS
**Reserved:** `refs/heads/reserve/dr-1911` and `refs/heads/reserve/sov125` on origin (empty-value lease), before a word was written.
**Thread:** `1a27b1da65d946a5`

## Context

Darrell forwarded a college-news digest with one word, Lessons. Its lead story (an A.I. agent that finished an online associate degree for a man who did not study, told to write like a below-average student so it would pass) and its closing essay (a professor on why a person teaching a person still matters) are the teaching; a technical forward, so a Sovereign A.I. week (INTAKE-AND-FIT). The other briefs are context, not taught. One teaching, one lesson (DR-0610): no lesson teaches an agent doing a student's work; week 17 (the just weight) is named in spirit, not re-taught.

## Decision

1. The lesson lands as week 125, its own file (DR-1830), nothing held: Word first on 2 Timothy 2:15 and Proverbs 23:23.
2. A diploma is a witness (Proverbs 12:22; 20:17); the prompt to sound mediocre is a disguise (Proverbs 26:24; Acts 5:4); use is the teacher (Hebrews 5:14; Proverbs 13:11; James 1:22); a person teaches a person (1 John 1:1; Romans 10:14; 2 Timothy 2:2; Proverbs 27:17); our house is open about agents (2 Corinthians 8:21).
3. The engineer and school are not named; the prompt and essay are rendered for meaning, never quoted.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Agent finished 22 courses, wrote papers, fed video-call answers, diploma in September; mediocre-writing prompt; president's review | REPORTED | the digest's account of a newspaper essay; two web searches 2026-12-15 found no second source |
| A good lecture testifies; a chatbot has no beliefs to show | HER VIEW | the digest's guest essay |
| Each agent-built lesson has a ledger line; verses filled from disk | MEASURED | `app/src/lib/ai-usage-ledger.json`, `scripts/lib/kjv.mjs` |

Ladder: adult 1,038 prose words; shares 0.54 / 0.62 / 0.64 / 0.77; FK 2.4 < 4.0 < 4.3 < 8.6. 29 anchor references. `re-review: 2027-03-15`, for a second source on the degree and the review's outcome.

Whole-Word retrieval (DR-1913, landed mid-train, run after the build as a back-check): `verse_retrieval.py` on the material returned 40 candidates; the lesson teaches 2 Timothy 2:15 of them. The rest were keyword noise (degree, course, prompt); none displaced a chosen verse.

## Impact

Readers learn to use a tool to learn, never to stand in for the learning or pass as themselves, and to say plainly where they had help.

## Verification

`app/src/__tests__/sovereign-ai-sov125-verses.test.js`, 13 cases: the shared Living Lesson gate all empty (spine 2 Timothy 2:15, Proverbs 23:23, 26:24, Hebrews 5:14, 2 Timothy 2:2, John 14:6); anchor exact both ways; facts paragraph and date in every place; the engineer unnamed, the prompt unquoted. PROVEN-TO-CATCH: an altered verse word, a bare-quoted prompt, the generic name in our voice and a capitalized adversary. Plus title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage, sovereign-ai-per-file.
