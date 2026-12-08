#!/usr/bin/env python3
"""house-runner-guard -- a house machine never runs code from outside the house.

A job may choose its machine from a repository variable (DR-1805). This guard
reads every workflow and fails when such a job:
  1. has no GitHub fallback (the variable unset must mean ubuntu-latest), or
  2. sits in a workflow a fork or a stranger can start (pull_request_target,
     issue_comment, and the like), or
  3. sits in a pull_request workflow without the same-repository condition.
A job that names a house machine outright (any label that is not one of
GitHub's) is held to 2 and may not sit in a pull_request workflow at all.
`--selftest` proves each of the three is caught.
"""

import glob
import os
import sys

import yaml

FALLBACK = "|| 'ubuntu-latest' }}"
SAME_REPO = "github.event.pull_request.head.repo.full_name == github.repository"
NEVER = (
    "pull_request_target",
    "issue_comment",
    "issues",
    "discussion",
    "discussion_comment",
    "fork",
    "watch",
    "pull_request_review",
    "pull_request_review_comment",
)


HOSTED = ("ubuntu-", "windows-", "macos-")


def findings(name, doc):
    on = doc.get(True, doc.get("on")) or {}
    triggers = set(on) if isinstance(on, (dict, list)) else {on}
    out = []
    for job, body in (doc.get("jobs") or {}).items():
        runs_on = str((body or {}).get("runs-on", ""))
        fixed = "vars." not in runs_on
        if fixed and (not runs_on or runs_on.startswith(HOSTED) or "${{" in runs_on):
            continue
        where = f"{name}: job {job}"
        if fixed and "pull_request" in triggers:
            out.append(
                f"{where}: a house machine named outright in a pull_request workflow"
            )
            continue
        if not fixed and not runs_on.rstrip().endswith(FALLBACK):
            out.append(f"{where}: no GitHub fallback when the variable is unset")
        open_doors = sorted(triggers.intersection(NEVER))
        if open_doors:
            out.append(
                f"{where}: {', '.join(open_doors)} can be started from outside the house"
            )
        if not fixed and "pull_request" in triggers and SAME_REPO not in runs_on:
            out.append(f"{where}: a fork's pull request would run on the house machine")
    return out


def check(root):
    out = []
    paths = sorted(glob.glob(os.path.join(root, ".github", "workflows", "*.y*ml")))
    for path in paths:
        with open(path, encoding="utf-8") as fh:
            out += findings(os.path.basename(path), yaml.safe_load(fh) or {})
    return out, len(paths)


def selftest():
    good = "${{ vars.X || 'ubuntu-latest' }}"
    guarded = (
        "${{ (vars.X && (github.event_name != 'pull_request' || "
        + SAME_REPO
        + ")) && vars.X || 'ubuntu-latest' }}"
    )
    cases = (
        ({"on": {"push": {}}, "jobs": {"a": {"runs-on": good}}}, 0),
        ({"on": {"push": {}}, "jobs": {"a": {"runs-on": "ubuntu-latest"}}}, 0),
        ({"on": {"pull_request": {}}, "jobs": {"a": {"runs-on": guarded}}}, 0),
        ({"on": {"push": {}}, "jobs": {"a": {"runs-on": "${{ vars.X }}"}}}, 1),
        ({"on": {"pull_request": {}}, "jobs": {"a": {"runs-on": good}}}, 1),
        ({"on": {"pull_request_target": {}}, "jobs": {"a": {"runs-on": good}}}, 1),
        ({"on": ["issue_comment"], "jobs": {"a": {"runs-on": good}}}, 1),
        ({"on": {"workflow_dispatch": {}}, "jobs": {"a": {"runs-on": "house"}}}, 0),
        ({"on": {"pull_request": {}}, "jobs": {"a": {"runs-on": "house"}}}, 1),
        ({"on": {"issue_comment": {}}, "jobs": {"a": {"runs-on": "[self-hosted]"}}}, 1),
    )
    bad = [n for n, (doc, want) in enumerate(cases) if len(findings("t", doc)) != want]
    if bad:
        print(f"house-runner-guard selftest: FAILED on case(s) {bad}")
        return 1
    print(
        f"house-runner-guard selftest: OK ({len(cases)} cases, 6 of them must fail and do)"
    )
    return 0


def main():
    if "--selftest" in sys.argv:
        return selftest()
    out, n = check(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    for line in out:
        print("  " + line)
    print(
        f"house-runner-guard: {'FAILED, ' + str(len(out)) + ' finding(s)' if out else 'OK'} "
        f"({n} workflows read)"
    )
    return 1 if out else 0


if __name__ == "__main__":
    sys.exit(main())
