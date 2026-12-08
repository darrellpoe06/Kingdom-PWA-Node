#!/usr/bin/env python3
"""house-runner-pull -- the NAS registers its own runners and arms the lane (DR-1810).

The NAS starts this road (DR-1360): no runner reaches into the house. It rides
the services-sync clock through pull-install.sh. One pass:

  1. fewer runners up than wanted -> ask GitHub for a registration token with
     the NAS's own token and run install.sh; the registration token lives in
     this process's environment for that one call and is never written.
  2. runners up, no proof since   -> dispatch house-runner-arm.yml, whose
     `prove` job runs ON the house machine.
  3. the proof passed             -> set CI_RUNS_ON=house.
  4. the proof failed             -> say so and leave the lane on GitHub's runners.

Every refusal is named in last-run.json and the pass exits 0: a token that may
not do a step is a state to read, never a crash of the clock. Python 3.8.
"""

import calendar
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

REPO = os.environ.get("HOUSE_RUNNER_REPO", "darrellpoe06/Kingdom-PWA-Node")
API = "https://api.github.com/repos/" + REPO
TOKEN_FILE = os.environ.get(
    "HOUSE_RUNNER_TOKEN_FILE", "/volume1/PoeTech/secrets/github-token.txt"
)
HOME = os.environ.get("HOUSE_RUNNER_DIR", "/volume1/PoeTech/house-runner")
WANT = int(os.environ.get("HOUSE_RUNNER_COUNT", "4"))
WORKFLOW = "house-runner-arm.yml"
VARIABLE = "CI_RUNS_ON"
LABEL = "house"
PROOF_EVERY = 6 * 3600  # a failed or unseen proof is asked again no sooner
HTTP_SECONDS = 30
INSTALL_SECONDS = 300

REGISTER, PROVE, ARM, WAIT, DONE, PROOF_FAILED = (
    "register",
    "prove",
    "arm",
    "wait",
    "done",
    "proof-failed",
)


def next_move(up, want, armed, proof, proof_age, every=PROOF_EVERY):
    """The one decision. proof is None | 'running' | 'success' | 'failure',
    read only from a run started after the runners were registered."""
    if up < want:
        return REGISTER
    if armed:
        return DONE
    if proof == "success":
        return ARM
    if proof == "running":
        return WAIT
    if proof is None:
        return PROVE
    return PROVE if proof_age >= every else PROOF_FAILED


def call(method, path, token, body=None):
    """(status, parsed json or None). The token rides only the header."""
    req = urllib.request.Request(
        API + path,
        method=method,
        data=None if body is None else json.dumps(body).encode(),
        headers={
            "Authorization": "Bearer " + token,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "house-runner-pull",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=HTTP_SECONDS) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        return e.code, None
    except (urllib.error.URLError, OSError, ValueError):
        return 0, None


def refused(step, status, needs):
    if status == 0:
        return step + ": GitHub could not be asked"
    return f"{step}: GitHub answered {status}; the NAS token needs {needs}"


def proof_of(runs, since):
    """(state, age_seconds) of the newest proving run started after `since`."""
    for run in runs or []:
        started = _epoch(run.get("created_at"))
        if started < since:
            continue
        age = max(0, int(time.time()) - started)
        if run.get("status") != "completed":
            return "running", age
        return ("success" if run.get("conclusion") == "success" else "failure"), age
    return None, 0


def _epoch(stamp):
    try:
        return calendar.timegm(time.strptime(stamp, "%Y-%m-%dT%H:%M:%SZ"))
    except (TypeError, ValueError):
        return 0


def runners_up(install):
    """How many house-runner containers are running, by the installer's own word."""
    try:
        out = subprocess.run(
            ["bash", install, "status"],
            check=False,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=60,
        ).stdout.decode()
    except (OSError, subprocess.SubprocessError):
        return 0
    return sum(1 for line in out.splitlines() if "\tUp" in line)


def register(install, token, want):
    status, body = call("POST", "/actions/runners/registration-token", token)
    reg = (body or {}).get("token")
    if status != 201 or not reg:
        return refused("register", status, "the repository's Administration permission")
    env = dict(os.environ, REG_TOKEN=reg)
    try:
        done = subprocess.run(
            ["bash", install, "up", "", str(want)],
            check=False,
            env=env,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            timeout=INSTALL_SECONDS,
        )
    except subprocess.TimeoutExpired:
        return f"register: the installer passed its {INSTALL_SECONDS} s budget"
    except OSError as e:
        return f"register: the installer could not start ({type(e).__name__})"
    if done.returncode != 0:
        tail = done.stdout.decode(errors="replace").replace(reg, "***")[-300:]
        return f"register: the installer exited {done.returncode}: {tail}"
    return ""


def arm(token):
    body = {"name": VARIABLE, "value": LABEL}
    status, _ = call("PATCH", "/actions/variables/" + VARIABLE, token, body)
    if status == 404:
        status, _ = call("POST", "/actions/variables", token, body)
    if status not in (201, 204):
        return refused("arm", status, "the repository's Variables permission")
    return ""


def one_pass(home, install, token, want=WANT, now=None):
    now = int(time.time()) if now is None else now
    stamp = os.path.join(home, ".registered-at")
    up = runners_up(install)
    since = _read_int(stamp)
    status, var = call("GET", "/actions/variables/" + VARIABLE, token)
    armed = status == 200 and (var or {}).get("value") == LABEL
    proof, age = None, 0
    if up >= want and not armed:
        s, body = call("GET", f"/actions/workflows/{WORKFLOW}/runs?per_page=10", token)
        if s != 200:
            return {
                "what": "refused",
                "why": refused("read the proof", s, "Actions read"),
                "up": up,
            }
        proof, age = proof_of(body.get("workflow_runs"), since)
    move = next_move(up, want, armed, proof, age)
    why = ""
    if move == REGISTER:
        why = register(install, token, want)
        if not why:
            _write(stamp, str(now))
            up = runners_up(install)
    elif move == PROVE:
        s, _ = call(
            "POST",
            f"/actions/workflows/{WORKFLOW}/dispatches",
            token,
            {"ref": "main", "inputs": {"install": "false", "arm": "false"}},
        )
        if s != 204:
            why = refused("ask for the proof", s, "Actions write")
    elif move == ARM:
        why = arm(token)
    return {
        "what": "refused" if why else move,
        "why": why,
        "up": up,
        "want": want,
        "proof": proof,
    }


def _read_int(path):
    try:
        with open(path) as fh:
            return int(fh.read().strip() or 0)
    except (OSError, ValueError):
        return 0


def _write(path, text):
    tmp = path + ".tmp"
    with open(tmp, "w") as fh:
        fh.write(text)
    os.replace(tmp, path)


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    install = os.path.join(here, "install.sh")
    os.makedirs(HOME, exist_ok=True)
    try:
        with open(TOKEN_FILE) as fh:
            token = fh.read().strip()
    except OSError:
        token = ""
    if not token:
        result = {"what": "no-credential", "why": "no GitHub token at " + TOKEN_FILE}
    else:
        result = one_pass(HOME, install, token)
    result["at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    _write(os.path.join(HOME, "last-run.json"), json.dumps(result, indent=1) + "\n")
    print(
        "house-runner-pull: {}{}".format(
            result["what"], (" -- " + result["why"]) if result.get("why") else ""
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
