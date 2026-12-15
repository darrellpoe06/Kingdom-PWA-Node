# DR-1918 — The honour of kings is to search out a matter: sov127 from a lesson row on a live firewall audit

**Date:** 2026-12-15 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 127; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS
**Reserved:** `refs/heads/reserve/dr-1918` and `refs/heads/reserve/sov127` on origin (empty-value lease). The week was reserved first; the record number was reserved after the generator was drafted and before anything was committed, and it came back as the number already written.
**App row:** `0d659ae2-e1f8-4ca7-992f-1e07839d23ec`

## Context

Darrell sent a lesson row through the Research page door: machine captions of the same PCI DSS coach as week 126 (YouTube `xsHAR3kqKAY`, research item `c708cb9f-ecac-438f-8c41-9bb9633b5b3c`), auditing a network firewall live against the standard. One teaching, one lesson (DR-0610): week 126 (DR-1917) is the career road and the gifts. This week is the work itself: the open book, the setting that looked right and was off, the finding fixed through change control, and the evidence. Each week names the other.

## Decision

1. Week 127, its own file (DR-1830), nothing held. Word first on Proverbs 25:2 and 18:13.
2. An audit as a comparison (1 Thessalonians 5:21); looks right is not is right (Proverbs 18:17; James 2:10); the gates (Nehemiah 7:3; Proverbs 27:12); correction in order (1 Corinthians 14:40; 2 Timothy 4:2); evidence and the watchman (2 Corinthians 13:1; Jeremiah 32:14; Habakkuk 2:2; Ezekiel 33:6); the day of small things (Zechariah 4:10).
3. The paid pitch is stripped and never promoted; requirement numbers are taught only where documented.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| 8.3.4: lock after not more than ten failed attempts, 30 minutes or until identity confirmed; 8.3.6: twelve characters (eight if unsupported), letters and numbers; fifteen idle minutes | DOCUMENTED | search results quoting PCI DSS v4 and the council's FAQ, 2026-12-15 |
| The firewall, its grayed-out lockout, its seven-character minimum; change control under requirement 6 | REPORTED | the coach's own walkthrough; section number not traced by us |
| Every change to the live app goes through a branch, a PR and CI gates | MEASURED | `.github/workflows/ci.yml`, `auto-open-pr.yml`, `auto-merge.yml` |

Ladder: adult 1,076 prose words; shares 0.51 / 0.61 / 0.61 / 0.66; FK 1.9 < 4.2 < 5.0 < 8.7. 22 anchor references. `re-review: 2027-03-15`.

Whole-Word retrieval (DR-1913, landed mid-train, run after the build as a back-check): `verse_retrieval.py` returned 40 candidates; it surfaced Jeremiah 32:14 (the deed kept sealed and open, to continue many days), which was weighed and ADDED to the lesson, teen and senior on evidence. 22 anchor references after.

## Impact

Readers learn to read the standard before judging, to look past what only seems right, to prove every finding, and to correct in order.

## Verification

`app/src/__tests__/sovereign-ai-sov127-verses.test.js`, 13 cases: the shared gate all empty (spine Proverbs 25:2, 18:13, 18:17, Nehemiah 7:3, 1 Corinthians 14:40, 2 Corinthians 13:1); anchor exact both ways; facts and date in every place; the change road read from disk; 8.3.4, 8.3.6 and week 126 named. PROVEN-TO-CATCH: an altered verse word, a bare-quoted coach line, the generic name in our voice and a capitalized adversary. Plus title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage, sovereign-ai-per-file.
