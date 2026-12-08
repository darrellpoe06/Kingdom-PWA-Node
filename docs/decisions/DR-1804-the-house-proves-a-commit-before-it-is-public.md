# DR-1804: The house proves a commit before it is public

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A (a new hand-run tool; the merge lane, `ci.yml`, branch protection and the deploy are unchanged)
**Type:** orchestration
**Area:** `infra/house-gates/house_gates.py`, `infra/house-gates/test_house_gates.py`, `infra/house-gates/README.md`
**Sent in by:** Darrell, 2026-12-08: "Why are the GitHub runners taking so long?!!!! Why do they matter?!!!!!!! Not sovereign yet", then "Can we build a sovereign and secure public after safety type of situation?"
**Pairs with:** DR-0076 (no claim without evidence), DR-0107 (prove the deploy before the lane changes), DR-1796 (the towers write)

## Context

On 2026-12-07 a commit pushed at 6:26 PM Central sat queued for more than an
hour behind GitHub's shared runners (35 runs queued, about 25 jobs each).
Every gate the house has runs on those machines, and work is pushed to the
public repository BEFORE any gate has judged it. No workflow uses a
self-hosted runner. So two things were true: the house could not prove its own
work without GitHub, and unproven work was public first.

## Decision

1. **Prove at home.** `house_gates.py prove` reads `.github/workflows/ci.yml`
   and runs the plain-command steps of the asked legs in the checkout. The
   steps are read each time, so the house gate cannot drift from the public one.
2. **Secure.** A step inherits no token and no key (a fixed list of names,
   plus `CI=true`). `--no-network` takes the network away from every step and
   refuses to run at all where the machine cannot do that.
3. **Never green for what did not run.** A step that cannot be run faithfully
   (an action, a GitHub expression, a matrix, a service container, a
   container image) is listed `not-run` with its reason and the verdict is
   `partial`.
4. **Public after safety.** `house_gates.py publish` pushes a branch only when
   the verdict for the exact tree at HEAD is `passed`, the working tree is
   clean, the gate file is the one that was proven and every needed leg ran.
   The push is never forced.
5. **GitHub's gate stays the merge gate.** This adds a proof BEFORE publishing;
   it does not replace the required check (that is a lane change, DR-0107).
6. **No clock.** The tool is run by a hand or a caller. Nothing is armed.

## Evidence

- `infra/house-gates/test_house_gates.py`: 16 cases, each refusal shown
  refusing (a failing or unrun step, a later commit, a dirty tree, a skipped
  leg, a rewritten verdict, a spent budget, a token in the caller's environment).
- Against this repository's own `ci.yml`: legs `guards` and `workflows` plan
  to 56 commands. The first real run stopped at step 24: `record-length-guard`
  refused this record's own INDEX row (704 characters).

## Not built here, and why

- **The vitest shards, the build and browser probes, the PostgreSQL legs.**
  They need a matrix, a browser and service containers. Why: each needs its
  own faithful local form, proven to catch. `re-review: 2026-12-15`.
- **A house machine as the required check** (a self-hosted runner limited to
  this repository's own branches, GitHub's runners as the fallback). Why: it
  changes the merge lane, needs a registration token only Darrell can mint,
  and a public repository must never run a fork's code on a house machine.
  `re-review: 2026-12-15`.
- **A run on the NAS or a tower.** Not verified: this session has no road to
  either. `re-review: 2026-12-15`.
