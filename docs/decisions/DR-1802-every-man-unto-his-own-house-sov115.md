# DR-1802 — Every man unto his own house: sov115 from one word over a Git branching newsletter

**Date:** 2026-12-08 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 115; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, ONE-TEACHING-ONE-LESSON, DECISION-RECORDS
**Reserved:** `refs/heads/reserve/dr-1802` and `refs/heads/reserve/sov115` on origin, before a word was written.

## Context

A system design newsletter post, *Git Branching Strategies Clearly Explained* (dated 2026-12-07), forwarded by Darrell into the lesson lane with **one word** above it: *Lesson*. Gmail thread `1a250720e00b0154`. Built 2026-12-08. Links, images, the byline, the sponsor block and the publisher's address were removed before it reached the lane. A technical forward, so a Sovereign A.I. week by sov101's route (`scripts/sov115-fill.mjs`). **One teaching** (DR-0610): the cost of a branch kept apart too long, the semantic conflict that merges cleanly and still breaks, integrating small and often, the shared line kept fit to ship, and fixing upstream first. `lesson-already-built.mjs --thread` found nothing; `--subject` matched only common terms; no lesson in `app/src/lib` teaches merge conflicts or drift. Neighbors named in the lesson, not re-taught: sov25 (DR-0619; deploying is not releasing, feature flags), sov103 (DR-1738; a system's boundaries), sov24 (changing a running system). **The number:** weeks 104 to 114 are each held on origin (`reserve/sov104`..`sov114`), so this is 115; its file's `HELD` records the weeks still open below it (112..114 once 111 landed).

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Git stops on edits to the same lines; a semantic conflict merges with no textual conflict and still breaks; drift grows with time apart | ESTABLISHED (DR-0100) | stated plainly |
| The five decisions; feature branching, GitFlow, GitHub Flow, trunk-based (at least daily), GitLab Flow (upstream first, cherry-pick), release and environment branches; choose the simplest | REPORTED (the newsletter; a forwarded source, trust but verify) | taught as its report and counsel |
| A trial merge of `claude/lesson-1a1b1676a5e5c147` (week 105) with `origin/main` `c2fc58a` conflicts in six shared files (`course-band-coverage.test.js`, `course-band-coverage-baseline.json`, `learn-discover-index.json`, `lesson-dates.json`, `INDEX.md`, `file-budgets.json`); `sovereign-ai-class.js` auto-merges | MEASURED 2026-12-08 | `git merge-tree --write-tree --name-only` |
| `learn-discover-index.json` is 1 line, 2,749,263 bytes, regenerated from every lesson | MEASURED | `wc -lc` |
| The resolver settles three of the six (`RESOLVED_FILES`: INDEX.md, file-budgets, the discovery index, regenerated, never merged as text); DR-1770 measured two green lesson PRs losing several ~2-hour CI rounds to the index | DOCUMENTED | `scripts/resolve-ledger-conflicts.mjs`; DR-1770 |
| Of nine open Sovereign A.I. PRs (weeks 104 to 112), five read `dirty` against main; four of them opened 2026-12-01 | MEASURED 2026-12-08 | `gh api .../pulls/{n}` `mergeable_state` |
| The strict-contiguity gates go red on a later week that merges cleanly | MEASURED on this branch | `sovereign-ai-sov52-verses` and `sov60-verses` red until 104..114 land (DR-1376's ten) |
| Whether `lesson-dates.json`, the course-band baseline and its allFour pin can be settled without a hand | DISCHARGED 2026-12-09 for new weeks | DR-1830 made a new week its own file that edits none of them; this week was moved there and regenerating each matched main byte for byte |
| Whether every course's new lessons stay clear of the shared files the same way | STILL OPEN | `re-review: 2027-01-15` |

Ladder (hand-written, DR-1306): adult 2,060 prose words; shares 0.521 / 0.623 / 0.613 / 0.759; FK 1.65 < 3.60 < 3.84 < 7.96; worst overlap 0.111. 14 anchor references.

## Impact

Word first on Haggai 1:4 and Haggai 1:9 (the shared house lay waste while every man ran to his own; what they brought home came to little), quoted before any word about code in every teaching place; neither verse is quoted by any earlier week. Haggai 1:5 and 1:14 the turn and the return to one house; 1 Corinthians 1:10 the same mind, not only the same words (the semantic conflict); Matthew 5:24 settle a breach first, and soon; Haggai 1:8 the shared house first (upstream). Jesus is confessed as the Lamb of Yahweh and the Eternal Son. The bright line: a clean merge proves the words fit; no tool makes people of one mind. The house is taught as it is: its own lesson lane pays this cost, and its contiguity gate catches what a clean merge cannot, including on this lesson's own branch.

## Decision

1. The lesson lands as week 115. Written as its own file, `app/src/lib/sovereign-ai-lessons/sov115-every-man-unto-his-own-house.js` (DR-1830, 2026-12-09), with `HELD = [112, 113, 114]`; the class file, its budget, the lesson dates and the band pin are untouched. (It was spliced into the class file until DR-1830 landed.)
2. **Named, not re-taught.** Feature flags and the deploy/release split stay with sov25; every teaching place names week twenty-five and none explains flags (pinned).
3. STILL OPEN, dated: whether every course's new lessons stay clear of the shared files as this week now does. `re-review: 2027-01-15`; on that date, trial-merge two waiting lesson branches of other courses; if they meet in a shared file, say so in the lesson with `sov115-fill.mjs --rebuild` (the house test fails first, by design). The index is one lesson per line since DR-1825, and the lesson says so.

## Verification

`app/src/__tests__/sovereign-ai-sov115-verses.test.js` has 25 cases: the shared Living Lesson gate all empty; the anchor exact both ways, and neither spine verse quoted by an earlier week; Haggai 1:4 and 1:9 before the code in every teaching place; the semantic conflict taught whole (rename, old name, clean merge, break) and the five habits in every place; the seven framing verses in every place; week 25 named, flags not taught; the bright line; the Lamb of Yahweh; no DR, link, sponsor or byline; the tiers and re-review; and the house re-read (the index once one line and now one lesson per line, the resolver's file list, this week as its own file and absent from the class file, keep-prs-current, DR-1770). PROVEN-TO-CATCH: an altered verse word, a bare-quoted newsletter line, the generic name in our voice, a capitalized adversary, and a band that names conflicts without teaching the semantic one. Suites in the commit body.
