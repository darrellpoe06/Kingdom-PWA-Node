# DR-1706: a gate that forbids a true limit is the failure it guards against

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** B — reader-facing lesson copy, and one gate's field list
**Type:** orchestration
**Area:** `app/src/lib/process-language.js`, `app/src/lib/lesson-title-answers/prophetic-voices.json`, the prophetic-voices lessons
**Pairs with:** DR-1689 (the gate), DR-1687 (the title-answers gate), DR-0076 §4 + §8, DR-0239, DR-0621
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

`main` had been red for four days, its tip unmoved since 2026-11-26, so every
branch that merged it inherited the failure. One squashed commit
(`dc75040408b`) introduced BOTH the DR-1689 gate, its debt list at exactly its
own 118 ceiling, AND 18 lessons it refuses: the baseline was snapshotted before
the last lessons landed.

## What was measured

Of the 18, the hits split cleanly: **2 in reader-facing copy**, **16 in
`honestNote` only** — the integrity record, rendered **nowhere** (the single
`honestNote` on a surface, `YahwehByCentury.jsx:337`, belongs to a THREAD in
`yahweh-by-century.js`; the gate's comment called it "reader-facing", falsely).

Every one of those 16 states a TRUE limit. To pass the regex they must claim
more certainty than the record has — the DR-0076 failure the gate prevents.

The title-answers gate caught a real defect and was right: the `pv-price`
entry quoted words in Frederick K.C. Price's mouth the lesson never quotes.

## Decision

1. **The gate stops scanning `honestNote`**, self-policed: a case asserts no
   surface renders one, so the day one does it fails and the field goes back.
2. **Errand sentences are cleaned in lessons born AFTER the integrity baseline;**
   the provenance stays in `honestNote`.
3. **A BASELINED lesson's text is the author's, and carries its hit as debt.**
   `pv-diop` is in `learn-integrity-baseline.json`; I rewrote a sentence of it
   and that gate caught me. Re-measuring is for when the AUTHOR edits, so the
   sentence was restored and the lesson listed — which is what the debt list is
   FOR, and how DR-1689 handled the other 117 instead of rewriting them.
4. **A third party who did not read it is the subject, not our errand:** ll346's
   "Some people did not read the verse" is the lesson, and is exempt.
5. **The `pv-price` entry quotes only what the lesson holds**, citing James 2:9
   as the lesson does, not James 2:1.
6. **The debt list ends where DR-1689 left it, 118/118:** `pv-darby` came off as
   genuinely clean, `pv-diop` went on. The ratchet never grew.

## Verification

- The three gates: **25 cases green**, the derived audit note regenerated to one
  matching line, and the `honestNote` exemption proven to catch BOTH ways: a new
  surface rendering one fails it, and putting the field back fails it.
- **A gate caught ME, and it was right:** `learn-integrity-baseline` refused my
  edit to `pv-diop`. The author's words are not mine to clean up for another
  gate; decision 3 is that correction, not a workaround.
- **Not claimed:** the sourcing behind the 16 notes was not re-verified; the
  point is that those limits stand as written. Whether they should read
  differently is Darrell's call, not a gate's. `re-review: 2026-12-07`.
