# DR-1806: the church name the gate refused, and no repair could reach

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- one gate verdict, in our authored voice only; quoted Scripture untouched
**Type:** standard
**Area:** `infra/nas-lesson-builder/lesson_gates.py`, `test_lesson_builder.py`, `infra/nas-loops/lesson-queue-census.py`
**Pairs with:** DR-1672 (moved the first verdict, same reasoning), DR-1670, DR-0210, DR-1552, DR-0076 §3, DR-1782 / #3026 (the open ruling this does NOT touch), CLAUDE.md Typographic Theology
**Session note:** `docs/99-session-notes/2026-12-08-the-church-name-the-gate-refused.md`

## Context

Of 110 waiting lesson rows (census 47929282652), 22 are refused by our own
theology gates; 0347/0348's fresh budgets were spent failing again. A refusal
the repair can reach costs one attempt; one it cannot reach costs them all.

## What was measured

On `main` at `389292fd1`, `god_shapes()` against its own `voice_text()`:
`God is love` is refused AND repaired, so the next attempt passes — but `The
Church of the Living God in Champaign, Illinois` is refused as the standalone
generic "God" and **left untouched**. `_GOD_KEEP_AFTER` (`lesson_gates.py:508`)
rightly declines every qualified "God" ("the living Yahweh" is the corruption
CLAUDE.md forbids) while `god_shapes()` (`:842-850`) subtracts only three known
constructs, so one survives behind a qualifier. And `lesson_writer.py:257`
INSTRUCTS the writer to name that church. Full table in the session note.

## Impact

A draft naming that congregation can now pass the voice gate, so the
church-video lessons stop burning their whole budget on a wall nothing
downstream could clear. No other verdict moves. It also surfaced two further
readers of `GOD_SHAPES` — the census's `PROBLEM_KINDS` and the receipt's own
`k_faults` (0350) — which must carry a word for every clause the gate holds, or
a kind silently vanishes from the receipt (DR-1552). Both now in step.

## Decision

1. **A congregation's legal name is a proper noun, not a way of naming Him.**
   One `GOD_SHAPES` entry, `refuse=False`, still subtracted before the
   standalone check so it cannot smuggle a bare "God" through beside it.
2. **Not a new ruling.** DR-1672 allowed `the God of Abraham` as identifying and
   mechanically unconvertible; a legal name is the same category and stronger —
   "The Church of the Living Yahweh" names an institution that does not exist.
3. **Scoped to the NAME, not the phrase.** `Living` must be capitalised, as a
   proper noun is, so `the living God` stays refused and Darrell's open ruling
   (DR-1782 / #3026) is untouched. The other four unreachable shapes wait on it:
   a decision to make, not a bug to fix. `re-review: 2026-12-22`.

## Verification

- **188 builder tests** (CI runs them at `ci.yml:500`) plus **228** NAS-loops.
- **Proven to catch (DR-0076 §3):** revert the one entry and 3 of the 4 new
  tests go red — the pair assertion, the declared-shapes oracle, the writer
  cross-check — green again restored. The 4th stays green either way by design;
  the session note says why that is the scope guard and not the witness.
- **DR-1672's oracle still holds:** the bare `\bGod\b` search is still the
  oracle for every shape but a named allow-list, so a third divergence cannot
  arrive unannounced. **Not claimed:** that this clears any waiting row, or that
  it was the dominant cause (rate-limited 64 of 110 is).
