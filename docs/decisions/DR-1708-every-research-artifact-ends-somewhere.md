# DR-1708: Every research artifact ends somewhere — the research-to-lesson ledger

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (a ledger file, a pure rule, a guard and its test; no schema, no surface, no road changed)
**Type:** gate
**Area:**
- `docs/99-session-notes/research-to-lesson.json`: the ledger, one row per research artifact
- `app/src/lib/research-to-lesson.js`: the rule (pure)
- `scripts/research-to-lesson-guard.mjs`: the guard, run with vite-node in CI's guards job and in `verify:gates`
- `app/src/__tests__/research-to-lesson-guard.test.js`: proven to catch
- `.github/workflows/ci.yml`, `app/package.json`: the wiring

**Declared by:** Darrell, 2026-11-30: *"Our research lanes should always produce a lesson if and when checked... do we?!!!!!!"*
**Grounds:** DR-1202 and DR-1635 (research is always done, and a link is all it takes), DR-0168 (the harvest-to-lesson Way), DR-0076 (measure, and a gate is proven to catch), DR-0075 (a non-improvement carries a why and a re-review date), DR-0236 (build what can be built now), DR-0219 (SHOULD, ARE, GAPS, CLOSE)
**Pairs with:** DR-1707 (L351, the lesson this ledger's first gap became)

## SHOULD → ARE → GAPS → CLOSE (DR-0219)

**SHOULD.** DR-1202 and DR-1635: research is always done, and teachable research becomes a Word-first lesson. DR-0168 names the road from harvest to lesson.

**ARE, measured on main at dc75040, 2026-11-30.**
- **The headline: the research lane's own lessons are 0 built.** DR-1635 measured 8 research-filed lessons on 2026-11-24, all stalled at the NAS lesson builder. Re-measured today from the NAS's own rows (census `inbox-lessons-waiting.yml` run 46527083561, 22:26 UTC): 40 lesson rows wait, every one build-failed; 15 came by the research road, the original 8 among them, and **0 of the 15 became a lesson** (gates 24, transient 7, crashed 5, rate-limited 3, other 1 across all 40). The builder is the bottleneck, not the research.
- 49 tracked notes in `docs/99-session-notes/` whose name says research, lead or inventory (the brief counted 48; the same pattern finds 49 on this tree), and 4 directories under `sources/`.
- 45 of the 49 notes are cited by nothing in `app/src`. Most are infrastructure, vendor and network research that correctly has no lesson, and nothing told the two kinds apart.
- No gate read research against lessons.

**GAPS found by classifying all 53.** 42 are not lesson-bound (infrastructure 13, vendor 9, product 7, business 6, network 4, process 3; each with its one-line why). 11 are lesson-bound:

| artifact | state |
| --- | --- |
| Lee Jenkins, God's wealth plan (2026-06-02) | **no lesson → closed: L351** (DR-1707) |
| Priestley growth (2026-07-10) | lesson: `econ8-test-build-multiply` |
| legacy provisions law and history (2026-09-03) | lesson: `legacy1` to `legacy8` |
| Prophetic Voices research leads (2026-11-26) | lesson: `pv-price`, `pv-darby`, `pv-diop`, `pv-obenga`, `pv-williams` |
| `sources/denis-noble-misled-about-biology` | lesson: `wi-biology-walked-back-and-the-word-on-the-worlds` |
| `sources/darby-sermons` | **hold**: PR #2958, Darrell's two answers; `re-review: 2026-12-07` |
| leaders' lessons inventory (2026-11-26) | **hold**: 81 of 92 ABOUT-only or PARTIAL, queued; work in progress #2938; `re-review: 2026-12-07` |
| Jamie Winship, part C of the 2026-06-03 review | **hold**: teachable, no lesson yet; one lesson per PR (DR-1468), next in the queue; `re-review: 2026-12-07` |
| the Freedom Yeshua recording (2026-10-07) | not-a-lesson: another speaker's claims, by its own review |
| `sources/tvtyme-options-aqgxzvsjwwg` | not-a-lesson: a self-hosting vendor pitch (DR-1172) |
| `sources/build-your-real-estate-development-team-6gvmsb3plmy` | not-a-lesson: it became the Team card surface (DR-1175, DR-1204) |

## Decision

**The ledger.** Every directory under `sources/` (always lesson-bound: a transcript is kept to be taught from) and every research / leads / inventory note has one row. A row that is not lesson-bound names its kind and a one-line why. A lesson-bound row ends in exactly one state: `lesson` (ids that resolve in the live Learn catalog), `hold` (a reason and a re-review date), or `not-a-lesson` (the reason).

**The guard** fails the build on a research artifact with no row, a `lesson` row whose id does not resolve in `buildCatalogCourseDescriptors()` (877 lessons on 2026-11-30), a hold past its re-review date or missing its reason or date, a `sources/` directory marked not lesson-bound, and a stale or doubled row. A new research note or transcript therefore cannot land without someone saying where it ends.

## The open item: the NAS builder does not finish researched lessons

Those 15 rows are in the ledger's `builderQueue`, each a `hold` with `re-review: 2026-12-03`: *the builder is being fixed in its own session* (session_01Y64aULmJmBU7zAH7Q5uQSJ). This session does not touch the builder. As each lands, its row flips to `lesson` with an id the guard resolves in the catalog; a hold left past its date fails the build.

**How the builder's state is read.** From the database, never over a tailnet: the NAS initiates every road and writes its own witness and its own failures into `agent_inbox` (DR-1360), and the census reads those rows over the public road (SELECT only). No key, no tunnel and no hand is needed to see it. (A first draft of this record named a fresh Tailscale key as the step; that was wrong, corrected the same day, and DR-1360 is why.)

## Verification

- `research-to-lesson-guard.test.js`, 13 cases: the real ledger against the real listings and the live catalog; the measured counts; the Lee Jenkins, Darby, inventory and Freedom Yeshua rows; and each planted defect named (missing row, unresolved id, past hold, hold with no reason or date, no state, not-a-lesson with no reason, `sources/` not lesson-bound, no why, stale row, doubled row), and the builder queue (the 2026-11-24 eight are in it; a past hold, an unresolved built id and a doubled row are each named).
- The real guard on the real tree, proven to catch: with the tvtyme row removed, the Lee Jenkins id changed to `ll999-not-built` and the Darby hold back-dated to 2026-11-01, it exited 1 naming all three; restored, it exited 0: *53 artifacts (4 sources/, 49 notes); 11 lesson-bound: 5 lesson, 3 hold, 3 not-a-lesson; 42 not lesson-bound; builder queue 0 of 15 built; checked against 877 catalog lessons.*
- `verify-covers-ci-guards.test.js` passes: the guard is in CI and in `verify:gates`, both directions.

`re-review: 2026-12-07`
