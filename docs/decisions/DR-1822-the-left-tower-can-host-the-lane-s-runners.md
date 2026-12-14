# DR-1822: The LEFT tower can host the lane's runners

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** C (a house machine that runs the required check; ships unregistered, nothing starts by merge)
**Type:** installer + lane
**Area:** `infra/house-runner/install-tower.ps1`, its test, `ci.yml` (two existing test lines)
**Sent in by:** Darrell, 2026-12-08: use the towers as a location, they have room; build the Windows runner installer for the LEFT tower.
**Pairs with:** DR-1805 (the lane chooses its machine), DR-1810 (the NAS registers its own), DR-0579 (the tower speaks PowerShell), DR-0012, DR-0076

## Context

Lessons wait on GitHub's shared runners. The NAS runner (DR-1810) is built and has never registered: its
token lacks the permission. The LEFT tower is the designated AI worker, a Windows machine that already
runs Linux containers in Docker. The lane's jobs are Linux jobs.

## What was measured

- The app as a working copy: about 2.3 GB (source and docs 400 MB, dependencies 466 MB, the built app
  242 MB, history 1.2 GB). Free disk on the tower: not measured; no record holds it.
- Run under PowerShell against a real Docker daemon with a stand-in runner image, 2026-12-08: the proof
  passes; the proof fails (exit 6) on an image whose job container cannot be started; a refused token
  registers and starts nothing (exit 5); no token and no prompt is its own refusal (exit 7); `up 2`
  registers and starts two runners, processor cap applied, restart policy set; `docker inspect` of the
  running runners holds no token; a second `up` asks for no token; `stop` stops both.
- Found by that run and fixed: a line written to the output stream inside the proof made a failed proof
  read as true; and with no terminal the prompt's error ended the pass with exit 0.

## Impact

- The lane gains a second house machine that does not depend on the NAS token: the registration token
  can be copied from the repository's runner settings page by its owner and pasted at a hidden prompt.
- Tests share the tower's processors with lesson writing. Each runner can be held with
  `HOUSE_RUNNER_CPUS` and `HOUSE_RUNNER_MEMORY`; the default is two runners, not four.
- Nothing changes until someone runs `up` on the tower and `CI_RUNS_ON` is set to `house`.

## Decision

1. Each runner is a Linux container of the same image the NAS uses, labelled `house`, named
   `tower-runner-N`. The RIGHT tower is not used: it feeds the stream (DR-0012).
2. A runner lives in a Docker volume mounted at the volume's own path on the Docker host, so the
   containers a job starts see its files at the same path. No Windows folder is mounted.
3. `up` runs the proof first and registers nothing when it fails.
4. The token is read from the environment or a hidden prompt; never an argument, a file or a printed
   line. Only the container that registers a runner receives it, and that container exits.
5. Stop paths: `install-tower.ps1 stop`; delete `CI_RUNS_ON` to return every job to GitHub's runners.
6. The deploy stays on GitHub's runners (`DEPLOY_RUNS_ON` unset) until a house-run deploy is watched.

## Verification

- `test_install_tower.py`: 7 static cases in the required check; 5 live cases with `HOUSE_RUNNER_LIVE=1`.
  All 12 pass here. Proven to catch: with `Say` back on the output stream, and with the token handed to
  the long-running runner, a static and a live case fail each time.
- `ruff check infra`: 2366 with the new file and without it. The workflow folder stays at its ceiling.
- Not verified: Windows PowerShell 5.1 itself (run here under PowerShell 7.4; the test bans newer
  syntax), Docker Desktop on the tower, the real runner image (its download is refused to this sandbox),
  and a real registration. The first `prove` on the tower is that proof. `re-review: 2026-12-10`.
