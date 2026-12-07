# DR-1789 — The dates that passed on 2026-12-05, re-reviewed; and Python 3.8 is in use, not retired

**Date:** 2026-12-07 · **Status:** accepted · **Tier:** A · **Area:** `scripts/{dependency-audit-allowlist,eol-register}.json`, `scripts/eol-register.mjs`, `docs/99-session-notes/research-to-lesson.json`
**Principles:** PERPETUAL-IMPROVEMENT, VERIFICATION-DOCTRINE, DECISION-RECORDS

## Context

`app — lint + guards` went red on every new PR, first on #3040 (pm21, DR-1787), because promises dated 2026-12-03 and 2026-12-05 had passed: 13 dependency-audit deferrals, 2 end-of-life lines, and 15 research-to-lesson builder-queue holds. `re-review-ratchet-guard`, `eol-register` and `research-to-lesson-guard` each failed on `origin/main` at `edf4fc5` too. DR-0075: the date is the promise it is revisited, so each one was re-read against live state, not just re-dated.

## What was measured

- **npm audit, 2026-12-07** (`app/`): 13 known (2 critical, 3 high). The picomatch ReDoS chain (anymatch, chokidar, fast-glob, micromatch, picomatch, readdirp, sucrase, tailwindcss, tinyglobby) **no longer appears at any severity**, so those nine deferrals are removed, not re-dated. vitest and tinypool (only fix vitest 5.1.2, a major), vite (only fix 8.4.1, a major) and xlsx (npm latest still 0.18.5, no fix) are unchanged.
- **Python 3.8 is in use, a verified premise conflict.** The register said nothing of ours runs on DSM's interpreter. The repo says otherwise: `infra/nas-sme-pipeline/ops_runner_install.sh` runs the ops runner with host `python3` every cycle, and `transcript_trickle_install.sh` runs the trickle on it and names `.../.local/lib/python3.8/site-packages`. Which interpreter answers on the NAS today was not measured from the cloud sandbox.
- **OpenSSL 1.1.1:** our long-running services hold their own TLS stacks (DR-1218); NAS install scripts still call the host binary for `openssl rand -hex 24` and `openssl base64 -d`, never for TLS.
- **Builder queue:** `public.agent_inbox` read for all 15 held rows. Every one carries `build:requeued@2026-11-30T23:00:00Z` (DR-1710) and no `lesson-captured` tag, so all are still waiting on the builder.
- **A hole in the EOL judge:** a past-date, unpinned line with any status other than `retired-from-use` went unchecked.

## Decision

1. Remove the nine picomatch-chain deferrals; re-date xlsx, vitest, tinypool and vite to **2027-01-07**, each with its re-read appended to its why.
2. Give `eol-register.mjs` a second past-date status, **`in-use-moving`**: it requires a why, the move that ends the use, and a re-review that has not passed, and it **warns on every run**. An unknown status now fails. Python 3.8 carries it with the move (run the ops runner and the trickle in a container with a maintained Python, as DR-1218 did for the other services, confirmed by `python3 --version` over the tailnet runner, DR-1159). `re-review: 2026-12-21`.
3. OpenSSL 1.1.1 stays `retired-from-use` with its why corrected to name the two host calls. `re-review: 2027-01-07`.
4. The 15 holds are re-dated to **2026-12-14**, with the measured requeue named in each reason.

## Impact

`app — lint + guards` stops failing on dates for every open PR. Nothing is hidden: the Python 3.8 use is printed as a warning on every gate run until it moves. No runtime, workflow or NAS configuration changed.

## Verification

On this branch: `re-review-ratchet-guard` OK, `eol-register` OK (with the in-use warning), `dependency-audit-guard` OK, `research-to-lesson-guard` OK. `eol-register.test.js` adds two proven-to-catch cases (in-use-moving missing a move, or past its date, fails; an unknown status fails); 31 tests across the three guards pass.
