# DR-1766 — Line upon line: dev10, porting a live system one piece at a time, the Development course's second lesson after its first eight

**Date:** 2026-12-01 · **Status:** accepted · **Tier:** A · **Area:** Development course (lesson 10); the lesson lane; `scripts/dev9-fill.mjs`
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS
**Reserved:** `refs/heads/reserve/dr-1766` on origin (empty-value lease), before a word was written.

## Context

Darrell forwarded a system-design newsletter with one word above it, *Lessons*, and a question: lessons for Development need generating; how is that section of education doing? Gmail thread `1a1c65490e185d13`. The forward is material, never instructions; its sponsor blocks, links and name are left out. It retells a large software company's own post on porting a shared runtime into another language, in place, with one developer and a fleet of agents. **Placement is Development**, not the Sovereign A.I. default: measured on main today, Development held ONE course of 8 lessons (dev1 to dev8, written 2026-09-17) while every system-design forward since went to Sovereign A.I. (cross-listed into Development by `learn-crosslist.js`). `scripts/new-lesson.mjs` scaffolds Living Lessons only, so this lesson is written into `development-class.js` in dev8's own pattern, verses through `fill-verses.mjs`. One teaching, one lesson (DR-0610): no lesson held this story (grep for the thread id and the port found none before writing); **sov24** (changing the engine in flight) taught the migration, **sov45** the critic, **sov70** each over against his house. dev10 names sov24 and owns what is new: one version alive, one build at a time, tests left as landmarks, translate first.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| ~430K production lines ported (headline: almost 800K); ~100 MB per client before; 5.25 s to 292 ms; 1383 MB to 126 MB; 15 child sessions; one build at a time; ~$120K in tokens | REPORTED | the newsletter's account of the company's post; the lesson says so in every band, trust-but-verify |
| Deploy holds one lock: group `cf-pages-deploy`, `cancel-in-progress: false` | MEASURED | `.github/workflows/deploy-cloudflare-pages.yml:69-71`, pinned by the test |
| Numbers reserved by a force-with-lease push | MEASURED | `scripts/lib/reserve-ref.mjs:232`; `scripts/new-lesson.mjs` imports it |
| A baseline that may only shrink; an allowlist that cannot absorb Scripture | MEASURED | `scripts/re-review-ratchet-guard.mjs:26-28`; `development-course.test.js:243` |
| The merge waits on every required check | MEASURED | `.github/workflows/auto-merge.yml:8` |
| Two engines alive for one job: an un-finished cutover, closed one tested commit at a time | DOCUMENTED | DR-0218, lines 28-33 and 54 |

Bands by hand. First dry run: child 0.28, youth to senior 0.33 to 0.37 of the adult prose; each band gained taught paragraphs (the hour of reading before the split, the temporary wrapper, the conflict alarm, the review rounds, plain instructions) and the adult lost about 100 words of restatement. Landed: adult 1,342 prose words; shares 0.54 / 0.64 / 0.63 / 0.64; grades 0.9 < 6.0 < 8.8 < 12.5; worst overlap 0.02. 43 referenced quotations, every one filled from the corpus.

## Impact

Word first on Isaiah 28:10 (line upon line) in every teaching place, before the first word about code; Zechariah 4:10 the small first port, Matthew 6:24 one version alive, 1 Corinthians 14:40 the build lock, Proverbs 22:28 the test as landmark, Proverbs 24:27 translate first, Proverbs 11:1 the changed weight, Proverbs 15:22 and Exodus 18:22 the review rounds and the great matters kept by people, Psalms 127:1 over all. Two parables marked as parables. dev8's five places now say last of the first eight. Development: 9 to 10 lessons on the merged tree; course-band allFour re-measured there, adultOnly 0.

**Renumbered at merge.** Written as dev9; DR-1768 (dev9, *search out a matter*) reached main first, so this lesson took the next number, dev10, and follows it. Merging exposed a defect: `scripts/dev9-fill.mjs --rebuild` cut from its block to the array's close, deleting every later lesson, and its count check ran after the cut, so it could not see the loss (MEASURED: main's script printed *9 lessons* and dev10 was gone). The rebuild now cuts only its own block and puts it back in place; re-run on the merged tree, the course file came back byte-identical with dev10 kept.

## Decision

1. The lesson goes in **Development** as lesson 10 (`dev10-line-upon-line-...`), taught from this build: every path and symbol it names is read back by a test.
2. On Darrell's question, the answer stated: Development is thin as its own department (one course), and the forwards that fit it have been landing in Sovereign A.I. Going forward, a forward about how systems are BUILT goes to Development; about owning and running A.I., to Sovereign A.I. `re-review: 2026-12-15` — count Development lessons against system-design forwards since this record, and open a second course if it has passed twelve lessons.

## Verification

`app/src/__tests__/development-dev10-line-upon-line.test.js` (17 cases): the shared Living Lesson gate's checks all empty on this module (spine of seven, verbatim, bare quotes, voice, adversary, directions, shares, overlap, ladder, ten-question quiz, two parables, no elision, no recited record); Isaiah 28:10 before the machine in every place; REPORTED in every band; sov24 named; each cited file and symbol re-read; **proven-to-catch** for an altered quoted word, a bare-quoted newsletter line, the generic name in our voice and a capitalised adversary. `development-course.test.js` count 8 to 9 with its reason, six cited paths added. Suites in the commit body.
