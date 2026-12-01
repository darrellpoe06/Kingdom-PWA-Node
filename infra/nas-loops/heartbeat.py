#!/usr/bin/env python3
# =============================================================================
# heartbeat.py -- the house's own witness (DR-1360)
# =============================================================================
# Darrell, 2026-11-06: "Why would I willingly want to depend on other systems...
# that can and do fail." The runner's probes of this NAS all died with the
# runner's tailnet key on 2026-11-04, because each ran on the same key as the
# work it watched. This writes ONE row from the NAS itself, on the
# services-sync clock, into the table the app already reads (agent_inbox,
# tagged nas-heartbeat), so the app shows "NAS last seen" with no runner, no
# GitHub and no tailnet between this machine and the reader.
#
# DURABLE, BRAKED DRIVER (P66, P10): it rides the services-sync clock the DSM
# scheduler already fires (install-clock.sh), so it outlives every session and
# survives a reboot; it counts as WORKING only when the app shows a stamp from
# it, which is the first-run proof this session cannot take from the cloud.
#
# ONE ROW, UPDATED IN PLACE. A row per cycle would be 96 rows a day forever;
# the newest row is the whole signal, so the existing heartbeat row is PATCHED
# and a row is INSERTED only when none exists. Read-only on everything else.
#
# BRAKES (DR-0248): one read and one write per cycle; no retry loop; no
# credential is a named quiet no-op (exit 0), never a crash of the clock.
import glob
import json
import os
import platform
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
TAG = "nas-heartbeat"
# The account the research-inbox road already writes Darrell's rows as; the
# app's read policy is created_by = auth.uid(), so the heartbeat is visible to
# the sign-in that owns it. Override with HEARTBEAT_CREATED_BY.
DEFAULT_CREATED_BY = "c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc"
DEFAULT_SECRETS = "/volume1/PoeTech/secrets/supabase.json"
# Its own ledger in its own home (the lesson-voice pattern): the loops witness
# (loops-health.yml) reads this file, so a cycle that ran but could not write
# its row ("no-credential", "no-instance", "error") is told apart from a cycle
# that never ran. Override with HEARTBEAT_HOME.
DEFAULT_HOME = "/volume1/PoeTech/nas-heartbeat"


def rest(url, key, method, path, body=None, extra_headers=None):
    headers = {
        "apikey": key,
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json",
    }
    if extra_headers:
        headers.update(extra_headers)
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(
        url + "/rest/v1/" + path, data=data, headers=headers, method=method
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read().decode("utf-8", "ignore")
    return json.loads(raw) if raw.strip() else None


def services_enabled(services_json_path):
    """How many services ride this clock, read from the registry on disk; -1 if unreadable."""
    try:
        with open(services_json_path, "r", encoding="utf-8") as fh:
            d = json.load(fh)
        items = d if isinstance(d, list) else d.get("services", [])
        return sum(1 for s in items if isinstance(s, dict) and s.get("enabled"))
    except (OSError, ValueError):
        return -1


def service_names(services_json_path):
    """Every enabled service name in the registry; [] if unreadable."""
    try:
        with open(services_json_path, "r", encoding="utf-8") as fh:
            d = json.load(fh)
        items = d if isinstance(d, list) else d.get("services", [])
        return [
            s["name"]
            for s in items
            if isinstance(s, dict)
            and s.get("enabled")
            and isinstance(s.get("name"), str)
        ]
    except (OSError, ValueError, KeyError):
        return []


def _named_in(section, name):
    # The same rule loops-health reads with: a name opens the section or follows
    # "; ", and is followed by " (", ";" or the end. A reason may hold anything,
    # so names are matched from the registry, never split out of free text.
    return (
        re.search(r"(?:^|; )" + re.escape(name) + r"(?= \(|;|$)", section) is not None
    )


def last_cycle(events_path, names, tail_bytes=400000):
    """The previous services-sync run, from the runner's own event line (DR-1399).

    Returns {at, ok, failed, degraded} with failed / degraded as service NAMES
    only (no reasons: the reasons stay on the NAS and in loops-health), or None
    when no run is recorded or the log cannot be read. The heartbeat runs inside
    a cycle, so this is always the cycle before it.
    """
    try:
        with open(events_path, "rb") as fh:
            fh.seek(0, os.SEEK_END)
            size = fh.tell()
            fh.seek(max(0, size - tail_bytes))
            lines = fh.read().decode("utf-8", "replace").splitlines()
    except OSError:
        return None
    for line in reversed(lines):
        if '"loop=services-sync ' not in line and "loop=services-sync " not in line:
            continue
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        if not isinstance(ev, dict) or ev.get("event") not in (
            "loop_run_done",
            "loop_run_fail",
        ):
            continue
        detail = str(ev.get("detail") or "")
        if "loop=services-sync " not in detail:
            continue
        m = re.search(r"\| (services-sync: .*?)(?: calls_today=\d+)?$", detail)
        summary = m.group(1) if m else ""
        mf = re.search(r"FAILED: (.*)$", summary)
        md = re.search(r"DEGRADED: (.*)$", summary)
        failed = [n for n in names if mf and _named_in(mf.group(1), n)]
        degraded = [n for n in names if md and _named_in(md.group(1), n)]
        return {
            "at": ev.get("ts"),
            "ok": ev.get("event") == "loop_run_done",
            "failed": failed,
            "degraded": degraded,
        }
    return None


# THE CLONE SAYS HOW FAR ALONG IT IS (DR-1709). Darrell 2026-11-30: "We don't
# need Tailscale!!!!!! Stop believing lies." DR-1685 said the clone's install
# state could not be seen because a runner's tailnet key was dead. The house
# already reports itself: this reads the clone installer's OWN files on this
# box (infra/nas-voice-clone/install.sh) and rides the heartbeat row out. Only
# a step name, timestamps and the measured speed leave the house: no log text,
# no path, no reason string.
CLONE_HOME = "/volume1/PoeTech/voice-clone"
CLONE_VENV = "/volume1/PoeTech/venvs/voice-clone"
CLONE_LITE = "/volume1/PoeTech/voice-lite"
CLONE_PORT = 8773
# The installer's own order; "of" in the row is the 1-based place in it.
CLONE_STEPS = ("voice-lite", "torch", "openvoice", "weights", "server", "ready")
CLONE_RETRY_S = 86400  # install.sh due(): a failed step is tried again once a day


def _iso(epoch):
    utc = timezone.utc  # the NAS runs Python 3.8: no datetime.UTC
    return datetime.fromtimestamp(int(epoch), utc).isoformat().replace("+00:00", "Z")


def _attempt(path):
    """The epoch an install.sh stamp file records (its first field), or None."""
    try:
        with open(path, "r", encoding="utf-8") as fh:
            first = fh.read(64).split()
        return int(first[0]) if first and first[0].isdigit() else None
    except (OSError, ValueError):
        return None


def _in_venv(venv, package):
    return bool(glob.glob(os.path.join(venv, "lib", "python3*", "site-packages", package, "__init__.py")))


def _nonempty(path):
    try:
        return os.path.getsize(path) > 0
    except OSError:
        return False


def clone_health(port=CLONE_PORT, timeout=3):
    """True only when this box's clone answers /health with ok true; never raises."""
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=timeout) as r:
            return json.loads(r.read(4096).decode("utf-8", "ignore")).get("ok") is True
    except (OSError, ValueError, AttributeError):
        return False


def clone_state(home=CLONE_HOME, venv=CLONE_VENV, lite=CLONE_LITE, enabled=True, health=clone_health):
    """Where the clone's install stands, from the installer's own files.

    {step, of, tried_at?, next_try_at?, rtf?, measured_at?}; step "off" when
    the registry switches it off, "not-started" when its home is not on disk.
    Cheap on purpose (no torch import): it runs every 15 minutes.
    """
    if not enabled:
        return {"step": "off"}
    if not os.path.isdir(home):
        return {"step": "not-started"}
    stamp = None
    if not (os.access(os.path.join(lite, "piper", "piper"), os.X_OK) and _nonempty(os.path.join(lite, "voices", "en_US-ryan-medium.onnx"))):
        step = "voice-lite"
    elif not _in_venv(venv, "torch"):
        step, stamp = "torch", _attempt(os.path.join(home, ".torch-attempt"))
    elif not (_in_venv(venv, "librosa") and _in_venv(venv, "openvoice")):
        step, stamp = "openvoice", _attempt(os.path.join(home, ".ov-attempt"))
    elif not all(_nonempty(os.path.join(home, "models", "converter", f)) for f in ("config.json", "checkpoint.pth")):
        tries = [_attempt(os.path.join(home, ".weights-attempt-" + f)) for f in ("config.json", "checkpoint.pth")]
        step, stamp = "weights", max([t for t in tries if t] or [0]) or None
    else:
        step = "ready" if health() else "server"
    out = {"step": step, "of": CLONE_STEPS.index(step) + 1}
    if stamp:
        out["tried_at"] = _iso(stamp)
        out["next_try_at"] = _iso(stamp + CLONE_RETRY_S)
    try:
        with open(os.path.join(home, "status.json"), "r", encoding="utf-8") as fh:
            st = json.load(fh)
        if isinstance(st.get("rtf"), (int, float)) and not isinstance(st.get("rtf"), bool):
            out["rtf"] = round(float(st["rtf"]), 2)
            if isinstance(st.get("at"), str) and re.match(r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$", st["at"]):
                out["measured_at"] = st["at"]
    except (OSError, ValueError, AttributeError):
        pass
    return out


def service_enabled(services_json_path, name):
    """Whether the registry has `name` enabled; True when unreadable (the installer decides)."""
    try:
        with open(services_json_path, "r", encoding="utf-8") as fh:
            d = json.load(fh)
        items = d if isinstance(d, list) else d.get("services", [])
        for s in items:
            if isinstance(s, dict) and s.get("name") == name:
                return bool(s.get("enabled"))
        return False
    except (OSError, ValueError):
        return True


def body_of(now=None, host=None, services=-1, cycle="services-sync", last=None, voice_clone=None):
    """The stamp the app parses (lib/nas-heartbeat.js stampOf): at, host, services, cycle."""
    # timezone.utc, not datetime.UTC: the DSM runs Python 3.8 (UP017 is 3.11+).
    utc = timezone.utc  # noqa: UP017
    at = (now or datetime.now(utc)).astimezone(utc).isoformat().replace("+00:00", "Z")
    body = {
        "at": at,
        "host": host or platform.node(),
        "services": services,
        "cycle": cycle,
    }
    if last is not None:
        body["last_cycle"] = last
    if voice_clone is not None:
        body["voice_clone"] = voice_clone
    return json.dumps(body)


def write_ledger(home, what, body=None, error=None):
    """last-run.json: {what, at, host, services, error}. Never raises: the ledger is a witness, not the work."""
    try:
        os.makedirs(home, exist_ok=True)
        entry = json.loads(body) if body else {}
        entry.update({"what": what, "error": error})
        if "at" not in entry:
            entry["at"] = json.loads(body_of())["at"]
        tmp = os.path.join(home, "last-run.json.tmp")
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(entry, fh)
        os.replace(tmp, os.path.join(home, "last-run.json"))
        return True
    except (OSError, ValueError):
        return False


def resolve_instance(url, key, slug):
    rows = rest(
        url, key, "GET", "instances?select=id&slug=eq." + urllib.parse.quote(slug)
    )
    return rows[0]["id"] if rows else None


def existing_row(url, key, instance_id):
    rows = rest(
        url,
        key,
        "GET",
        "agent_inbox?select=id&instance_id=eq."
        + instance_id
        + "&tags=cs."
        + urllib.parse.quote(json.dumps([TAG]))
        + "&order=created_at.desc&limit=1",
    )
    return rows[0]["id"] if rows else None


def beat(url, key, instance_id, body, created_by):
    """PATCH the existing heartbeat row, or INSERT the first one. Returns 'patched' | 'inserted'."""
    row_id = existing_row(url, key, instance_id)
    if row_id:
        rest(
            url,
            key,
            "PATCH",
            "agent_inbox?id=eq." + row_id,
            body={"body": body, "created_at": json.loads(body)["at"]},
            extra_headers={"Prefer": "return=minimal"},
        )
        return "patched"
    rest(
        url,
        key,
        "POST",
        "agent_inbox",
        body=[
            {
                "instance_id": instance_id,
                "body": body,
                "tags": [TAG],
                "source": "nas-loops",
                "created_by": created_by,
            }
        ],
        extra_headers={"Prefer": "return=minimal"},
    )
    return "inserted"


def main():
    secrets = os.environ.get("SUPABASE_SECRETS", DEFAULT_SECRETS)
    home = os.environ.get("HEARTBEAT_HOME", DEFAULT_HOME)
    sys.path.insert(0, os.path.join(HERE, "..", "nas-supabase"))
    try:
        from sovereign_target import load_target

        url, key = load_target(secrets, quiet=True)
    except (ImportError, OSError, ValueError, KeyError) as e:
        url = key = None
        why = e.__class__.__name__
    else:
        why = "empty target"
    if not url or not key:
        write_ledger(home, "no-credential", error=why)
        print(f"nas-heartbeat: no credential ({why}) - quiet no-op")
        return 0
    slug = os.environ.get("TRANSCRIPTS_SLUG", "colg")
    registry = os.path.join(HERE, "services.json")
    last = last_cycle(
        os.environ.get(
            "HEARTBEAT_EVENTS", os.path.join(HERE, "events", "events.jsonl")
        ),
        service_names(registry),
    )
    try:
        vc = clone_state(enabled=service_enabled(registry, "voice-clone"))
    except Exception as e:  # noqa: BLE001 -- the clone's report never stops the heartbeat
        vc = {"step": "unknown", "error": e.__class__.__name__}
    body = body_of(services=services_enabled(registry), last=last, voice_clone=vc)
    try:
        instance_id = resolve_instance(url, key, slug)
        if not instance_id:
            write_ledger(
                home, "no-instance", body, error=f"no instance with slug '{slug}'"
            )
            print(
                f"nas-heartbeat: no instance with slug '{slug}' - nothing to write to"
            )
            return 1
        what = beat(
            url,
            key,
            instance_id,
            body,
            os.environ.get("HEARTBEAT_CREATED_BY", DEFAULT_CREATED_BY),
        )
    except (OSError, ValueError, KeyError, IndexError) as e:
        # urllib raises OSError subclasses (URLError, HTTPError); a cycle that
        # could not reach the table says so in its ledger and exits non-zero.
        write_ledger(home, "error", body, error=f"{e.__class__.__name__}: {e}"[:300])
        print(f"nas-heartbeat: error {e.__class__.__name__}: {e}")
        return 1
    write_ledger(home, what, body)
    print(f"nas-heartbeat: {what} {body}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
