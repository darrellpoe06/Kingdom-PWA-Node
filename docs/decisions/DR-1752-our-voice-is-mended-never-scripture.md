# DR-1752: our voice is mended, never Scripture

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** C — the writing path, and the dominant cause of the stall
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_gates.py`, `infra/nas-lesson-builder/lesson_builder.py`, `infra/nas-lesson-builder/test_lesson_builder.py`
**Pairs with:** DR-1641 (the same move, quoted spans), DR-1672 (which shapes of "God" the gate refuses), DR-0210, DR-0076 (the bright line), DR-0621
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01: *"What is wrong with the pipeline?!!!!!!"* Two causes were
infrastructure (DR-1745, DR-1749). This third one is in the writing.

## What was measured

The hourly intake read, 2026-12-01 05:20Z: **45 teachings waiting**, oldest
18 d 17 h, **every one `build-failed` and at or past its attempt ceiling**
("failed after 5", "rate-limited after 7"). Their gate verdicts: 33
`not-the-verse`, **29 `generic-God-not-Yahweh`**, 22 `span-without-reference`,
2 `capitalises-the-adversary`, and one each of `shouted`, `curly-quotes` and
`God-possessive`.

**The rules are already written to the writer.** `lesson_writer.py:109-120`
says say Yahweh never the generic God, capitalise His pronouns, never
capitalise lucifer or satan, use the corpus's curly apostrophes — and the
writer breaks them anyway. `fixes`, the post-write repair hook, is passed
`None` everywhere in production ("tower writers only; None = not installed"),
so nothing repaired a draft before the gates saw it: each row spent its five
attempts and parked.

**Not a new judgement.** DR-1641 wrote it in this file for the quoted-span
shape: *"Instruction has had its turn; this does it deterministically."* And
the repair is decided, not invented: DR-0210 names the replacement in the same
breath as the rule (*"say 'Yahweh's people'"*).

## Impact

The dominant writing fault is repaired before the gates look, so a sound draft stops burning attempts on a rule the house already decided.

## Decision

1. **`mend_our_voice`** is the third deterministic pass, at **both** build
   sites, before the gates — the gate's exact inverse.
2. **A quotation is never touched**, by construction: the split is `QUOTED`,
   the regex `our_voice()` uses, so the KJV's own "God" is never seen here.
3. **What the rule ALLOWS is left alone.** `God of <Name>` is held aside first
   (DR-1672) — *"the Yahweh of Abraham"* is the corruption the rule warns of.
4. **A holy name in lower case is NOT repaired.** Capitalising it would decide
   that a lowercase "christ" is the Son, which is a reading, not a repair.

## Verification

- **Proven to catch twice:** removing either call fails `1 != 2`; and each
  refused string is shown refused before the mend, accepted after it.
- **155 builder cases green**, 8 new, the bright line among them: `"In the
  beginning God created..."` survives character for character while our prose
  beside it becomes Yahweh.
- **Not claimed: the live effect.** These rows sit at the ceiling, so the builder will not retry them unaided. `re-review: 2026-12-08`.
