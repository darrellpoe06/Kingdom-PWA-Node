# DR-1991 — CI pulls its database images off Docker Hub

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** B (the CI lane; no gate is loosened, the same official images come from a different registry) · **re-review:** 2027-01-16

## Context

Since about 20:30 UTC on 2026-12-16, CI has failed on every open pull request in the same way. Docker Hub's token endpoint answers `429` to anonymous pulls of `postgres:16` and `python:3.8.15-slim`, so jobs die at "Docker pull failed" before any test runs. Each CI run pulls `postgres:16` for 14 PostgreSQL legs. With about twenty lesson PRs in CI at once, the runners exceed Docker Hub's anonymous limit. A rerun meets the same limit. Main's last run, at 18:44 UTC, was green, so the code under test is not the cause.

## What was measured

| | |
| --- | --- |
| #3184, #3186, #3193, #3195, #3197, #3198, #3199, #3200, #3207 | every red job ended with `failed to fetch oauth token: unexpected status from POST request to https://auth.docker.io/token: 429` |
| images CI pulls from Docker Hub | `postgres:16` ×15 (ci.yml 14, church-site-archive.yml 1), `python:3.8.15-slim` ×1 (the nas-python38 leg), and the `postgres:16` psql fallback in `scripts/ci-psql.sh` |
| the EOL guard's pin parser | read only `image: postgres:N` or `image: supabase/postgres:N`, so a registry-prefixed image was invisible to it |
| widening the parser | surfaced `ghcr.io/immich-app/postgres:14-…` in `infra/nas-immich/docker-compose.yml`. PostgreSQL 14 reached end of life on 2026-11-12, and the register had no line for it |
| this PR's first run of the church walls (runs only when its own files change; last run 2026-11-24) | the mirror pulled `postgres:16` fine; the 0343 smoke then failed at line 116, because its "future" event was written as 2026-11-24 on 2026-11-24 and the keep-the-past wall now refuses to delete it. Reproduced on a local PostgreSQL 16 against main's file |

## Impact

The PostgreSQL legs and the NAS Python 3.8 leg pull the same official images from AWS's public copy of the Docker library, so one PR burst no longer spends Docker Hub's anonymous allowance for the whole lane. The EOL guard keeps reading PostgreSQL pins through any registry path, and the photo library's PostgreSQL 14 is now named in the register with a blocker and a date. The house runner (`house-runner-arm.yml`) runs on the NAS's own network and is left as it is.

## The decision

1. `ci.yml` and `church-site-archive.yml` use `public.ecr.aws/docker/library/postgres:16`. The nas-python38 container is `public.ecr.aws/docker/library/python:3.8.15-slim`.
2. `scripts/ci-psql.sh` runs psql from the same mirrored reference as the service image, so it never pulls a second copy.
3. `pinsIn` in `scripts/eol-register.mjs` reads `postgres:N` behind any registry path.
4. `infra/supabase/tests/0343-every-event-lives-on-its-day-smoke.sql` counts its future event from `church_today() + 30`, as the 0342 smoke already does. Nothing else in the smoke depended on the calendar.
5. `scripts/eol-register.json`:
   - The postgres:16 line names the mirror and counts 15 pins.
   - A new postgresql 14 line is `in-use-past-eol`, with its why, its blocker (a dump and restore of the photo database on the NAS, with a verified backup first) and re-review 2027-01-16.

## Proven to catch

- `eol-register.test.js` › *reads a postgres pin pulled through a registry mirror*: fails on the old parser, passes on the new one. The register guard went red on the Immich PostgreSQL 14 pin until it had its line.
- The mirror's own proof is this PR's CI. The PostgreSQL and Python 3.8 legs pull from `public.ecr.aws` and must go green. After merge, the deploy is proved on the merge commit (DR-0107).
- The church walls, replayed step by step on a local PostgreSQL 16: main's smoke fails at line 116; with this change it prints `CALENDAR DAYS SMOKE: PASS`, and both Python selftests pass.
- Every test that reads `ci.yml` passes: 40 files, 859 tests. `workflows-parse`, `workflow-register` (24500 of 24500 lines, none added), `workflow-list-order-guard` and `eol-register` are OK.

## Moved again, 2026-12-24

AWS's public copy has a limit too. Four database legs on two pushes ended with `error from registry: Data limit exceeded`, each costing a 20-minute round while the code was sound. The PostgreSQL legs now pull `mirror.gcr.io/library/postgres:16`, the same official image. Python 3.8.15 stays where it is: no failure measured, and an old tag may not be kept there. The road that ends this for good is our own copy in our own registry; re-review 2026-12-31.
