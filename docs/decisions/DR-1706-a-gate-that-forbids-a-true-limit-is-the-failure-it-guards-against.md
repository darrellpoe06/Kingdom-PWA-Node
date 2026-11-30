# DR-1706: a gate that forbids a true limit is the failure it guards against

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** B — reader-facing lesson copy, and one gate's field list
**Type:** orchestration
**Area:** `app/src/lib/process-language.js`, `app/src/lib/lesson-title-answers/prophetic-voices.json`, the prophetic-voices lessons
**Pairs with:** DR-1689 (the gate), DR-1687 (the title-answers gate), DR-0076 §4 + §8, DR-0239, DR-0621
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

`main` had been red for four days — its tip had not moved since 2026-11-26 —
and every branch that merged it inherited the failure, which is why nothing
shipped. One squashed commit (`dc75040408b`) introduced BOTH the DR-1689 gate,
its debt list at exactly its own 118 ceiling, AND 18 lessons the gate refuses:
the baseline was snapshotted before the last lessons landed.

## What was measured

Of the 18, the hits split cleanly, and the split decided the fix: **2 were
defects in reader-facing copy** and were cleaned; **16 were `honestNote` only**
— the lesson's integrity record, which is rendered **nowhere**. The single
`honestNote` on a surface (`YahwehByCentury.jsx:337`) belongs to a THREAD in
`yahweh-by-century.js`. The gate's comment called it "reader-facing"; false.

Every one of those 16 states a TRUE limit: a lending-only book, a date held at
Wikipedia's reliability, a gloss that is the author's and not a lexicon's. To
pass the regex they must claim more certainty than the record has — the DR-0076
failure the gate exists to prevent, caused by the gate.

The title-answers gate caught a real defect: the `pv-price` entry put a
sentence **in quotation marks in Frederick K.C. Price's mouth** that the
sourced lesson never quotes (the lesson carries that charge as its own
paraphrase, and quotes him differently). The gate was right.

## Decision

1. **The gate stops scanning `honestNote`**, and the exemption is
   self-policing: a case asserts that no surface renders a lesson's
   `honestNote`, so the day one does, it fails and the field goes back.
2. **Reader-facing errand sentences are cleaned, not hidden** — the provenance
   stays in `honestNote`, and the reader stops being handed the errand.
3. **A third party who did not read it is the subject, not our errand:** ll346's
   "Some people did not read the verse" is the lesson, and is exempt.
4. **The `pv-price` entry quotes only what the lesson holds**, citing James 2:9
   as the lesson does, not James 2:1.
5. **The debt list follows DOWN:** `pv-darby` came off it, 118 → 117, ceiling
   with it. The ratchet only tightens.

## Verification

- The two gates: **17 cases green**, and the derived audit note regenerated to
  one matching line. The exemption is proven to catch BOTH ways — a new surface
  rendering a lesson's `honestNote` fails it, and putting `honestNote` back in
  the scanned set fails it.
- **Not claimed:** the sourcing behind the 16 notes was not re-verified; the
  point is that those limits stand as written. Whether they should read
  differently is Darrell's call, not a gate's. `re-review: 2026-12-07`.
