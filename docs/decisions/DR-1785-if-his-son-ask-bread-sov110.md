# DR-1785 — If his son ask bread: sov110 from one word over a newsletter on how a search learns what a shopper means

**Date:** 2026-12-07 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 110; the lesson lane; Learn's own search
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, PERPETUAL-IMPROVEMENT, DECISION-RECORDS
**Thread:** `1a1e53a1dd8a94e0`
**Reserved:** `refs/heads/reserve/sov110` and `refs/heads/reserve/dr-1785` on origin (empty-value leases), before a word was written.

## Context

ByteByteGo, *How Instacart Uses LLMs to Make People Buy More* (dated 2026-11-16), forwarded by Darrell into the lesson lane with **one word** above it: *Lesson*. Gmail thread `1a1e53a1dd8a94e0`. Built 2026-12-07. The sponsor block and links were removed before it reached the lane. One teaching, one lesson (DR-0610): `lesson-already-built.mjs --thread` found nothing, `--subject` matched only the source name, and main plus the open `claude/lesson-*` branches (sov104 to sov108, dev10) name no Instacart, query understanding or teacher/student distillation. Neighbors named in the lesson: sov22 (retrieval chunks), sov53 (caching), sov31 (an agent's errand), sov59 (a seller's clock), sov76 (the small model in hand). A technical forward, so a Sovereign A.I. week, built by `scripts/sov110-fill.mjs`. **The number:** weeks 104 to 108 are open PRs, and a sibling build reserved `reserve/sov109` one minute before this one asked, so this lesson took 110 and the course holds 104 to 109 in flight.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Queries rarely match catalog words; clicks and purchases are noisy labels; distillation trains a student on a teacher's checked outputs; frequent queries can be cached | ESTABLISHED (DR-0100) | stated plainly |
| Rewrite coverage ~50% to >95% at >90% precision; Llama-3 8B student via LoRA; ~700 to ~300 ms; FP8 declined for recall; ~2% live inference; 6% less scroll, 50% fewer tail complaints; tags also feed ads | REPORTED (the company, via the newsletter) | taught as reported; not checked by us |
| The headline's buy-more framing against the reported measures (scroll, complaints) | REPORTED; no conclusion drawn | the lesson names both and draws no conclusion on how shopper and advertiser are weighed |
| Learn search (`learn-discover-search.js`) is pure: imports only its own `learn-*` helpers; no fetch, storage, vendor or click log | MEASURED | import and reach scan in the lesson's test |
| 29 concepts (`CONCEPTS`), 57 hand-read situations (`SITUATIONS`); concept words weighted 0.5 below typed words | MEASURED | module exports; `CONCEPT_WEIGHT` |
| `stresed` is read as `stressed`; `zzqx` returns zero results | MEASURED | `correctQuery`, `discoverSearch` on the derived index (1,075 lessons) |
| Whether rare everyday questions reach the best lesson (e.g. a teenager who will not talk leads with related-word matches only) | STILL OPEN | no graded query set exists |

Ladder: the first dry run left child 0.48, youth 0.53, teen 0.54; each gained one hand-written section (a guessing game; a friend who listens and learning from someone better; why the split worked and the cost math) (DR-1306). Landed: adult 2,385 prose words; shares 0.518 / 0.626 / 0.620 / 0.794; FK 1.34 < 3.95 < 5.12 < 8.76; worst overlap 0.108. 20 anchor references.

## Impact

Word first on Matthew 7:9 (bread asked, no stone given) and Isaiah 55:2 (money spent for that which is not bread), quoted before any word about software in every teaching place. Matthew 7:10 is the substitute that must be named; Nehemiah 8:8 and Mark 10:51 are understanding the ask; Acts 17:11 the guardrail; Proverbs 6:8 the cache; 2 Timothy 2:2 and Luke 6:40 the teacher and the student; Proverbs 19:2 quality over speed; 2 Peter 2:3 against Philippians 2:4 is whose errand a ranking runs; John 6:35 is the bright line. Jesus is confessed as the Lamb of Yahweh and the Eternal Son. Learn's search is taught plainly as running the reader's errand by written decisions, with its open edge named.

## Decision

1. The lesson lands as week 110. `HELD_IN_FLIGHT` in `sovereign-ai-class.test.js` becomes `[104..109]`; delete each in the merge that brings its week. Until 104 to 109 land, the ten strict-contiguity gates DR-1376 counted (sov52-54, sov57-63) are red on this branch by design, which keeps it from merging ahead of them.
2. Course-band baseline allFour 393 to 394 (total 559, adultOnly 0), measured by `course-band-baseline-write.mjs`. `sovereign-ai-class.js` ceiling 17045 to 17229 (`wc -l`). The discover index re-derived (1,075 lessons).
3. FOUND, NOT CHANGED. Learn search has no graded set of everyday questions with their right lessons, so a ranking change cannot be shown to help or harm the tail. Building that set is a stewards' reading job, not a lesson's. `re-review: 2027-01-18`.

## Verification

`app/src/__tests__/sovereign-ai-sov110-verses.test.js`, 20 cases: the shared Living Lesson gate all empty; the anchor exact both ways, neither spine verse an earlier anchor; Matthew 7:9 and Isaiah 55:2 before software in every teaching place; understanding, checking, the named substitute, teacher and student, and whose errand in every place; the sixteen verses in every place; no accusation of the company; reported figures always beside the word reported; the re-review in every reader place; and the house re-read from `learn-discover-search.js`, `CONCEPTS`, `SITUATIONS` and the derived index. PROVEN-TO-CATCH: a planted `fetch(` and a planted `./analytics.js` import each turn the reach scan red; an altered verse word, a bare-quoted newsletter line, the generic name in our voice and a capitalized adversary are each caught. Suites in the commit body.
