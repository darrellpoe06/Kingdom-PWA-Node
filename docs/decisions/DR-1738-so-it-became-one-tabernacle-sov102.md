# DR-1738 — So it became one tabernacle: sov102 from one word over a system design newsletter

**Date:** 2026-12-01 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 102; the lesson lane; the module boundary gate
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, PERPETUAL-IMPROVEMENT, DECISION-RECORDS
**Considered, not built:** `1a17ed7b8e867d36` and `1a182d6b6a581622` — two sibling forwards from the same newsletter week, each building its own lesson in its own session (a move into management, a failing AI project, legacy integration; a language flaw and disclosure, AI-skill pay, the jobs outlook). Named only to say this lesson teaches none of their angles.
**Reserved:** `refs/heads/reserve/dr-1738` on origin (empty-value lease), before a word was written.

## Context

Level Up Coding, *Monolith vs Microservices vs Modular Monolith* (dated 2026-10-27), forwarded by Darrell into the lesson lane with **one word** above it: *Lessons*. Gmail thread `1a17dbdec3732fb1`. Built 2026-12-01. The sponsor block and the subscribe footer were removed before it reached the lane. `lesson-already-built.mjs --thread` found nothing; `--subject` matched only the source name. One teaching, one lesson (DR-0610): no week teaches whether a boundary in the code must also become a boundary across the network. Neighbors named in the lesson: sov100 (containers), sov83 (all or nothing), sov27 (the joints of a field), sov88 (keeping step), sov70 (each team over against its house). A technical forward, so a Sovereign A.I. week by sov101's route (`scripts/sov102-fill.mjs`). **The number:** `reserve/sov102` was taken 2026-11-24 for `claude/sov102-two-are-better-than-one` with a decision number reserved for it, and a week later that branch, a PR and its record exist nowhere on origin. The course is gated contiguous, so week 103 would sit forever behind an unfilled hold; this build takes 102. If that lesson is ever built, it takes the next free week.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Monolith = one release unit; network calls time out, fail, repeat; one local transaction cannot span databases; sagas compensate | ESTABLISHED (DR-0100) | stated plainly |
| The distributed monolith is the worst outcome; the shapes are not maturity levels; monolith to modular monolith to selective services | REPORTED (the newsletter) | taught as its view, weighed by the Word |
| The app is one build (`vite build`); DR-0078 (2026-06-17) chose hybrid modular, rejecting monolith and pure-siloed | MEASURED | `app/package.json`; DR-0078 `Decision` and `Rejected` lines |
| Boundary gate OK over 1,523 feature files; shell 5,172 lines (9,481 in DR-0078) | MEASURED | `node scripts/module-boundary-guard.mjs`; `wc -l` |
| `components/Practice.jsx` sat in `SHELL_IMPORT_BASELINE` with no shell import (lifted earlier, pinned by `tlc-office-data.test.js`) | MEASURED, FIXED | grep of the three entries; 0 / 1 / 2 imports |
| 23 route files over `makeFunnelProxy`; an unreachable upstream returns a JSON 502; no timeout set in the proxy | MEASURED | `app/functions/**`; `funnel-proxy.js:112-124` |
| Four GPU services (`ollama`, `voice-studio`, `avatar-studio`, `whisper-gpu`) with `driver: nvidia`; 36 `infra/nas-*` folders | MEASURED | `infra/church-gpu-node/docker-compose.yml`; `ls infra` |
| Whether features import one another's internals (DR-0078 point 4); how long the proxy waits on a silent NAS | NOT VERIFIED | the gate does not check the first; the platform limit was not measured |

Ladder: the first dry run left child 0.39, youth 0.45, teen 0.44. The adult was cut by about 450 words and each short band gained taught paragraphs (a church kitchen, the doubled ticket text, the five signs and four questions), by hand (DR-1306). Landed: adult 2,513 prose words; shares 0.520 / 0.607 / 0.602 / 0.739; FK 1.74 < 4.46 < 5.35 < 9.43; worst overlap 0.080. 19 anchor references.

## Impact

Word first on Exodus 36:13 (many curtains, one tabernacle) and Numbers 32:1 (a place for cattle: a need genuinely different), quoted before any word about software in every teaching place. Exodus 26:5 is the small agreed door, Proverbs 22:28 the line that must stay put, Numbers 32:17 the separated part that keeps its word, 2 Samuel 18:29 the timeout, Amos 3:3 the contract, Genesis 43:12 the compensating step, Ecclesiastes 4:6 the distributed monolith, Luke 14:28 the counted cost, Psalms 127:1 the bright line, and Ephesians 4:16 the Body joined to its Head. Jesus is confessed as the Lamb of Yahweh and the Eternal Son. Our house is taught plainly as a modular monolith with an enforced gate. It keeps lines across the network to the home server, and the GPU services stand apart for a real need.

## Decision

1. sov102 lands as week 102. The course-band baseline goes from allFour 374 to 375 (total 540, adultOnly 0). The `sovereign-ai-class.js` ceiling goes from 16677 to 16862, measured with `wc -l` on the spliced file.
2. **FIXED, not only taught.** The stale `components/Practice.jsx` allowance is deleted from `SHELL_IMPORT_BASELINE`, and the gate gains invariant 4: `staleBaselineEntries` fails on any allowance whose file no longer imports the shell (DR-1025's expiring-evidence class). PROVEN-TO-CATCH: re-adding the entry turned `module-boundary-guard` red; reverted. The two real edges get a dated re-review instead of the lapsed 2026-08-01 one. `re-review: 2027-01-15`.
3. FOUND, NOT CHANGED. `funnel-proxy.js` gives the NAS fetch no explicit timeout of its own. Adding one touches every NAS road, including 6 MB media chunks, so it is a transport change, not a lesson's; measure the platform's effective wait from a runner first. `re-review: 2027-01-15`.
4. **FIXED, found by this record's own row.** This row made INDEX 745 rows, and at that size `placementIndex` (`scripts/ai-usage-ledger.mjs`) put 29 of 200 consecutive decision numbers in neighboring slots: the FNV slot's modulus lined up with the hash. `DR-N` ids now place by Fibonacci hashing on N, so N and N+1 never neighbor at any size; ledger ids keep FNV. Gated across every table size to 3,000 rows, and PROVEN-TO-CATCH: the old hash fails that sweep.
5. FOUND, NOT CHANGED. DR-0078's rule that features import no other feature's internals has no gate. `re-review: 2027-01-15`: classify the feature-to-feature imports (shared primitives or reaching), then gate what is reaching.

## Verification

`app/src/__tests__/sovereign-ai-sov102-verses.test.js` has 31 cases. They cover: the shared Living Lesson gate all empty; the anchor exact both ways, with neither spine verse an earlier anchor; Exodus 36:13 before software in every teaching place; all four shapes, the timeout and the compensating step in every place; the rule that folders are not fences; the twelve verses in every place; no maturity ranking; the bright line and the Lamb of Yahweh; no DR, link or sponsor; no sibling angles; the tiers and re-review; and the house re-read from DR-0078, `package.json`, the gate, the shell size, the proxy routes and 502, the GPU compose and `infra/`. PROVEN-TO-CATCH: a planted `AbortSignal.timeout` in `funnel-proxy.js` turned the no-timeout pin red, then reverted; an altered verse word, a bare-quoted newsletter line, the generic name in our voice and a capitalized adversary are each caught. `module-boundary-guard.test.js` 9/9 (two new cases). Suites in the commit body.
