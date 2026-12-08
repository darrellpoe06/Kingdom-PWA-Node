# DR-1789 — What came due after #3030: tar, three research holds, and an unknown EOL status

**Date:** 2026-12-08 · **Status:** accepted · **Tier:** A · **Area:** `scripts/dependency-audit-allowlist.json`, `docs/99-session-notes/research-to-lesson.json`, `scripts/eol-register.mjs`, two tests
**Principles:** PERPETUAL-IMPROVEMENT, VERIFICATION-DOCTRINE, DECISION-RECORDS

## Context

`app — lint + guards` was red on every PR from re-review dates that had passed. **#3030 (merged 2026-12-08) did the bulk:** it patched what has a patch, removed the nine picomatch-chain deferrals, re-dated xlsx, vitest, tinypool and vite, named DSM's Python 3.8 as `in-use-past-eol` (DR-1648 measured it), re-read the 15 builder holds, and moved the dates in dsi17 and sov87. This branch began the same re-review in parallel (first found on #3040, pm21, DR-1787); once #3030 landed, everything it covered was taken from main, unchanged. This record holds only what came due after it, on main as merged.

## What was measured

- **tar, due 2026-12-08** (#3030 left it untouched): tar 7.5.23 and 7.5.24 have shipped, but the advisories cover every release below 8.0.0, and the newest `@capacitor/cli` (9.1.1) still asks for `tar ^7.5.3`. There is still no 7.x fix.
- **Three research holds, due 2026-12-07:** the Darby sermons row waited on PR #2958, which **merged 2026-12-01** with its fourteen `pv-darby-*` lessons in the catalog. The leaders inventory's PR #2938 is still open. No lesson in `app/src/lib` names Winship yet.
- **A gap in the EOL judge:** a past-date, unpinned line whose status is neither `retired-from-use` nor `in-use-past-eol` (a typo, an invented word) was never checked, so it passed.

## Decision

1. tar moves to **2026-12-21**, the re-read appended to its why.
2. The Darby row **closes as a lesson** (fourteen ids). The leaders-inventory and Winship holds move to **2026-12-21**, each reason naming what was re-read.
3. `eol-register.mjs` fails an unknown status; `eol-register.test.js` proves it catches one and passes a status-less informational line.
4. `research-to-lesson-guard.test.js` is re-pinned to the Darby row's closed state (fourteen `pv-darby-*` ids), as tight as before, with a dated comment.

## Impact

Main goes green on these three dates again. Nothing #3030 decided is changed. `re-review: 2026-12-21` for tar and the two holds.

## Verification

On this branch, merged with main at `c2fc58a7`: `eol-register` OK, `dependency-audit-guard` OK, `re-review-ratchet-guard` OK, `research-to-lesson-guard` OK; `eol-register.test.js`, `research-to-lesson-guard.test.js` and `dependency-audit-guard.test.js` pass (31).
