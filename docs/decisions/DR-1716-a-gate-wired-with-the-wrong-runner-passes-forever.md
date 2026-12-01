# DR-1716: a gate wired with the wrong runner passes forever

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** B — six derived artifacts, and the guards job
**Type:** orchestration
**Area:** `.github/workflows/ci.yml`, `scripts/workflow-budget.json`
**Pairs with:** DR-1707 (the one that started it), DR-0076 §3 + §4, DR-0692, DR-0219, DR-0621
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

DR-1707 found a `--check` drift mode that existed, was named by the design as
where drift would be reported, and ran in no job — while 45 lessons sat
unsearchable. Whether it was the only one is the next question; it was not.

## What was measured

**Ten** scripts implement a `--check` mode; **eight ran in no job** — my first
sweep said nine, a detection bug of my own the session note records.

Of the eight, **six guard a checked-in derived artifact.** The other two are
not gaps: `live-definition-witness` needs a live database and sits in
`db-migrate.yml`, and `fill-verses --check` takes explicit file arguments —
its class is guarded repo-wide by `unfilled-verse-token-guard` (DR-1468),
already wired. All six are **current today**, so wiring reds nothing, and all
six **clock-free** (no `new Date`, `Date.now` or `toISOString`; write-mode a
no-op) — so none reds `main` on a later date.

**The runner is part of the gate.** My first proof ran three under `npx
vite-node` and all three *passed* a semantic deletion from their own artifact:
they guard their entrypoint with `process.argv[1].endsWith('<script>.mjs')`, so
under vite-node `argv[1]` is that binary, the check block never runs, and it
exits 0. Under plain `node` all three caught it. Wired the wrong way, each is a
green check that means nothing — the DR-0076 §3 lie, installed.

## Impact

Six derived artifacts can no longer drift out of their source silently: whoever
edits one gets the command to re-derive, instead of a reader getting stale
content. The runner is written beside the steps, so the next gate is not wired
into greenness.

## Decision

1. **The six are wired into the guards job, each with the runner it needs** —
   plain `node` for five, `vite-node` for `course-band-baseline-write`.
2. **The other two are not wired, because neither is a gap** (above). Nothing
   is parked, so neither carries a date.
3. **The runner hazard is recorded in the step comment itself.**

## Verification

- **Each of the six proven to catch**, its own artifact perturbed semantically
  (array item dropped, key deleted, content line removed): **exit 1** each
  time, then restored and the tree confirmed clean.
- **Each passes the exact CI invocation**, run here as the job will run it.
- **Two measurement bugs of mine, corrected rather than shipped:** the silent
  `require` failure that fabricated the first sweep, and the wrong runner that
  made three live gates look dead.
