# DR-2190: sov137 — If the Iron Be Blunt: the right tool for the work, a question about Rust measured, and what works kept until the work needs more

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one Sovereign A.I. week in its own file, built by its generator; content only; no code changed)
**Type:** lesson
**Area:** Sovereign A.I. (`app/src/lib/sovereign-ai-lessons/sov137-if-the-iron-be-blunt.js`, its own file per DR-1830; `scripts/sov137-fill.mjs`), `app/src/__tests__/sovereign-ai-sov137-verses.test.js`
**Sent in by:** Darrell, a forwarded technology newsletter of 2026-12-18 under the word Lessons, with his own question at the top; Gmail thread `1a29e3439751a7d7`; the intake session's train 16 (TEACHING 8).
**Reserved:** `refs/heads/reserve/sov137` and `refs/heads/reserve/dr-2190` on origin.
**Pairs with:** sov133 (ask for the old paths), named; DR-0331, DR-0610, DR-0076, DR-0100, DR-1830, DR-1913

## Context

His question, rendered for meaning (DR-0331): do we use Rust, why or why not, and upgrade if needed. The newsletter reports a large software company rewriting some low-level system tools in Rust instead of its own managed language, because kernel drivers need precise memory control, while not rewriting everything. The intake session measured origin/main e8ecbae on 2026-12-22, and this build re-counted the same tree: 0 Rust files (.rs, Cargo.toml) and 0 C, C++ or Go files; 3,295 .js, 1,098 .jsx and 378 .mjs; 203 .py; 514 .sql. The upgrade part is handled by the intake session; no code changes here.

## Decision

1. **The answer, taught plainly in every band**: we do not use Rust; its strength is hand-managed memory, which our JavaScript and Python never do; rewriting working code adds risk for no gain; no upgrade now; Rust is the first tool to weigh if we ever write hardware-level code or a hot path needing speed and memory safety. `re-review: 2027-06-22`.
2. **The Word** (retrieved and taught: Ecclesiastes 10:10, Jeremiah 6:16, Luke 14:28, Luke 5:37, 5:39, Proverbs 1:5, 1 Thessalonians 5:21, 1 Corinthians 14:40): the cost counted (Luke 14:29, 14:30; Proverbs 24:27; 21:5); not change for its own sake (Proverbs 24:21, 24:22; 22:28; Luke 5:38; Ecclesiastes 1:9); know what you keep (Proverbs 27:23, 27:24; 14:15; 14:8); the right tool (Exodus 31:3, 31:5, 31:6; 1 Kings 6:7; 1 Samuel 13:20; 2 Kings 6:5, 6:6; Isaiah 28:24, 28:26); counsel and order (Proverbs 15:22; 20:18; Ecclesiastes 3:1).
3. Every band carries **WHY HE ALLOWS IT** (choosing trains wisdom; the foundation does not change: James 1:5; Proverbs 3:7; 1:7; 4:7; Matthew 7:24, 7:26; 1 Corinthians 3:10; Psalms 127:1; Hebrews 13:8; Romans 12:2) and **WEIGHED BY THE WORD**: the company near in using a tool only where the work needs it; his question near in counting before building; the answer measured (Proverbs 27:23). No contempt.

## What was measured

| what | measured |
| --- | --- |
| the code | 0 Rust, 0 C/C++/Go; 3,295 .js, 1,098 .jsx, 378 .mjs, 203 .py, 514 .sql (e8ecbae) |
| four bands | child 0.57, youth 0.66, teen 0.64, senior 0.67; ladder 2.8 / 4.2 / 4.9 / 5.9 (teen under its 6.0 ceiling); 44 anchor references, at least 100 quotations |

## Impact

His question is answered where he asked it, with a measurement, and the Word teaches every reader to choose tools by the work, count the cost, and sharpen before replacing.

## Verification

`sovereign-ai-sov137-verses.test.js` (14 tests, including the measured answer in every band), and 130 sovereign, repetition, plain-meaning, citation, title, anchor, spelling, course-band, verbatim and learn files (4,020 green).
