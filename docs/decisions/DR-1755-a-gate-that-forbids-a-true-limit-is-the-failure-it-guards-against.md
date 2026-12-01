# DR-1755: a gate that forbids a true limit is the failure it guards against

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** B — reader-facing lesson copy, and one gate's field list
**Type:** orchestration
**Area:** `app/src/lib/process-language.js`, `app/src/lib/lesson-title-answers/prophetic-voices.json`, the prophetic-voices lessons
**Pairs with:** DR-1689 (the gate), DR-1687 (the title-answers gate), DR-0076 §4 + §8, DR-0239, DR-0621
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

`main` had been red four days, tip unmoved, so every branch that merged it
inherited the failure. One squash (`dc75040408b`) shipped BOTH the DR-1689 gate,
debt list at its own 118 ceiling, AND 18 lessons it refuses.

## What was measured

Of the 18: **2 in reader-facing copy**, **16 in `honestNote` only** — the
integrity record, rendered **nowhere** (the one `honestNote` on a surface,
`YahwehByCentury.jsx:337`, is a THREAD's; the gate called it "reader-facing",
falsely). Each of the 16 states a TRUE limit, and could pass the regex only by
claiming more certainty than the record has — the DR-0076 failure it prevents.

The title-answers gate caught a real defect and was right: the `pv-price` entry
quoted words in Frederick K.C. Price's mouth the lesson never quotes.

## Impact

The lane unfreezes: `main` can go green, so branches stop inheriting a failure
that was never theirs. The reader stops being handed our errand while the
record still says what it could not confirm — read as mutually exclusive.

## Decision

1. **The gate stops scanning `honestNote`**, self-policed: a case asserts no
   surface renders one, so the day one does it fails and the field goes back.
2. **Errand sentences are cleaned in lessons born AFTER the integrity baseline;**
   the provenance stays in `honestNote`.
3. **A BASELINED lesson's text is the author's, and carries its hit as debt.**
   `pv-diop` is in `learn-integrity-baseline.json`; I rewrote a sentence and
   that gate caught me. Re-measuring is for when the AUTHOR edits, so the
   sentence was restored and the lesson listed — what the debt list is FOR.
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
  edit to `pv-diop`; the author's words are not mine to clean up for another
  gate. Decision 3 is that correction, not a workaround.
- **Not claimed:** the sourcing behind the 16 notes was not re-verified. They
  stand as written; `re-review: 2026-12-07` is when that is re-read.
