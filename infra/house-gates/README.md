# house-gates: prove on the house's machine, publish after

`house_gates.py` runs the merge gate's own steps on a machine the house owns
and lets a branch reach the public remote only after they pass (DR-1804).

```
python3 infra/house-gates/house_gates.py plan                       # what would run, and what would not
python3 infra/house-gates/house_gates.py prove --no-network          # run it; writes .house-gates/<tree>.json
python3 infra/house-gates/house_gates.py publish --branch feat/x     # pushes only on a passed verdict
```

- **One source.** The steps are read from `.github/workflows/ci.yml` each
  time, so the house gate cannot drift from the public one.
- **No secret reaches a step.** A step inherits `PATH`, `HOME`, locale and
  cache paths, and `CI=true`. `--no-network` runs each step with the network
  taken away (`unshare -rn`); if the machine cannot do that, nothing runs.
- **Never green for what did not run.** An action, a `${{ }}` expression, a
  matrix, a leg with a service container or a container image is listed as
  `not-run` with its reason, and the verdict is `partial`, which `publish`
  refuses unless `--allow-partial` is given. `--on-image nas-python38` runs the
  Python 3.8 leg on a machine that is Python 3.8 (the NAS).
- **The toolchain is checked, not assumed.** Where the gate pins Node, Python
  or Go, the machine's version must match or the proof fails before any step.
- **The verdict names the tree.** A commit made after the verdict, a dirty
  working tree, a changed gate file or a leg that was skipped: `publish`
  refuses each and says which.
- **No clock.** Nothing here runs by itself. A hand or a caller runs it.

Dependencies come first, with the network (`npm ci` in `app/`,
`pip install -r infra/requirements-ci.txt`); the proof then runs without it.

Tests: `cd infra/house-gates && python3 -m unittest test_house_gates`.
