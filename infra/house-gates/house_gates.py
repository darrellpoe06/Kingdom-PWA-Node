#!/usr/bin/env python3
"""house_gates -- prove a commit on the house's own machine, publish only after.

Two commands, both run by a hand or a caller; nothing here runs on a clock.

  prove    Read the merge gate's own file (.github/workflows/ci.yml), run the
           plain-command steps of the asked legs in this checkout with a
           scrubbed environment (no token, no key), and write a verdict file
           named for the exact tree that was proven.
  publish  Push the branch to the public remote ONLY when the verdict for the
           exact tree at HEAD says every asked step passed and the working
           tree is clean. Anything else refuses and says why.

The steps are read from ci.yml at prove time, so the house gate cannot drift
from the public one. A step this runner cannot run faithfully (an action, a
`${{ }}` expression, a leg that needs a service container) is NOT run and is
listed by name: the verdict never calls an unrun step green (DR-0076).

Python 3.8 clean (the NAS). Needs PyYAML (infra/requirements-ci.txt).
"""

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time

import yaml

CI_FILE = ".github/workflows/ci.yml"
DEFAULT_LEGS = ("guards", "workflows")
STEP_SECONDS = 1800
TOTAL_SECONDS = 3 * 3600
TAIL_CHARS = 4000
# The only names a step inherits. No GITHUB_TOKEN, no cloud key, no SSH agent.
KEEP_ENV = (
    "PATH",
    "HOME",
    "LANG",
    "LC_ALL",
    "TMPDIR",
    "NODE_OPTIONS",
    "npm_config_cache",
    "PIP_CACHE_DIR",
    "PLAYWRIGHT_BROWSERS_PATH",
)
PASSED, FAILED, PARTIAL = "passed", "failed", "partial"
# A setup action is not run here; the version it pins is CHECKED on this machine instead.
TOOLCHAIN = {
    "actions/setup-node": ("node-version", ("node", "--version")),
    "actions/setup-python": ("python-version", ("python3", "--version")),
    "actions/setup-go": ("go-version", ("go", "version")),
}


class Refused(Exception):
    """publish will not push; the message says why."""


def git(repo, *args):
    out = subprocess.run(("git",) + args, cwd=repo, check=True, capture_output=True)
    return out.stdout.decode().strip()


def tree_of(repo):
    return git(repo, "rev-parse", "HEAD^{tree}")


def is_clean(repo):
    return git(repo, "status", "--porcelain") == ""


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for block in iter(lambda: fh.read(65536), b""):
            h.update(block)
    return h.hexdigest()


def pinned(step):
    """(command, wanted version) when the step is a setup action that pins one."""
    tool = TOOLCHAIN.get(str(step.get("uses", "")).split("@")[0])
    want = str((step.get("with") or {}).get(tool[0], "")) if tool else ""
    return (tool[1], want) if want else None


def toolchain_fault(cmd, want, env=None):
    """'' when this machine's tool is the pinned version, else the plain why."""
    try:
        out = subprocess.run(
            cmd, check=False, capture_output=True, env=env
        ).stdout.decode()
    except OSError:
        return f"this machine has no {cmd[0]}; the gate pins {want}"
    have = "".join(c if c.isdigit() or c == "." else " " for c in out).split()
    have = have[0] if have else "?"
    if have == want or have.startswith(want + "."):
        return ""
    return f"this machine's {cmd[0]} is {have}; the gate pins {want}"


def plan(ci_path, legs, on_image=()):
    """The steps of the asked legs, each marked runnable or not, with the why."""
    with open(ci_path, encoding="utf-8") as fh:
        doc = yaml.safe_load(fh)
    jobs = doc.get("jobs") or {}
    steps = []
    for leg in legs:
        job = jobs.get(leg)
        if job is None:
            raise SystemExit(f"no leg named {leg!r} in {ci_path}")
        leg_cwd = ((job.get("defaults") or {}).get("run") or {}).get(
            "working-directory", ""
        )
        blocked = ""
        if job.get("services"):
            blocked = "the leg needs a service container"
        elif job.get("strategy"):
            blocked = "the leg is a matrix"
        elif job.get("container") and leg not in on_image:
            # e.g. the NAS Python 3.8 leg: faithful only on a machine that IS that image.
            blocked = "the leg asks for a container image"
        for n, step in enumerate(job.get("steps") or []):
            name = step.get("name") or step.get("uses") or f"step {n + 1}"
            run = step.get("run")
            # github.workspace IS the checkout root: the one expression with an exact home meaning.
            cwd = str(step.get("working-directory", leg_cwd))
            cwd = cwd.replace("${{ github.workspace }}", ".").lstrip("/") or "."
            why = blocked
            if not why and run is None:
                why = "an action, not a command"
            elif not why and (
                "${{" in run or "${{" in json.dumps(step.get("env") or {})
            ):
                why = "reads a GitHub expression"
            elif not why and "${{" in cwd:
                why = "its directory reads a GitHub expression"
            elif not why and (step.get("if") or job.get("if")):
                why = "runs only on a GitHub condition"
            elif not why and "bash" not in (step.get("shell") or "bash"):
                why = "asks for a shell other than bash"
            steps.append(
                {
                    "leg": leg,
                    "name": name,
                    "run": run or "",
                    "pin": pinned(step),
                    "cwd": cwd,
                    "env": {k: str(v) for k, v in (step.get("env") or {}).items()},
                    "runnable": not why,
                    "why": why,
                }
            )
    return steps


def scrubbed_env(extra=None):
    env = {k: os.environ[k] for k in KEEP_ENV if k in os.environ}
    env["CI"] = "true"
    env.update(extra or {})
    return env


def no_network_prefix():
    """A prefix that takes the network away from a step, when the kernel lets us."""
    exe = shutil.which("unshare")
    if not exe:
        return None
    probe = subprocess.run(
        (exe, "-rn", "true"),
        check=False,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return (exe, "-rn") if probe.returncode == 0 else None


def prove(
    repo,
    legs,
    out_dir,
    no_network=False,
    on_image=(),
    step_seconds=STEP_SECONDS,
    total_seconds=TOTAL_SECONDS,
    clock=time.monotonic,
):
    repo = os.path.abspath(repo)
    ci_path = os.path.join(repo, CI_FILE)
    steps = plan(ci_path, legs, on_image)
    prefix = ()
    if no_network:
        prefix = no_network_prefix()
        if prefix is None:
            raise SystemExit(
                "--no-network was asked and this machine cannot "
                "take the network away from a step; nothing ran"
            )
    began = clock()
    results = []
    failed = False
    for step in steps:
        row = {k: step[k] for k in ("leg", "name", "cwd")}
        fault = (
            None
            if failed or not step["pin"]
            else toolchain_fault(*step["pin"], env=scrubbed_env())
        )
        if fault is not None:
            failed = failed or bool(fault)
            row.update(status="failed", why=fault) if fault else row.update(
                status="passed"
            )
        elif not step["runnable"]:
            row.update(status="not-run", why=step["why"])
        elif failed:
            row.update(status="not-run", why="an earlier step failed")
        elif clock() - began > total_seconds:
            failed = True
            row.update(
                status="failed",
                why=f"the whole run passed its {total_seconds} second budget",
            )
        else:
            t0 = clock()
            try:
                # GitHub's default shell for a run step is `bash -e`.
                done = subprocess.run(
                    tuple(prefix) + ("bash", "-e", "-c", step["run"]),
                    check=False,
                    cwd=os.path.join(repo, step["cwd"]),
                    env=scrubbed_env(step["env"]),
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    timeout=step_seconds,
                )
                code, tail = (
                    done.returncode,
                    done.stdout.decode("utf-8", "replace")[-TAIL_CHARS:],
                )
                why = "" if code == 0 else f"exit {code}"
            except subprocess.TimeoutExpired as err:
                code, why = 124, f"passed its {step_seconds} second budget"
                tail = (err.stdout or b"").decode("utf-8", "replace")[-TAIL_CHARS:]
            except OSError as err:
                code, why, tail = 127, f"could not start: {err}", ""
            row.update(
                status="passed" if code == 0 else "failed",
                seconds=round(clock() - t0, 1),
            )
            if code != 0:
                failed = True
                row.update(why=why, tail=tail)
        results.append(row)
    ran = [r for r in results if r["status"] != "not-run"]
    unrun = [r for r in results if r["status"] == "not-run"]
    if failed or not is_clean(repo):
        verdict = FAILED
    elif not ran:
        verdict = PARTIAL
    else:
        verdict = (
            PARTIAL
            if any(r["why"] != "an action, not a command" for r in unrun)
            else PASSED
        )
    report = {
        "verdict": verdict,
        "commit": git(repo, "rev-parse", "HEAD"),
        "tree": tree_of(repo),
        "clean_after": is_clean(repo),
        "ci_sha256": sha256_file(ci_path),
        "legs": list(legs),
        "no_network": bool(no_network),
        "counts": {
            "passed": sum(r["status"] == "passed" for r in results),
            "failed": sum(r["status"] == "failed" for r in results),
            "not_run": len(unrun),
        },
        "seconds": round(clock() - began, 1),
        "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "steps": results,
    }
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, report["tree"] + ".json")
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=1)
    os.replace(tmp, path)
    return report, path


def may_publish(repo, out_dir, need_legs=DEFAULT_LEGS, allow_partial=False):
    """Return the verdict that licenses a push, or raise Refused with the why."""
    repo = os.path.abspath(repo)
    if not is_clean(repo):
        raise Refused("the working tree has changes the verdict never saw")
    path = os.path.join(out_dir, tree_of(repo) + ".json")
    if not os.path.exists(path):
        raise Refused("this exact tree has not been proven on the house's machine")
    with open(path, encoding="utf-8") as fh:
        report = json.load(fh)
    if report.get("tree") != tree_of(repo):
        raise Refused("the verdict file names a different tree")
    if report.get("ci_sha256") != sha256_file(os.path.join(repo, CI_FILE)):
        raise Refused("the gate file changed since the verdict was written")
    missing = [leg for leg in need_legs if leg not in report.get("legs", [])]
    if missing:
        raise Refused("the verdict did not run: " + ", ".join(missing))
    ok = (PASSED, PARTIAL) if allow_partial else (PASSED,)
    if report.get("verdict") not in ok:
        raise Refused("the verdict is {!r}, not passed".format(report.get("verdict")))
    return report


def publish(repo, out_dir, remote, branch, need_legs=DEFAULT_LEGS, allow_partial=False):
    report = may_publish(repo, out_dir, need_legs, allow_partial)
    # A plain push: never forced, so the public branch's history is never rewritten.
    subprocess.run(
        ("git", "push", remote, "HEAD:refs/heads/" + branch), cwd=repo, check=True
    )
    return report


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("prove", "publish", "plan"):
        p = sub.add_parser(name)
        p.add_argument("--repo", default=".")
        p.add_argument("--legs", default=",".join(DEFAULT_LEGS))
        p.add_argument(
            "--out", default=os.environ.get("HOUSE_GATES_DIR", ".house-gates")
        )
        if name == "prove":
            p.add_argument("--no-network", action="store_true")
        if name in ("prove", "plan"):
            p.add_argument(
                "--on-image",
                default="",
                help="legs whose container image this machine already is",
            )
        if name == "publish":
            p.add_argument("--remote", default="origin")
            p.add_argument("--branch", required=True)
            p.add_argument("--allow-partial", action="store_true")
    a = ap.parse_args(argv)
    legs = tuple(x for x in a.legs.split(",") if x)
    out = (
        a.out if os.path.isabs(a.out) else os.path.join(os.path.abspath(a.repo), a.out)
    )
    if a.cmd == "plan":
        for s in plan(
            os.path.join(a.repo, CI_FILE), legs, tuple(a.on_image.split(","))
        ):
            mark = "run" if s["runnable"] else "CHECK" if s["pin"] else "NOT-RUN"
            tail = (
                ""
                if s["runnable"]
                else "  [" + (f"must be {s['pin'][1]}" if s["pin"] else s["why"]) + "]"
            )
            print(f"{mark:<8} {s['leg']:<13} {s['name']}{tail}")
        return 0
    if a.cmd == "prove":
        report, path = prove(
            a.repo,
            legs,
            out,
            no_network=a.no_network,
            on_image=tuple(a.on_image.split(",")),
        )
        for r in report["steps"]:
            if r["status"] == "failed":
                print(
                    "FAILED  {} / {}: {}\n{}".format(
                        r["leg"], r["name"], r.get("why", ""), r.get("tail", "")
                    )
                )
        print(
            "{}  {}  {}  -> {}".format(
                report["verdict"].upper(),
                report["tree"][:12],
                json.dumps(report["counts"]),
                path,
            )
        )
        return 0 if report["verdict"] == PASSED else 1
    try:
        report = publish(a.repo, out, a.remote, a.branch, legs, a.allow_partial)
    except Refused as err:
        print(f"NOT PUBLISHED: {err}")
        return 1
    print(
        "published tree {} to {}/{} on a {} verdict".format(
            report["tree"][:12], a.remote, a.branch, report["verdict"]
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
