# DR-1794 — Bring them down unto the water: sov112 from one word over an A.I. newsletter

**Date:** 2026-12-07 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 112; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, ONE-TEACHING-ONE-LESSON, DECISION-RECORDS
**Reserved:** `refs/heads/reserve/dr-1794` and `refs/heads/reserve/sov112` on origin, before a word was written.

## Context

A daily A.I. newsletter (issue dated 2026-12-02), forwarded by Darrell into the lesson lane with **one word** above it: *Lesson*. Gmail thread `1a236dd234c4583b`. Built 2026-12-07. Links, sponsor blocks, polls and contact details were removed before it reached the lane. The issue carried many stories; this week takes **one teaching** (DR-0610) that two of them share: how you know a helper is good before you trust it. Test it on hard cases, write the expectation first, score it against the lazy guess, judge it from outside, and keep the same cases for every change. The newsletter's skill of the day (three hard meeting transcripts, graded by hand, kept for the next prompt change) and the open cell-response model (scored against a no-change baseline; proof so far in dishes) are both used, as one lesson, so neither is built again as its own week. `lesson-already-built.mjs --thread` found nothing; `--subject` matched only common terms. Neighbors named in the lesson: sov77 (prove a claim once), sov45 (the critic), sov36 (proving is the work), sov25 (DR-0619, a careful release). The rest of the issue is not taught: the gadget, the courtroom, the festival, the permits, the testimony, and a company's public filing (already sov86, DR-1502). A technical forward, so a Sovereign A.I. week by sov101's route (`scripts/sov112-fill.mjs`). **The number:** weeks 104 to 111 were each held in flight when this was built, so this is 112. Weeks 104 to 110 landed first; on the merge that brought them in, `HELD_IN_FLIGHT` was recomputed to `[111]`.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| A fair test fixes cases and expectation first; a score counts only beside the baseline; most trial drugs are never approved | ESTABLISHED (DR-0100) | stated plainly |
| The model's release, size, free download, ~20,000 gene words, thyroid cancer cells in dishes, preprint not peer reviewed, one line with limited benefit, ~1 in 10 approval (2023 study), an earlier study where such models did not beat baselines | REPORTED (the newsletter; a forwarded source, trust but verify) | taught as its report, never as the citation |
| Beat its baseline on all 32 evaluations | THE MAKER'S CLAIM | taught as the maker's; no numbers shared, no rivals named |
| An A.I. company's evaluation guidance; the starter prompt | REPORTED | paraphrased, never quoted |
| 2,221 test files under `app/src`; 917 carry a proven-to-catch case (1,110 markers); every push runs the whole suite, sharded | MEASURED 2026-12-07 | `find`; `grep -l`; `.github/workflows/ci.yml` |
| `four-band-ladder.js` read by 96 files; DR-0505 still stands | MEASURED | `grep -l`; the record |
| Outside reproduction of the model; its numbers once shared | STILL OPEN | `re-review: 2027-03-01` |

Ladder (hand-written, DR-1306): adult 2,032 prose words; shares 0.551 / 0.622 / 0.617 / 0.702; FK 1.15 < 3.70 < 4.72 < 8.39; worst overlap 0.102. 17 anchor references.

## Impact

Word first on Judges 7:4 (a count told Gideon nothing; the hard test at the water sorted the army) and Ecclesiastes 11:6 (we sow and do not know which seed will prosper), quoted before any word about machines in every teaching place. Daniel 1:12-15 gives the method (time, measure, comparison, an outside judge), Daniel 1:17 where the gift came from, Habakkuk 2:2 the expectation written first, Lamentations 3:40 the test run again, Psalms 103:3 the bright line that a triage tool heals no one. Jesus is confessed as the Lamb of Yahweh and the Eternal Son. The house is taught plainly: a check that always passes is the lazy baseline of testing, so every check here is first shown failing on a planted fault.

## Decision

1. The lesson lands as week 112, re-spliced by its generator onto main's catalog after weeks 104 to 110 landed. Course-band baseline allFour 402 to 403 (total 568, adultOnly 0). `sovereign-ai-class.js` ceiling 18334 to 18519, measured with `wc -l` on the merged file. Week 111 (#3044) is still held.
2. **Re-anchored, not repeated.** The first build opened on Daniel 1:12; this week's own test found sov25 already opens there (for a careful release). The spine moved to Judges 7:4; Daniel stays as supporting text, and week 25 is named in the lesson.
3. STILL OPEN, dated: whether labs outside the maker reproduce its predictions, and its numbers once shared. `re-review: 2027-03-01`; on that date, re-read the maker's page and any independent result, and edit `sov112-fill.mjs` with `--rebuild` in either direction (DR-0100).

## Verification

`app/src/__tests__/sovereign-ai-sov112-verses.test.js` has 26 cases: the shared Living Lesson gate all empty; the anchor exact both ways, with neither spine verse an earlier anchor; Judges 7:4 before the machines in every teaching place; the five habits and the ten verses in every place; triage never cure; the gift is Yahweh's; the Lamb of Yahweh; no DR, link, sponsor or sibling story; the tiers and re-review; and the house re-read as floors (test count, proven-to-catch count, the CI suite, the ladder's readers, DR-0505). PROVEN-TO-CATCH: an altered verse word, a bare-quoted newsletter line, the generic name in our voice, a capitalized adversary, and the 32 evaluations stated as plain fact are each caught. Suites in the commit body.
