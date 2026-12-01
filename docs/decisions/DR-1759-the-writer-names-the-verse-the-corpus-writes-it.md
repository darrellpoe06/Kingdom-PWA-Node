# DR-1759: the writer names the verse — SUPERSEDED, and the bright line decided

**Date:** 2026-12-01
**Status:** Superseded — main's editor answers the same cause; the code here is withdrawn
**Tier:** A — the builder's draft pipeline; reverted to main's
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_gates.py`, `lesson_writer.py` (both reverted to main's)
**Superseded by:** DR-1710 (`locate_verse`, `restore_text_verses` — the editor's first two passes)
**Pairs with:** DR-1468 (the token convention), DR-1696, DR-0076 §1, DR-0210
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19

## Context

Of the 36 waiting rows whose gate verdicts were stored, **33 were refused on
`not-the-verse`** and only two carried nothing but the voice fault. The verse was
the wall. DR-1696 had already measured why retrying cannot clear it: a clean
draft needs 100+ quotations right at once. So this removed the question instead
of retrying it — Scripture quoted only as a `{{kjv:Ref}}` token, the words filled
from `app/public/bible/kjv` before any gate, which makes a misquote impossible
rather than unlikely.

## What was measured

Merging `origin/main` at `1bf4ccbc9e`, **DR-1710 "the editor" had landed and
answers the same cause the other way**: `restore_text_verses` replaces a
referenced span that is not the verse WITH the verse, fetched verbatim.

That is the repair I built earlier the same day and **withdrew**, because
`test_PROVEN_TO_CATCH_a_verse_drift_fails_the_build_and_nothing_is_pushed` refused
it and I had no ruling: I had asked Darrell whether a drifted REFERENCED span may
be rewritten from the corpus. **Main carries the answer: it may.**

## Impact

`not-the-verse` is handled in production today, by repair rather than by
prevention, and the evidence says it is working: the waiting queue went 45 to 5
and five lessons were built in the two hours before this merge. Prevention would
have been the stronger shape — there is nothing to repair if the model never
authors Scripture — but it is unproven live, and layering it on a freshly-landed
editor during a working run risks the pipeline for authorship's sake.

## Decision

1. **Withdraw the code; take main's.** `fill_verse_tokens`, `token_gate`, the
   token prompt and their cases are gone.
2. **The merge hazard is named:** the auto-merge left my token prompt in the
   writer with nothing left to fill it, which would have made every draft emit
   `{{kjv:...}}` and fail the gates — a stopped pipeline. Main's writer was taken
   whole to kill it.
3. **The idea is not dead, it is dated.** `re-review: 2026-12-08` — read the
   census after the editor's first full day; if `not-the-verse` survives repair,
   prevention by token returns, on top of the editor and measured against it.

## Verification

- Builder suite on main's files: **171 cases, OK** (with DR-1749 re-applied).
- Checked rather than assumed: `fill_verse_tokens` in my tree and not main's;
  `locate_verse` / `restore_text_verses` in main's and not mine.
- Honest limit: I have not read the editor's own proofs, so "it is working" rests
  on the queue and the five PRs, not its tests — the re-review reads both.
