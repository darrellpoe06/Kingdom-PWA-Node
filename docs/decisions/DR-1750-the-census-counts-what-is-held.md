# DR-1750: the census counts what is held

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** C — the only eye a keyless session has on the lesson queue
**Type:** orchestration
**Area:** `infra/nas-loops/lesson-queue-census.py`, `infra/nas-loops/test_lesson_queue_census.py`
**Pairs with:** DR-1745 (the release this makes visible), DR-1511 (name the rows, not only the count), DR-1519 (one more ids-only read), DR-0076 §8
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Answering *"What is wrong with the pipeline?!!!!!!"* took a direct query against
the live table, because the census could not have told me. This closes that.

## What was measured

`lesson-building` sits in the census's `EXCLUDED_TAGS` — correctly: that is the
waiting definition, shared with `scripts/lesson-inbox-waiting.sql` and pinned by
a test. But nothing else counted those rows, so on 2026-12-01 the census could
not see **one** of the 27 claimed-and-abandoned rows — held an average of
**244.7 hours**, oldest since 2026-10-06. A **third of everything unpublished**
was absent from the only eye a session without a tailnet key has, and had been
for ten days.

The surface was not wrong in what it said; it was silent about the largest thing
there was to say. That is the same failure in a quieter register.

## Impact

A reader of the receipt — a person, or a session with no key — sees how many
teachings are held, how long the oldest has been held, which are past the
release window, and the ids the release will act on.

## Decision

1. **The waiting definition is untouched.** `lesson-building` stays excluded;
   held rows are a **separate question**, asked separately, reported separately.
2. **One more ids-and-tags read per cycle**, never a body — as DR-1519's.
3. **`abandoned` is told from `running`** by the same 90-minute window 0347
   uses, and from the same "held since" fallback, so the census and the release
   agree on every row.
4. **Absent, never zero.** A refused read leaves `held` out of the payload
   rather than reporting no held rows; a row whose held-since cannot be parsed
   is `unknown`, never quietly `running` (DR-0076 §8).

## Verification

- **Proven to catch:** removing the `held` key from the payload raises
  `KeyError: 'held'` — the ten silent days in one line.
- **163 census cases green.** Six new: the query's shape (and that it never
  names `body`), abandoned vs running vs unknown, the no-stamp fallback, absent
  is not zero, the waiting definition unchanged, and that no word of a teaching
  rides the held report.
