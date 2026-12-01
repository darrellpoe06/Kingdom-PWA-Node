# DR-1756: a shallow clone is a condition to fix, not a message to print

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A — one guard's precondition; what it checks and what it refuses are unchanged
**Type:** orchestration
**Area:** `scripts/git-unshallow.mjs`, `scripts/derive-lesson-dates.mjs`, `app/src/__tests__/git-unshallow.test.js`
**Pairs with:** DR-1474 (where the condition was first recorded), DR-1350 (format-guard fetches its own base), DR-0075, DR-0076 §3, DR-0621

## Context

`derive-lesson-dates --check` needs full history, and a cloud session's
checkout arrives shallow. It refused four separate sessions on 2026-11-24..30 —
each time printing "Fetch full history (`git fetch --unshallow`) and re-run",
and each time a human ran exactly that and re-ran exactly that. `.git/shallow`
comes back with the next session, so the message was a standing instruction
being re-read and re-obeyed rather than a problem being solved.

## What was measured

Four recurrences in seven days, same gate, same remedy, zero variation in the
remedy. The repo already had the answer in its own code: format-guard stopped
telling anyone to fetch its base and started fetching it (DR-1350), for the
same reason.

## Impact

`npm run verify:gates` completes on a fresh shallow checkout without a hand
step, so the chain's green means what it says on the machine it actually runs
on. Nothing about the dating rule, the drift check or the refusal changes — a
clone whose history is genuinely unreachable still fails, and now says so
accurately instead of naming a command that was already tried.

## Decision

1. **`scripts/git-unshallow.mjs` deepens the clone**, then reports whether full
   history is reachable NOW — the only claim worth making, since the fetch can
   legitimately fail.
2. **Tolerant, never throwing.** No network, no `origin`, a non-repository, or
   an already-complete clone all answer through the final check.
3. **Its own module, not a private helper.** `derive-lesson-dates.mjs` calls
   `main()` at import, so a helper inside it cannot be tested; and the other
   guards that meet this condition can now use the same one.
4. **The refusal keeps the last word.** The script still exits 2 when the
   history is out of reach after trying.

## Verification

- **5 cases green**, on a REAL depth-1 clone of a real three-commit origin,
  because what kept failing was git's own state and not a parsed string.
  Proven to catch the old behaviour: look-and-print leaves the clone shallow.
- **Live, on this repository:** refetched at `--depth=1` (1 reachable commit),
  ran `npm run lesson-dates:check`, and it healed itself to 3276 commits and
  passed — the exact condition that refused four sessions.
- Honest limits: a non-repository answers "reachable", which is true for the
  caller's purpose and not this helper's business to report.
