# DR-1768 — Search out a matter: dev9, the hidden couplings no diagram shows, and the review of our own

**Date:** 2026-12-01 · **Status:** accepted · **Tier:** A · **Area:** Development course lesson 9; the lesson lane; a research review of this house
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, FOUR-BANDS, PERPETUAL-IMPROVEMENT, DECISION-RECORDS
**Thread:** `1a1d0a582dd42e83` (ByteByteGo of 2026-11-12, forwarded with a request for lessons and a review: do we do these, or something else, and should we).
**Reserved:** `refs/heads/reserve/dr-1768` on origin before a word was written.

## Context

The forward named six kinds of hidden coupling (temporal, semantic, deployment, shared schemas and libraries, observability, shared incidents). Only the preview arrived; the body is paywalled, so its recommendations are not claimed. Darrell asked two things: a lesson, and a review of this house against the six. `lesson-already-built.mjs --thread` found nothing, and no lesson teaches hidden coupling. Sovereign A.I. week seventy (sov70) teaches coupled teams and is named in the lesson, not re-taught. Placement was decided at intake: **Development**, after dev8, because that course teaches only from this build's own artifacts by path. `scripts/new-lesson.mjs` scaffolds Living Lessons only, so the module is built by `scripts/dev9-fill.mjs` and spliced into `DEVELOPMENT_MODULES` in the sov*-fill pattern.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| The six names; diagrams miss them | REPORTED | the preview only |
| Definitions (runtime/temporal, semantic, lockstep deploy, shared-library, cascading overload, noisy neighbor) | DOCUMENTED | microservices.io, Nygard, InfoQ/INNOQ, Google SRE ch. 22, Microsoft architecture; Newman's wording secondhand, not verified |
| 23 routes from one proxy factory; its upstream fetch has no timeout | MEASURED | `app/functions/_lib/funnel-proxy.js:101`; pinned by the lesson test |
| 3 modules read the `feedback` table; isolation gates guard who, not meaning | MEASURED | `app/src/lib` grep; pinned |
| One deploy lock, never cancelled midway | MEASURED | `deploy-cloudflare-pages.yml:69-71` |
| 63 of 132 first-parent merges (2026-11-24T00:00Z to 2026-12-01T13:00Z) changed INDEX.md; 49 course files import `church-classes.js` | MEASURED | git log; grep; pinned |
| The only outside witness runs on GitHub every 10 minutes | MEASURED | `site-health.yml:63` |
| 36 `infra/nas-*` service directories on one home server | MEASURED | first draft said 53, counting a file and off-server directories (a Cloudflare worker, GPU nodes); corrected and pinned |
| The article's advice; NAS per-service DB load | NOT VERIFIED | `re-review: 2026-12-15` |

Bands by hand (DR-1306). First dry run failed every share floor against a 1,850-word adult lesson (0.32 to 0.44); the adult was tightened to 1,334 words with every measurement kept, and each band gained taught paragraphs. Landed: shares 0.588 / 0.618 / 0.609 / 0.656; grades 1.44 < 4.29 < 4.45 < 9.08. The full suite then found one youth sentence saying we did not read the article (the honesty-gap gate, 34 -> 35); it now says why the body is out of reach (its paywall) and where every meaning comes from, which is what the lesson relies on (DR-1689), so the pin stays at 34. The process-language gate then flagged a secondhand-wording clause in three places; that provenance stays in the note and here, and reader places say plainly how Newman reaches us. 14 anchor references, all generator-filled.

## Impact

Word first on Proverbs 25:2 (the honour of kings is to search out a matter), with Deuteronomy 29:29 and Luke 8:17. Each kind carries a verse: Ecclesiastes 3:1, Amos 3:3, Ephesians 4:16 (a chosen coupling is a joint), Matthew 6:24, Luke 6:39, 1 Corinthians 12:26; Proverbs 27:23 for watching from outside; Colossians 1:17, Hebrews 1:8, John 1:29 and Psalms 127:1 close. Two parables (the two lists called done; the one well). Course count 8 → 9 (`development-course.test.js` now derives it); course-band baseline 389 → 390.

## Decision

1. dev9 is placed in **Development** as lesson 9, taught from measured artifacts by path.
2. The review lives in `docs/99-session-notes/2026-12-01-research-review-hidden-coupling.md`, with its row in `research-to-lesson.json` (state lesson). Verdict: keep the deploy lock and the placed-row ledgers as they are; adopt a proxy time limit, a column-meaning test for multi-reader tables, a shared-fate map surfaced on the OpsBoard, and a second witness off GitHub; measure NAS Postgres load before deciding anything.
3. **No system code changes in this PR.** Each follow-up is its own PR, dated in the note (`re-review: 2026-12-08` for the proxy time limit; 2026-12-15 and 2026-12-22 for the rest).

## Verification

`app/src/__tests__/development-dev9-hidden-coupling.test.js`: the shared Living Lesson gate's checks all empty (spine of five, verbatim, voice, directions, band shares, ladder, ten-question quiz, two parables); the anchor exact both ways; the six kinds, the four moves and the bright line in every teaching place; sov70 named, its chapters left to it; the tiers and the re-review in every place; every named path re-read from disk, the 23 routes, the missing timeout, the 3 readers, the lock, the 49 importers, the cron, the 36 `nas-` directories, and the 63-of-132 window recounted when history reaches it. **Proven to catch:** an altered quoted word, a spine verse dropped from one band, an unreferenced quote, the generic name in our voice and a capitalised adversary. Suites run and results in the commit body.
