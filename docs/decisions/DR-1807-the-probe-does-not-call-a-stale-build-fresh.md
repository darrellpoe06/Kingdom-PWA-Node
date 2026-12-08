# DR-1807: the probe does not call a stale build fresh

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- the wording and run label of an observability workflow; every verdict, exit code and ledger write byte-for-byte unchanged
**Type:** orchestration
**Area:** `scripts/site-health-verdict.mjs`, `.github/workflows/site-health.yml`, `app/src/__tests__/the-witness-is-not-a-constant.test.js`
**Pairs with:** DR-0125 (the probe this reads), DR-1041 (the same defect on the CI axis), DR-1038, DR-0975, DR-0076 §3
**Session note:** `docs/99-session-notes/2026-12-08-the-probe-called-a-stale-build-fresh.md`

## Context

Reading the probe to answer a DR-0107 deploy question, I met its label before
its measurement and nearly reported the site fresh when the probe had found it
stale. A witness whose label misreads its own reading spends the trust it holds.

## What was measured

Run **48075909105**'s step summary, four lines apart: `served build: 116c4ae ·
main tip: 48a52e6` and `UP. But STALE — dispatching the deploy heal`, then
`UP — the probe found nothing wrong` and `run_name=UP · fresh`. It measured
stale and healed correctly; the run was still LABELLED fresh. Cause: the
`verdict` step gets `fail_reasons` and `outcome` and **never `stale`**, so
`classifyReasons('')` returned a constant `UP · fresh` while the workflow's
`case "$V" in UP)` printed a constant `**UP. Fresh.**` — two producers of one
sentence, neither able to see the reading. Detail in the session note.

## Impact

The Actions list now tells `UP · stale` from `UP · fresh`, and the summary's
closing line agrees with the probe's note instead of denying it. Nothing else
moves: a stale build is not an outage, it heals itself, and files no incident.

## Decision

1. **One producer for the sentence.** The probe's `stale` reading reaches the
   verdict (`STALE="${{ steps.probe.outputs.stale }}"`, on the existing
   invocation line, net zero workflow lines), which decides label and headline;
   the heading drops its own freshness claim to `**UP.**`. Safe to interpolate:
   `stale` is only ever the literal "true"/"false", set from constants there.
2. **No verdict moves.** `verdict` stays `UP`, `any_new` false, `write_ledger`
   unchanged — as DR-1041 did for the superseded run, only the words change.
3. **Stale is `true` or `'true'`, nothing else.** Not a truthy test ('yes', '1'
   would read stale by accident); not `=== true` either, since the workflow
   hands it over as a string and rejecting that puts the bug back another way.

## Verification

- **48/48** in `the-witness-is-not-a-constant.test.js`; eslint clean; workflow
  parses with `probe`, `verdict`, `log_disabled`; `workflow-register` OK at its
  down-only ceiling, because the fix is **net zero workflow lines** — pinned by
  a test, and the reason the one-producer design exists (see the session note).
- **Proven to catch (DR-0076 §3):** revert both files, tests untouched, **4 go
  red** — the run-48075909105 shape, the flag coercion, one-producer, the
  workflow assertions; 48/48 restored. **The others stay green either way,
  deliberately:** the fresh wording, the unmoved verdict, the incident guard.
- **The safety claim is pinned, not asserted:** the incident step runs only on
  `fail_reasons != '' || outcome == 'failure'`, so this wording files none.
- **Not claimed:** that the cadence is fixed — runs measured 9-11 h apart
  against a ~10-minute design. A larger defect. `re-review: 2026-12-15`.
