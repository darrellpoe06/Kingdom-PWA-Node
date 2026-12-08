# DR-1805: The house machine runs the required check

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** C (the merge and deploy lane; ships with both variables unset, so every job still runs where it ran)
**Type:** orchestration
**Area:** `.github/workflows/ci.yml`, `auto-open-pr.yml`, `auto-merge.yml`, `dr-number-claim.yml`, `deploy-cloudflare-pages.yml`, `scripts/house-runner-guard.py`, `infra/house-runner/`
**Sent in by:** Darrell, 2026-12-08: "Make the house machine the required check so lessons stop waiting"
**Pairs with:** DR-1804 (prove at home, publish after), DR-0107 (prove the deploy), DR-0103 (the lane), DR-0076

## Context

Measured 2026-12-07, 7:45 PM Central: 22 lesson pull requests open, 25 test
runs queued on GitHub's shared runners and one running; the last lesson
merged on 2026-12-01. The ruleset `main-lane` requires two checks, `app —
lint + vitest` and `n8n workflows — wf36 gatekeeper harness`; both are jobs in
`ci.yml`, and every job in the lane said `runs-on: ubuntu-latest`.

## Decision

1. **The lane's jobs choose their machine from a repository variable.**
   `CI_RUNS_ON` for `ci.yml` (23 jobs), `auto-open-pr.yml`, `auto-merge.yml`
   and `dr-number-claim.yml`; `DEPLOY_RUNS_ON` for the deploy. Unset means
   `ubuntu-latest`, so this change moves nothing by itself.
2. **The required checks keep their names.** The ruleset is untouched; the
   same jobs run the same steps, on the house machine once the variable says so.
3. **No outside code on a house machine.** The repository is public. `ci.yml`,
   `auto-open-pr.yml` and the deploy start only on a push to this repository.
   The two `pull_request` workflows take the house machine only when the pull
   request's head is this repository. `scripts/house-runner-guard.py` runs in
   the required gate and fails on a missing fallback, a stranger-startable
   trigger, or a `pull_request` job without that condition.
4. **Stop-path.** Delete the variable; jobs return to GitHub's runners.
5. **The deploy switches second**, after a house-run deploy is watched (DR-0107).
6. **`house-runner-arm.yml` walks the road itself (DR-1159).** It mints the
   registration token with `LANE_PUSH_TOKEN`, runs `infra/house-runner/install.sh`
   on the NAS over the tailnet, proves a container step and a service container
   ON the house machine, and only then sets `CI_RUNS_ON=house`.

## Evidence

- `python3 scripts/house-runner-guard.py --selftest`: 10 cases, the 6 that
  must fail do. Over the repository: OK, 111 workflows read and parsed.
- The 99 test files that read the workflow files: 1,897 tests pass.
- 32 `runs-on` lines changed; none still names a fixed machine in the five files.

## Not verified, and why

- **A house runner taking a job, and `install.sh` end to end.** No Docker
  daemon here; `bash -n` only. The arm workflow can be dispatched only once it
  is on `main`, and its `prove` job is the test. `re-review: 2026-12-09`.
- **Whether `LANE_PUSH_TOKEN` may register a runner.** Unknown until the first
  dispatch; the mint step names the missing permission if not.
- **Speed.** One runner takes one job at a time; a commit is about 25 jobs.
  The NAS's measured rate is unknown. `re-review: 2026-12-09`.
- **Offline runners.** GitHub has no automatic fallback: with the variable
  set and the runners down, jobs wait. A watcher that deletes the variable is
  not built. `re-review: 2026-12-15`.
