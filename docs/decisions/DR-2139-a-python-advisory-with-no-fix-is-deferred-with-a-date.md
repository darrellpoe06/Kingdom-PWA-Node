# DR-2139: A Python advisory with no fix is deferred with a date, the same way an npm one is

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B (CI guards leg: the pip-audit step and the dependency-audit guard; no app code, no deploy path)
**Type:** gate
**Area:** `scripts/dependency-audit-guard.mjs`, `scripts/dependency-audit-allowlist.json`, `.github/workflows/ci.yml` (guards leg), `app/src/__tests__/dependency-audit-guard.test.js`
**Pairs with:** DR-1345, DR-1330, DR-0075, DR-0076

## Context

On 2026-12-22 pip-audit turned the guards leg red on every pull request: CVE-2026-137940 against `pillow==13.0.0` in `infra/requirements-ci.txt`, with no fix version. PyPI's newest release is 13.0.0, so there is nothing to bump to. DR-1345 lets an npm high or critical with no fix through only as a dated entry with a why; the pip-audit step had no such road, so an advisory with no fix blocked every merge, the lesson train (#3313) among them.

## Decision

1. The allowlist gains a `python` list: name, advisory id, why, reReview. The guard judges it the npm way: an entry with no id, why or date, or on or past its date, FAILS.
2. `dependency-audit-guard.mjs --pip-ignore-args` prints `--ignore-vuln <id>` for the live entries only; the ci.yml step passes them to pip-audit. An expired entry is a guard failure AND is no longer ignored: two brakes, not one.
3. The first entry: pillow, CVE-2026-137940, `re-review: 2027-01-05`. The advisory is a crash in ImageMath's integer divide and modulo on a crafted TIFF. Nothing here calls ImageMath (`git grep ImageMath`, 0 hits); CI installs Pillow only to save one generated JPEG (`scripts/e2e/door-journeys.mjs`) and to exercise the photo server's resize road (`infra/nas-property-photos/photo_server.py`: Image and ImageOps). The day a fixed release ships, Dependabot pip on `/infra` opens the bump.

## What was measured

| what | measured |
| --- | --- |
| reproduced | main's step on `pillow==13.0.0`: `Found 1 known vulnerability`, exit 1 |
| fixed | this step, full `infra/requirements-ci.txt`, Python 3.12: `No known vulnerabilities found, 1 ignored`, exit 0 |
| proven to catch | `dependency-audit-guard.test.js` 14 green; with the expiry check removed, "an entry on or past its date fails AND stops being ignored" fails |
| live guard | `dependency-audit-guard: OK`, the pillow deferral counted with its date |

## Verification

`app/src/__tests__/dependency-audit-guard.test.js` (14 tests; proven to catch an expired, an id-less, a why-less and a dateless Python entry); `npm run verify:gates` OK on this branch; the guards leg's pip-audit step on CI: `No known vulnerabilities found, 1 ignored`.

## Impact

An advisory with no fix no longer stops every merge, and it can never be ignored silently: it carries a why and a date, and the guard turns red again the day the date passes.
