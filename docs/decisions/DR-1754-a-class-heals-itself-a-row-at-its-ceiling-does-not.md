# DR-1754: a class heals itself; a row at its ceiling does not

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — the receipt a keyless session reads to decide what needs a person
**Type:** orchestration
**Area:** `scripts/served-lesson-queue.py`, `infra/nas-loops/test_lesson_queue_census.py`
**Pairs with:** DR-1515 (the per-row attempt count this restores agreement with), DR-1750 (the same surface, the held rows), DR-0076 §8
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Parked as a dated item after an earlier census; today's receipt made it
measurable, so it is closed rather than re-dated.

## What was measured

The receipt of 2026-12-01 05:20Z, over the keyless road:

```
Failed because -- crashed: 5, gates: 27, other: 1, rate-limited: 3, transient: 9
  3 x rate-limited -- ... waited out by the builder itself -- nothing for a person
  9 x transient    -- ... waited out by the builder itself -- nothing for a person
```

and, in the rows printed directly beneath it, **12 rows reading
`rate-limited after 7`** — at the builder's ceiling, where it stops trying.

So the summary told a reader that twelve teachings wanted nothing from them,
one screen above the evidence that they did. The CLASS heals itself; a ROW at
its ceiling does not, and the two are not the same claim.

**The file already knew better.** The per-row line prints the attempt count
with a comment saying exactly why: *"`attempts` is printed beside it so
exhaustion stays the reader's judgment: the threshold is the builder's and is
not duplicated."* These two clauses contradicted that discipline one screen up.

## Impact

The one surface a session without a tailnet key reads to decide what needs a
person stops telling it the opposite of what the rows beneath it say.

## Decision

1. **The self-healing clause is conditional**: waited out by the builder itself
   *while the row has attempts left* — read the count on each row below; at its
   ceiling the builder stops and the row is a person's.
2. **The threshold is STILL not copied.** The clause POINTS at the count; it
   names no number this file would have to keep in step with the builder's.
   (The per-row comment names `MAX_ATTEMPTS` to explain the hand-over — a name
   is not a value.)

## Verification

- **Proven to catch:** restoring the bare "nothing for a person" fails the new
  case, and its output reproduces the live shape exactly — `3 x rate-limited`
  and `9 x transient` over 12 rows.
- A second assertion holds the no-copy rule: neither clause may contain a digit.
- **164 census cases green.**
