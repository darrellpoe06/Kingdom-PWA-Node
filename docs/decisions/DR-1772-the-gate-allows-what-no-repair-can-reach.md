# DR-1772: the gate allows the phrase no repair can reach — the governor's call

**Date:** 2026-12-01
**Status:** Proposed — built and proven, parked on `hold`; the ruling is Darrell's
**Tier:** B — how a lesson names Yahweh in our own authored voice
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_gates.py`, `infra/nas-loops/lesson-queue-census.py`, `infra/supabase/migrations-auto/0350-the-shape-no-repair-can-reach-is-published-too.sql`
**Pairs with:** DR-1672 (the precedent), DR-1676 (more tries measured as NOT the fix), DR-1710 (the editor), DR-0210, DR-0076 §1/§3
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §20

## Context

Darrell, 2026-12-01, having put a link into Research: *"how long before its a lesson... ?!!!!"* then *"What is wrong with the pipeline?!!!!!!"*

## What was measured

By row id across four censuses (runs 46722169867 / 46733639029 / 46744911498 /
46755988950). 0347/0348 requeued every waiting teaching in the SAME merge that
landed the editor (`1bf4ccbc9e`, 17:13Z), so each row restarted with a full
`MAX_ATTEMPTS=5`. By 22:05Z nine waited and **eight still carried
`generic-God-not-Yahweh`** — every attempt spent, each informed by
`previous_failures()`, no count moving 19:04→22:05.

The cause, run against the real code: `_GOD_KEEP_AFTER` makes the editor
**decline** a bare "God" behind a qualifier ("the living God", "almighty God"),
because converting it is the corruption CLAUDE.md forbids ("the living Yahweh").
The gate then **refused the very phrase the repair had just declined** — 8 of 17
probe phrases unfixable by construction, beyond any attempt count or feedback.

## Impact

The measured answer to "what is wrong with the pipeline": not the editor, not
the ceiling, not DR-1749's lock — a standing contradiction between repair and
gate. **`not-the-verse` is NOT closed by this** (7 of 9 carry it); that refusal
is correct — overwriting a span not quoting its reference would fabricate a
quotation — so prevention-by-token (DR-1759) returns for it, measured.

## Decision

1. **The gate allows the qualified phrase**, by DR-1672's `refuse=False` path and
   its reasoning: the qualifier identifies, the phrase is unconvertible. DR-1670
   (naming) changed no verdict; DR-1672 (deciding) unblocked 25 of 33.
2. **One list, two readers.** `_GOD_QUALIFIERS` builds both the repair's
   `_GOD_KEEP_AFTER` and the gate's `_GOD_QUALIFIED_USE`, so they cannot drift
   again (DR-0610 in code). `God-qualified` joins the census vocabulary and
   0350's array — unreachable by policy, not dead.
3. **It does NOT merge itself.** `lesson-queue-census.py` states the rule: "a
   gate that refuses something lessons ought to be allowed to do is Darrell's
   call on how a lesson is written, not mine." The PR carries `hold` (DR-0103).
   Recommendation: allow it — a stalled teaching is not a kept standard.

## Verification

- Builder **196 OK**, census **268 OK**, migration guards **62 OK**. Two
  cross-module guards caught real gaps and were obeyed, not weakened.
- Proven-to-catch `..._allowing_the_qualified_phrase_did_not_go_slack`: "God is
  love", "God's mercy", "God the Father", "the God's own word" all still refused.
- Honest limit: proven on probe phrases and suites, NOT on a live build; rows sit
  at ceiling until a requeue. `re-review: 2026-12-08` — on his ruling, requeue
  and read whether a lesson is written.
