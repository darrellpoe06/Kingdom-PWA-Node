# DR-1795: Claude stays the first writer, and a teaching may ask for the house first

**Date:** 2026-12-07
**Status:** Accepted
**Tier:** A (the NAS lesson builder's own code; the default order, the standard, the gates and the brakes are unchanged; nothing runs house-first unless a teaching or the NAS config asks)
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`Build.run`, `_gate_drafts`, `_mend_house_drafts`), `infra/nas-lesson-builder/lesson_writer.py` (`HOUSE_FIRST`, `mode_for_row`), `infra/nas-lesson-builder/test_lesson_builder.py` (`HouseFirst`)
**Sent in by:** Darrell, 2026-12-07: "Make the house model the first writer on the NAS", then: "Actually keep claude as the first... or let's see what it is like without and then maybe have claude fix them afterwards... make sense?"
**Pairs with:** DR-1710 (the house model as the fallback writer), DR-1696 (a retry repairs the draft), DR-0105 (the local model is measured before it is trusted), DR-0076

## Context

Darrell asked how lessons keep being built when Claude is out of tokens. He first asked for the house model to write first, then corrected it: keep Claude first, or see what the house model writes alone and let Claude fix it afterwards.

## What was measured

- The default order is already Claude first: `DEFAULT_WRITERS = "cli-local,cli-ssh,api"`, and the house's own Ollama is appended as a fallback that writes only when no other writer returned a draft (DR-1710, `lesson_builder.py`, the writing round).
- A repair prompt already exists (DR-1696): the faults the gates named, then the draft, then "keep every other word unchanged".
- Not measured: how often the house model's draft passes the gates. No pass rate can be read from this sandbox, and the hosted mirror holds 0 rows of `lesson_versions`. That number is what the trial is for.

## Decision

1. **Claude stays the first writer.** The default order and the default mode are unchanged, and a test pins both.
2. **A teaching may ask for the house first.** The tag `writer-mode:house-first` on a lesson row (or `"mode": "house-first"` in the NAS's `lesson-writers.json`, or `LESSON_WRITER_MODE`) runs that build this way:
   - The house's own writers (the Ollama, OpenClaw and OpenAI-compatible families) write. No other writer is called.
   - A house draft that passes every gate ships. Claude is not called.
   - When no house draft passes, the closest one (fewest named faults) is handed to the first of the other writers as a repair. The mended lesson meets every gate like any other and ships as one lesson; it is not parked as two versions to review.
   - When the house model returns nothing at all, the other writer writes the lesson fresh, so the teaching does not stall.
   - When house-first is asked and no house writer is configured, the build runs the default and says so in its report.
3. **It is not an app setting yet.** `house-first` is kept out of `MODES`, which is what the 0243 CHECK lets the settings row hold. Widening that CHECK is a schema change with no screen that reads it today. `re-review: 2026-12-21`, when the trial's receipts say whether the mode is worth a switch in the app.
4. **The build report carries the receipt:** `house_first` names who wrote, who passed, which draft was mended, how many faults it had, who mended it and whether the mend passed.

## What this does and does not save

A house draft that passes costs no Claude tokens. A mend is not cheap: the repair prompt carries the standard and the whole draft, and the reply is the whole lesson, so a mend costs about what a fresh Claude write costs. The saving is the share of house drafts that pass alone, and that share is not known yet.

## DR-0105

DR-0105 (still `proposed`) says the local model is not the theology engine. This record does not overrule it. The house model's draft quotes only what the KJV corpus on disk confirms, and every gate judges it; the mode is opt-in per teaching so the drafts can be read and measured before anything is trusted wider.

## Verification

- `test_lesson_builder`: 186 pass (179 before), 7 new in `HouseFirst`.
- Proven to catch: Claude writes and the house waits when no one asks; a passing house draft ships and Claude receives nothing; a refused house draft reaches Claude as a repair holding the house draft's own words, and one lesson ships; a mend that still fails ships nothing; the house model down falls through to a fresh write.
- `ruff check infra`: 2364, the count before.
- **Not claimed:** no live run. No teaching has been built house-first on the NAS. The first tagged teaching's build report is the proof. `re-review: 2026-12-14`.
