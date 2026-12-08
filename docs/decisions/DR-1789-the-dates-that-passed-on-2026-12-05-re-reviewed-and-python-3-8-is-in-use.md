# DR-1789 — The dates that passed on 2026-12-05, re-reviewed; and Python 3.8 is in use, not retired

**Date:** 2026-12-07 · **Status:** accepted · **Tier:** A · **Area:** `scripts/{dependency-audit-allowlist,eol-register}.json`, `scripts/eol-register.mjs`, `docs/99-session-notes/research-to-lesson.json`
**Principles:** PERPETUAL-IMPROVEMENT, VERIFICATION-DOCTRINE, DECISION-RECORDS

## Context

`app — lint + guards` went red on every new PR, first on #3040 (pm21, DR-1787), because promises dated 2026-12-03 and 2026-12-05 had passed: 13 dependency-audit deferrals, 2 end-of-life lines, and 15 research-to-lesson builder-queue holds. `re-review-ratchet-guard`, `eol-register` and `research-to-lesson-guard` each failed on `origin/main` at `edf4fc5` too. DR-0075: the date is the promise it is revisited, so each one was re-read against live state, not just re-dated.

## What was measured

- **npm audit, 2026-12-07** (`app/`): 13 known (2 critical, 3 high). The picomatch ReDoS chain (anymatch, chokidar, fast-glob, micromatch, picomatch, readdirp, sucrase, tailwindcss, tinyglobby) **no longer appears at any severity**, so those nine deferrals are removed, not re-dated. vitest and tinypool (only fix vitest 5.1.2, a major), vite (only fix 8.4.1, a major) and xlsx (npm latest still 0.18.5, no fix) are unchanged.
- **Python 3.8 is in use, a verified premise conflict.** The register said nothing of ours runs on DSM's interpreter. The repo's own records say otherwise: DR-0306 measured Python **3.8.15** on the NAS, and DR-1648 (2026-11-24) bound every `.py` under `infra/nas-*/` (144 files in 36 directories today) to run on it, enforced by the CI leg `app — NAS Python 3.8 guard`. Installers such as `ops_runner_install.sh` and `transcript_trickle_install.sh` call it directly. The use is a standing decision, not an accident; the register line was the only thing that was wrong.
- **OpenSSL 1.1.1:** our long-running services hold their own TLS stacks (DR-1218); NAS install scripts still call the host binary for `openssl rand -hex 24` and `openssl base64 -d`, never for TLS.
- **Builder queue:** `public.agent_inbox` read for all 15 held rows. Every one carries `build:requeued@2026-11-30T23:00:00Z` (DR-1710) and no `lesson-captured` tag, so all are still waiting on the builder.
- **Passed while this PR ran (2026-12-08, UTC midnight):** the `tar` deferral (2026-12-08): 7.5.23 and 7.5.24 shipped, but the advisories cover every release below 8.0.0 and the newest @capacitor/cli (9.1.1) still asks for ^7.5.3. Three research holds (2026-12-07): the Darby row's PR #2958 merged 2026-12-01, so it closes as 14 `pv-darby-*` lessons; #2938 (leaders inventory) is still open; no Winship lesson exists yet.
- **Two lessons teach the xlsx date as a live fact:** dsi17 (datasystems) and sov87 (Sovereign A.I.) name the deferral's review date in their bodies and pin it in their tests.
- **A hole in the EOL judge:** a past-date, unpinned line with any status other than `retired-from-use` went unchecked.

## Decision

1. Remove the nine picomatch-chain deferrals; re-date xlsx, vitest, tinypool and vite to **2027-01-07**, each with its re-read appended to its why.
2. Give `eol-register.mjs` a second past-date status, **`in-use-moving`**: it requires a why, the move that ends the use, and a re-review that has not passed, and it **warns on every run**. An unknown status now fails. Python 3.8 carries it with DR-1218's move (the NAS Python services into containers with a maintained Python, then retire DR-1648's 3.8 leg). `re-review: 2026-12-21`.
3. OpenSSL 1.1.1 stays `retired-from-use` with its why corrected to name the two host calls. `re-review: 2027-01-07`.
4. The 15 builder holds are re-dated to **2026-12-14**, with the measured requeue named in each reason. `tar` moves to 2027-01-07; the Darby row closes as lessons; the leaders-inventory and Winship holds move to 2026-12-21.
5. dsi17 and sov87 now name January 7, 2027 wherever they named the old date, and their tests are re-pinned to the new date with a dated comment, just as tight as before.

## Impact

`app — lint + guards` stops failing on dates for every open PR. Nothing is hidden: the Python 3.8 use is printed as a warning on every gate run until it moves. DR-1648 stands: the 3.8 leg keeps every NAS script working on the interpreter it really meets. No runtime, workflow or NAS configuration changed.

## Verification

On this branch: `re-review-ratchet-guard` OK, `eol-register` OK (with the in-use warning), `dependency-audit-guard` OK, `research-to-lesson-guard` OK. `eol-register.test.js` adds two proven-to-catch cases (in-use-moving missing a move, or past its date, fails; an unknown status fails); 31 tests across the three guards pass.
