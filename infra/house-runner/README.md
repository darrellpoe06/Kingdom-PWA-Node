# house-runner: the house's own machine runs the required check

GitHub's shared runners made lessons wait for hours (DR-1805). The lane's
jobs now choose their machine from a repository variable:

| Variable | Jobs | Unset means |
| --- | --- | --- |
| `CI_RUNS_ON` | `ci.yml` (all 23 jobs, both required checks), `auto-open-pr.yml`, `auto-merge.yml`, `dr-number-claim.yml` | `ubuntu-latest` |
| `DEPLOY_RUNS_ON` | `deploy-cloudflare-pages.yml` | `ubuntu-latest` |

Set the value to `house` (the runner label) to move those jobs to the house
machine. Delete the variable to move them back; that is the stop-path.

- **No outside code on a house machine.** `scripts/house-runner-guard.py`
  fails the required gate when a variable-chosen job lacks the GitHub
  fallback, sits in a workflow a stranger can start, or sits in a
  `pull_request` workflow without the same-repository condition.
- **No automatic fallback.** With the variable set and the runners down, jobs
  wait. Delete the variable and re-run.
- **Order of switching.** `CI_RUNS_ON` first; watch one lesson merge. Set
  `DEPLOY_RUNS_ON` only after a house-run deploy is watched end to end (DR-0107).

Install on a house machine with Docker (the NAS): `install.sh up <token> [count]`.
The token comes from the repository's Settings, Actions, Runners, "New
self-hosted runner". Not yet run on any house machine.
