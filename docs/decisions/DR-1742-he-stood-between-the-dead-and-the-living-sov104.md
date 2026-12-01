# DR-1742 — He stood between the dead and the living: sov104 from one word over a system design newsletter

**Date:** 2026-12-01 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 104; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, PERPETUAL-IMPROVEMENT, DECISION-RECORDS
**Reserved:** `refs/heads/reserve/dr-1742` and `refs/heads/reserve/sov104` on origin (empty-value leases), before a word was written.

## Context

Level Up Coding, *Circuit Breakers: How to Stop Small Failures from Spreading* (dated 2026-10-29), forwarded by Darrell into the lesson lane with **one word** above it: *Lessons*. Gmail thread `1a187e4e35ab686b`. Built 2026-12-01; sponsor block and subscribe footer removed before it reached the lane. `lesson-already-built.mjs --thread` found nothing; `--subject "circuit breaker"` found only term matches. One teaching, one lesson (DR-0610): no week teaches failure containment. sov103 (DR-1738, #2987) teaches where boundaries are drawn; this week teaches keeping failure from crossing them, and points to it once. SLOs and SLAs are left to their own forward. A technical forward, so a Sovereign A.I. week by sov101's route (`scripts/sov104-fill.mjs`). **The number:** built when main topped at 101 with 102 and 103 in flight, so 104. Week 102 (DR-1739) then landed and the boundaries lesson became 103, so `HELD_IN_FLIGHT = [103]` and the pointer names week one hundred three.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Three breaker states; four trips; Envoy `upstream_cx_overflow`; alert advice | REPORTED (the newsletter) | taught as its view; the counter name not checked against Envoy's docs |
| The post's comparison table | ABSENT | drawn as an image, not in the forward; named as missing, never invented |
| Unbounded calls hold resources; retries add load to a down service; slow calls drain pools | ESTABLISHED (DR-0100) | stated plainly |
| Studio limits 45 s / 6 s when last seen dark | MEASURED | `voice-service.js:119`, `:388`, `:391` |
| Reading voice rests 30 / 45 / 120 s by cause; 0 for a 503 or a refused play; a new key ends it | MEASURED | `voice-service.js:413`, `:423-427`, `:439`, `:444-450` |
| A miss hands the read to the device voice; an outside witness asks `/voice-lite/health` | MEASURED | `use-read-aloud.js:752`, `:1298`; `funnel-health.yml:50` |
| How often the rest happens | NOT VERIFIED | `voice-service.js`, `use-read-aloud.js` and `lesson-audio-voice.js` mark a miss; none counts one |
| The NAS doorway sets no time limit of its own | MEASURED, tracked by DR-1738 | `funnel-proxy.js` has no `AbortSignal.timeout` |

Ladder: the first dry run left child 0.40, teen 0.41, and youth read harder than teen. The adult was cut by about 530 words; youth sentences were split; teen gained two taught paragraphs (a group chat, the thundering herd), by hand (DR-1306). Landed: adult 2,052 prose words; shares 0.515 / 0.624 / 0.604 / 0.792; FK 2.02 < 3.79 < 4.56 < 9.62; worst overlap 0.101. 22 anchor references.

## Impact

Word first on Numbers 16:48 (he stood between the dead and the living; the plague was stayed) and Genesis 8:8 (one dove, to see if the waters were abated), quoted before any word about software in every teaching place. Exodus 18:18 is the overload retries cause, Proverbs 13:12 the case for a quick no, Philippians 4:12 the fallback, Habakkuk 2:1 the watch, Ecclesiastes 3:6 and Proverbs 22:3 timeouts first, Proverbs 25:16 breakers not everywhere, Genesis 18:25 the shared breaker, Psalms 121:4 the bright line, and 1 Timothy 2:5 the One who truly stands between. Jesus is confessed as the Lamb of Yahweh and the Eternal Son. Our reading voice is taught as a breaker under another name, with its gap named.

## Decision

1. sov104 lands as week 104 behind the hold on 103; the strict-contiguity gates are red by design until it lands. Course-band baseline allFour 389 to 390 (total 555), re-measured on main at sov102; whichever of 103 and 104 merges second re-measures the merged tree. `sovereign-ai-class.js` ceiling 16861 to 17046, by `wc -l`.
2. FOUND, NOT CHANGED. Nothing counts how often the reading voice rests, the state-change count the newsletter calls the minimum. Adding it touches the read-aloud path on every device, so it is its own change. `re-review: 2027-01-15`.
3. The NAS doorway's missing timeout stays with DR-1738 item 3; this lesson names it and pins it.

## Verification

`app/src/__tests__/sovereign-ai-sov104-verses.test.js`, 31 cases: the shared gate all empty; anchor exact both ways, neither spine verse an earlier anchor; the Word before software in every place; the three states, the dove, a quick no, a time limit and a fallback everywhere; the four trips and the missing table in the older places; fourteen verses in every place; the bright line and the Lamb of Yahweh; no DR, link, sponsor, SLO or monolith re-teaching; the tiers and re-review; the house re-read from `voice-service.js`, `use-read-aloud.js`, `funnel-health.yml` and `funnel-proxy.js`. PROVEN-TO-CATCH: a planted `AbortSignal.timeout` in the proxy and a removed 503 exemption each turned a house pin red, then reverted; an altered verse word, a bare-quoted newsletter line, the generic name in our voice and a capitalized adversary are each caught. Suites in the commit body.
