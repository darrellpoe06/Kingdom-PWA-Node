# DR-1875: A timeout does not kill the witness — the probe reports the outage it already measured

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (two `||` fallbacks on existing lines, one test block; net zero workflow lines, no schema, no surface)
**Type:** orchestration (the site witness, DR-0125 / DR-0975 class)
**Area:** `.github/workflows/site-health.yml` (the probe step), `app/src/__tests__/the-witness-is-not-a-constant.test.js` (the gate)
**Pairs with:** DR-0975 (nothing turns green; a saturated witness is worse than none), DR-0125 (the site has its own witness), DR-0107 (a down site is the worst outcome), DR-1807 (the probe does not call a stale build fresh), DR-1858 (the bell rides the road it reports)
**Session note:** `docs/99-session-notes/2026-12-15-the-probe-died-with-the-answer-in-its-hand.md`

## Context

On the sixth day of the sign-in outage the probe stopped reporting the outage and started reporting itself. Run 49423054132 read every road, printed every reading, and then died one curl later — so the verdict step received no reasons at all and filed `the probe crashed before reporting` as a brand-new fault, while `SIGN-IN IS DOWN`, true since 2026-12-09 and measured in that same run seconds earlier, never reached the ledger. The witness did not lie. It died with the answer in its hand, which DR-0975 names as the more dangerous failure.

## What was measured

| what | measured |
| --- | --- |
| the run | 49423054132, dispatched 2026-12-14T23:48Z, probe step started 00:08:34Z |
| readings it got | served auth backend `poetech.us/sb (sovereign)`; served build `8222053` vs main tip `1584c36`; photos, cams, history and the bell all unreachable; `GET poetech.us/sb/auth/v1/health -> 000` at 00:11:34Z |
| how it died | `##[error]Process completed with exit code 28` at 00:11:54Z — curl's "operation timed out", exactly one `--max-time 20` after the last reading |
| why a timeout was fatal | the step runs under GitHub's default `bash -e {0}` AND sets `-o pipefail` (`site-health.yml:104`), so a non-zero exit inside a **captured pipeline** takes the whole step down |
| what the next step received | `REASONS:` empty, `OUTCOME: failure` → verdict `NEW · the probe crashed before reporting` |
| what was lost | the six-day-old sign-in fault, already measured in that run, was never re-recorded on #3081 |
| unguarded captures found | **2**, both the same shape (`VAR=$(curl … \| tr -d '\r')` with no `\|\|`): `FN_HDRS` on `/automation-status` (the one that bit) and `SB_HDRS` on `/sb/auth/v1/health`. The second was found by the gate, not by reading |
| every other capture | already guarded — `\|\| VAR="000"`, `\|\| continue`, or a fallback on the joined continuation line |

## Decision

1. **Both captures get the `\|\|` fallback its neighbours already have**, on the existing lines: `\|\| FN_HDRS=""` and `\|\| SB_HDRS=""`. Net zero workflow lines, so the down-only `workflow-register` ceiling is untouched and the existing 1185-line pin still holds.
2. **The class is gated, not the line.** The test rejoins backslash-continuations and then requires every `VAR=$(curl …)` in the probe step to carry a `\|\|`. A line-by-line reading called guarded multi-line calls unguarded on its first run — that version is not shipped, because a gate that cries wolf is the failure P53 names.
3. **The strict shell is read, not assumed.** One case asserts the step still sets `-uo pipefail`, so if that ever changes the gate is known to be theatre rather than quietly becoming it.
4. No reason-preservation rewrite is attempted here (writing reasons incrementally so a later crash cannot erase earlier ones). That is a larger change to how the step reports, and this outage is not the hour to restructure the only working witness. `re-review: 2026-12-22`.

## Impact

During an outage the probe now says what is wrong with the site instead of what is wrong with the probe. The six days this one has run are exactly the window in which a witness that reports a crash instead of a cause costs the most.

## Verification

`the-witness-is-not-a-constant.test.js` — `a timeout must not kill the witness (DR-1875)`: the strict-shell reading, the whole-class gate, and the road that bit, named. Proven to catch twice: removing `\|\| FN_HDRS=""` failed the gate and the by-name case; removing `\|\| SB_HDRS=""` as well failed it again listing that capture. Both restored and the file confirmed net zero. 51/51 in the file.
