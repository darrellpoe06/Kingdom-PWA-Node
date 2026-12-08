# DR-1807: the probe does not call a stale build fresh

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- the wording and run label of an observability workflow; every verdict, exit code and ledger write byte-for-byte unchanged
**Type:** orchestration
**Area:** `scripts/site-health-verdict.mjs`, `.github/workflows/site-health.yml`, `app/src/__tests__/the-witness-is-not-a-constant.test.js`
**Pairs with:** DR-0125 (the probe this reads), DR-1041 (the same defect on the CI axis), DR-1038, DR-0975, DR-0076 §3

## Context

Reading the probe to answer a DR-0107 deploy question, I hit its label before
its measurement and nearly reported the site fresh when the probe had found it
stale. A witness whose label misreads its own reading spends the trust it holds.

## What was measured

Run **48075909105**, its step summary, four lines apart on one page: first
`served build: 116c4ae · main tip: 48a52e6` and `UP. But STALE — dispatching
the deploy heal`, then `UP — the probe found nothing wrong` and
`run_name=UP · fresh`. The probe measured stale and dispatched the heal
correctly; the run was still LABELLED fresh, and the summary denied itself.
Cause: the `verdict` step is handed `fail_reasons` and `outcome` and **never
`stale`**, so `classifyReasons('')` returned a hardcoded `UP · fresh` and the
workflow's `case "$V" in UP)` printed `**UP. Fresh.**` — two hardcoded
sentences, neither able to see the reading.

## Impact

The Actions list now tells `UP · stale` from `UP · fresh`, and the summary's
closing line agrees with the probe's note instead of denying it. Nothing else
moves: a stale build is not an outage, it heals itself, and files no incident.

## Decision

1. **Thread the probe's own `stale` reading into the verdict** (`STALE: ${{
   steps.probe.outputs.stale }}`) and choose both the label and the closing
   sentence from it, rather than hardcoding one of the two readings.
2. **No verdict moves.** `verdict` stays `UP`, `any_new` false, `write_ledger`
   unchanged — as DR-1041 did for the superseded run, only the words change.
3. **Stale is `true` or `'true'`, nothing else.** Not a truthy test ('yes', '1'
   would read stale by accident); not `=== true` either, since the workflow
   hands it over as a string and rejecting that puts the bug back another way.

## Verification

- **47/47** in `the-witness-is-not-a-constant.test.js`; eslint clean; the
  workflow parses, keeping `probe`, `verdict`, `log_disabled`.
- **Proven to catch (DR-0076 §3):** revert both files, tests untouched, and
  **3 go red** — the run-48075909105 shape, the flag-coercion contract, the
  workflow assertions; green again restored.
- **The others stay green either way, deliberately, and are named so:** the
  unchanged fresh wording, the unmoved verdict, the incident guard — scope
  guards, not witnesses.
- **The safety claim is pinned, not asserted:** the incident step runs only on
  `fail_reasons != '' || outcome == 'failure'`, so the UP wording changed here
  can never file an incident; a test holds that guard.
- **Not claimed:** that the cadence is fixed. Measured the same day, runs are
  9-11 h apart against a ~10-minute design (DR-0125 §31 names cron throttling).
  A separate, larger defect in the same instrument. `re-review: 2026-12-15`.
