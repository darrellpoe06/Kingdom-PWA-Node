# DR-1758: verify must predict the whole of CI, not one job

**Date:** 2026-12-01
**Status:** Accepted
**Type:** orchestration
**Tier:** A — adds six already-running CI guards to the local chain; widens one gate's question
**Area:** `app/package.json` (`verify:gates`), `app/src/__tests__/verify-covers-ci-guards.test.js`
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19
**Pairs with:** DR-1308 (the reverse direction), DR-0361 (the false green this file was born from), DR-0076 §3, DR-0077 §2

## Context

On 2026-12-01 CI went red on `format-guard` while `npm run lint` and
`npm run verify:gates` were both honestly exit 0 on the same tree, and the gate
that exists to prevent exactly that said nothing, through TWO blind spots.
**Span:** it reads only ci.yml:115 (`npm run lint`, the `guards` job) to
ci.yml:358 (`npx vitest run`, the `vitest` job) — one job of 23. **Shape:**
inside that window it matched only the literal `- run: node ../scripts/x.mjs`,
so format-guard at ci.yml:241 — `node scripts/format-guard.mjs` in a `run: |`
block — was invisible anyway.

## What was measured

Scanning every `run:` step in ci.yml and walking the npm scripts it names:
**CI invokes 67 repo scripts; verify reached 50 of them. Seventeen were
unreachable and invisible to every assertion here.** Run one at a time from
`app/`, SIX pass from a plain checkout with no setup — never wired in, not
unable: format-guard, table-a11y, scripture-inference, gpu-preemption,
intake-autofix-scope, surface-audit. The other eleven cannot run here at all,
each one's reason written in `CI_ONLY`.

## Impact

A local `verify:gates` green now predicts CI across every job, for about four
seconds more. Nothing is added to or removed from CI; the eleven are named
rather than left as a silence, so the next one to become runnable fails the
build until it is wired in.

## Decision

1. **The six go into `verify:gates`**, invoked as CI invokes them.
2. **The gate asks the whole file.** `ciStepScripts` reads every `run:` step in
   any job, follows `npm run`, strips `#` comments — its first draft read three
   prose mentions of `file-budgets.json` and cried wolf (P46).
3. **`CI_ONLY` is an allow-list with written reasons, not a mute.** Each entry
   must still be run by CI, still be unreachable, and name what it needs.
4. **The verify ⊆ CI direction asks the whole file too** — else the six would
   read as "guards CI never runs", which is false.

## Verification

- **16 cases green.** Proven to catch two ways: drop one `CI_ONLY` entry and the
  direction names that script; reconstruct the pre-fix `verify:gates` and it is
  caught as missing exactly the six, led by format-guard.
- Anti-vacuity asserted on both scanners (>40 scripts each), so a green cannot
  mean "scanned nothing" — the failure this file exists to close.
- **Measured:** `verify:gates` exit 0 with all six in it, each printing a verdict.
- Honest limit: asked of `ci.yml` only — `workflows-parse.py` runs in verify and
  in the separate `parse` workflow this scanner does not read.
  `re-review: 2026-12-15` — widen to every required workflow, or say why.
