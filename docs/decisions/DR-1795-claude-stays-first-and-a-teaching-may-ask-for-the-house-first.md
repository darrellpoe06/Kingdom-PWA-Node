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

## When Claude is down (added the same day)

Darrell, 2026-12-07: "Also when claude is down we should still be able to get lessons and claude can fix it when were back up... make sense?"

- Already true (DR-1710): with Claude down, the house model writes, and a draft that passes every gate ships as a lesson.
- The gap, read in `eligibility()`: a house draft the gates refused was counted as a failed lesson. Five of those and the row was left, possibly before Claude returned.
- Now: when a house writer left a lesson draft the gates refused and every other configured writer returned nothing, the failure is classed `transient` ("the house draft waits for a mender"). The row keeps its five attempts and is offered again on the machine's own clock (30 minutes doubling to a day, 13 tries, about a week). The stored draft is what the next build repairs (DR-1696), so when Claude is back it is handed the house draft to mend, not a blank page.
- A draft the gates refuse is still never shown. The gates are what keep a misquoted verse out of a lesson.
- Not built: Claude re-reading a house lesson that already passed and shipped. `build-writer:` on the row names which lessons the house wrote, so they can be found. `re-review: 2026-12-21`, with the trial's receipts.

## The house writer is given room to write (added the same day)

Darrell, 2026-12-07: "What size model do we need to reproduce the lessons at this level?"

- Read in `lesson_writer.py`: the house writer sent Ollama no `options`, so Ollama used its own default context window. The standard alone is 12,321 characters, and the lesson asked for is at least 2,000 words plus four bands of at least 1,000 words each, in JSON. As far as is known (not measured on the NAS), Ollama's default window is a few thousand tokens, too small to hold the prompt and the lesson together, whatever the model's size.
- Now the house writer sends `num_ctx` 32768 and `num_predict` 16384. The NAS may set its own with `LESSON_SOVEREIGN_NUM_CTX` and `LESSON_SOVEREIGN_NUM_PREDICT`.
- Not measured: whether the NAS has the memory and the speed for that window on CPU, and which model size passes the gates. The first house-written build report is the measurement. `re-review: 2026-12-14`.

## What this does and does not save

A house draft that passes costs no Claude tokens. A mend is not cheap: the repair prompt carries the standard and the whole draft, and the reply is the whole lesson, so a mend costs about what a fresh Claude write costs. The saving is the share of house drafts that pass alone, and that share is not known yet.

## DR-0105

DR-0105 (still `proposed`) says the local model is not the theology engine. This record does not overrule it. The house model's draft quotes only what the KJV corpus on disk confirms, and every gate judges it; the mode is opt-in per teaching so the drafts can be read and measured before anything is trusted wider.

## Verification

- `test_lesson_builder`: 190 pass (179 before), 11 new in `HouseFirst`.
- Proven to catch: Claude writes and the house waits when no one asks; a passing house draft ships and Claude receives nothing; a refused house draft reaches Claude as a repair holding the house draft's own words, and one lesson ships; a mend that still fails ships nothing; the house model down falls through to a fresh write; with Claude down a refused house draft is tagged transient and five such waits leave the row eligible; on the next build Claude receives that draft as a repair; with no other writer configured the failure is the teaching's as before.
- `ruff check infra`: 2364, the count before.
- **Not claimed:** no live run. No teaching has been built house-first on the NAS. The first tagged teaching's build report is the proof. `re-review: 2026-12-14`.
