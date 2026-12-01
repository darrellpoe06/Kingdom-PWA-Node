# DR-1752: our voice is mended, never Scripture — SUPERSEDED by DR-1710

**Date:** 2026-12-01
**Status:** Superseded — main's editor does this; the code here is withdrawn
**Tier:** C — the writing path, and the dominant cause of the stall
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_gates.py` (reverted to main's)
**Superseded by:** DR-1710 (`voice_text` / `_voice_segment`, the editor's third pass)
**Pairs with:** DR-1641 (the same move, quoted spans), DR-1672, DR-0210, DR-0076
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19

## Context

Measured on the live queue 2026-12-01: of 45 waiting teachings, 29 were refused
on `generic-God-not-Yahweh` and 2 on `capitalises-the-adversary`, every row at or
past its attempt ceiling — with the rule already written to the writer twice.
Instruction had had its turn, so this added a deterministic post-write repair:
`mend_our_voice`, applied only outside quoted spans via `_outside_quotes`, which
splits on the same `QUOTED` regex `our_voice()` uses, so the KJV's own words were
never seen, let alone rewritten.

## What was measured

The repair worked and shipped with its cases. Then, merging `origin/main` at
`1bf4ccbc9e`, **DR-1710 "the editor" had landed the same pass** — `voice_text`
and `_voice_segment` — as one of three it runs before the gates, from Darrell's
*"Fix the builder so all 8 become lessons!!!!"*. Two implementations of one job in
one file is the duplication DR-0610 forbids at the lesson level and that is no
better in code.

## Impact

Nothing is lost: the generic "God" in our voice is still repaired before the
gates, by main's pass, and the bright line still holds by construction there —
quoted spans are stripped before it looks. The builder in production is main's,
and it is the one producing lessons (five in the two hours before this merge), so
it keeps the field.

## Decision

1. **Withdraw this code and take main's.** `lesson_gates.py` and
   `lesson_builder.py` are main's wholesale; `mend_our_voice`,
   `_outside_quotes` and `_VOICE_FIXES` are gone with my cases for them.
2. **Keep the record, say what happened.** The measurement that justified the
   pass — 29 rows of 45 — is why main's pass matters too, so it stays readable
   rather than being deleted.
3. **No second implementation re-enters** without measuring that main's misses
   something, named.

## Verification

- Builder suite on main's files plus the one change kept (DR-1749): **171 cases,
  OK**. Census: **159, OK**.
- Checked rather than assumed, before deferring: `mend_our_voice` exists in my
  tree and not in main's; `voice_text` exists in main's and not in mine — so the
  jobs are the same and the implementations are two.
- Honest limit: I did not diff the two passes shape by shape, so whether main's
  repairs every construct mine did is unproven. `re-review: 2026-12-08` — read
  the census for `generic-God-not-Yahweh` after the editor's first full day; a
  surviving shape names itself there and earns a narrow addition, not a rewrite.
