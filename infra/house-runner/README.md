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

Dispatch `house-runner-arm.yml`: it mints the registration token, starts the
runners on the NAS over the tailnet, proves them on the house machine, then
sets `CI_RUNS_ON=house`. By hand instead: `install.sh up <token> [count]`.
Not yet run on any house machine.

## The LEFT tower (DR-1822)

`install-tower.ps1` does the same on the LEFT tower, a Windows machine whose
Docker runs Linux containers: `prove`, `up [count]`, `start`, `stop`, `status`.
It asks for the registration token at a hidden prompt (or reads `REG_TOKEN`),
keeps each runner in a Docker volume, and registers nothing when `prove` fails.
Hold a runner with `HOUSE_RUNNER_CPUS` and `HOUSE_RUNNER_MEMORY`. Not yet run
on the tower.
