# DR-1759: the writer names the verse, the corpus writes it

**Date:** 2026-12-01
**Status:** Accepted
**Type:** orchestration
**Tier:** A — the builder's own draft pipeline; every gate keeps its teeth and the refusals are unchanged
**Area:** `infra/nas-lesson-builder/lesson_gates.py`, `lesson_builder.py`, `lesson_writer.py`, `test_lesson_builder.py`
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19
**Pairs with:** DR-1468 (the token convention), DR-1696 (why retrying cannot converge), DR-1641 / DR-1752 (instruction has had its turn), DR-0076 §3, DR-0210

## Context

The lesson queue has not moved. Every one of the 45 waiting rows is
`build-failed` and at its attempt ceiling, the oldest waiting 18 days.

## What was measured

Of the 36 rows whose gate verdicts are stored, the faults are **33
`not-the-verse`, 29 `generic-God-not-Yahweh`, 22 `span-without-reference`** — and
per row, only **2** carry nothing but the voice fault DR-1752 now repairs. So
the voice repair alone clears two rows; `not-the-verse` is the wall.

The writer is already handed every cited verse verbatim in the prompt and told
twice to copy it exactly, and miscopies one anyway. DR-1696 measured why
retrying cannot converge: a clean draft needs every one of 100+ quotations right
at once, so per-draft success is per-quotation accuracy to the hundredth power.
Draft repair narrowed the re-roll; it did not close it.

## Impact

For a quotation the writer names, a misquote becomes impossible rather than
unlikely: the words come off disk. A writer that ignores the instruction and
types a verse out meets the verse gate exactly as before, so this cannot make
anything worse — the change is one-directional.

## Decision

1. **Quote Scripture by token only.** `{{kjv:Book C:V}}` for the whole verse,
   `{{kjv:Book C:V|part}}` for a contiguous part — DR-1468's convention.
2. **`gates.fill_verse_tokens()` runs FIRST**, before the quote mend (a token is
   not a quoted span yet) and before every gate, at both build sites. It writes
   the house form `"the verse" (Ref)` from `app/public/bible/kjv`.
3. **Nothing is guessed.** An unreadable token, a reference the corpus does not
   hold, or a `|part` the verse does not contain is LEFT IN PLACE and recorded;
   the new `token_gate` refuses the draft and `failure_lines` says which and why.
4. **A `|part` is written in the corpus's own form**, because the builder's
   verse gate allows no case difference at all.
5. **NOT the repair of a drifted quotation**, which stays refused. The model
   simply never authors Scripture.

## Verification

- **168 builder cases green** (12 new), plus 24 in the sibling suites; 3.8-clean
  by the guard's own static checker.
- Proven to catch: an unresolvable reference, a `|part` not in its verse and an
  unreadable token each leave the token and fail `token_gate`; deleting either
  `fill_verse_tokens` call fails by count; a tokenless draft is byte-identical.
- Honest limit: no live draft has run through it yet — the NAS builder picks it
  up only once this merges. `re-review: 2026-12-08` — read the census and report
  what `not-the-verse` costs after the change.
