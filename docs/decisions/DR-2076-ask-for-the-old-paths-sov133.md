# DR-2076: sov133 — Ask for the Old Paths: a few files and folders instead of a thousand agents, and the map a human can read

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (one Sovereign A.I. week in its own file, built by its generator; content only)
**Type:** lesson
**Area:** Sovereign A.I. (`app/src/lib/sovereign-ai-lessons/sov133-ask-for-the-old-paths.js`, its own file per DR-1830; `scripts/sov133-fill.mjs`), its verse test
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `87d303ea-6b84-413e-b3be-d8be8b9d87bc`.
**Reserved:** `refs/heads/reserve/sov133` and `refs/heads/reserve/dr-2076` on origin.
**Pairs with:** DR-0245, DR-0610, DR-0076, DR-0098, DR-0100, DR-0210, DR-1830, DR-1913, DR-2010

## Context

The row held machine captions of a screen-share talk by an A.I.-tools creator who goes by Jake: well-ordered files and folders with a short map file at the top serve better than agent swarms; any model pointed at the folder can help; the model should navigate the instructions; swap models, not structures; the human stays in charge. The intake asked whether his "ICM architect" repository is the methodology CLAUDE.md names as Layer 0. Searched 2026-12-19: arXiv:2603.16021 is by Jake Van Clief and David McDermott; the speaker is very likely Van Clief, but the video does not say so in full, so the lesson names it as likely. Weeks 129 and 130 are named, not re-taught.

## Decision

Week 133, ORDER 133, ADDED 2026-12-19, built by `scripts/sov133-fill.mjs`, Word first:

1. **The old paths and order** (Jeremiah 6:16; 1 Corinthians 14:40; Ecclesiastes 1:9-10).
2. **Chambers and the record found** (Ezekiel 42:13; Proverbs 24:3-4; Ezra 5:17, 6:1-2; Jeremiah 36:32).
3. **The pattern before the work; fewer hands** (Exodus 25:9, 25:40; 1 Chronicles 28:19; Exodus 39:43; Judges 7:2; Ecclesiastes 4:6).
4. **The steward who knows his work; things new and old** (Proverbs 27:23, 14:15, 16:9; Matthew 13:52; Exodus 31:3; Proverbs 2:6), closing on the Lamb (John 1:29; 3:16; Hebrews 1:8; Colossians 1:17).

## What was measured

| what | measured |
| --- | --- |
| verses | every quotation filled from the KJV on disk; anchor derived, 29 references; the test sweeps at least 100 referenced quotations |
| whole-Word retrieval (DR-1913), run before verses were chosen | 24 candidates; taught Ecclesiastes 1:9, Ezra 5:17, Ezekiel 42:13; 1 Kings 6:7 weighed and not used (week 131 teaches it) |
| four-band ladder | child 0.54 / fk 2.6, youth 0.61 / 3.4, teen 0.60 / 5.7, senior 0.65 / 7.5; adult 895 prose words, fk 7.4 (first draft youth and teen 0.58) |
| MEASURED in the house | CLAUDE.md names ICM (arXiv:2603.16021) as Layer 0, routes to `docs/CONTEXT.md`, and records the DR-0245 fold; it is about 460 lines, longer than the speaker advises, and the test holds that figure to the real file |
| REPORTED / LIKELY | the cohort revenue, context-layer prices, the platform claim, the star count; the speaker's identity as Van Clief is likely, not certain. `re-review: 2027-03-19` |

## Impact

Readers order their work before they automate it, keep records where they can be found and in more than one place, prefer one good helper to a crowd, and stay able to judge their own work.

## Verification

`sovereign-ai-sov133-verses.test.js` (spine of five, proven-to-catch checks, anchor both ways, house claim traced to CLAUDE.md with its line count held to the file), plus 18 targeted gate files (490 tests green) and 99 pin and course files (3,777 tests green).
