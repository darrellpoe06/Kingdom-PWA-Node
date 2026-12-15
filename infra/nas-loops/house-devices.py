#!/usr/bin/env python3
# =============================================================================
# house-devices.py -- the house says which of its machines it can still reach
# =============================================================================
# Darrell, 2026-12-14, with the tailnet's device list on his phone: "How can we
# make sure we still have access sovereign ways... even if and when these or
# some go down?" Measured that night from the laptop: the church NAS
# (tlcrackstation) last seen 187 days before and a tower-side machine 78 days
# before, and nothing had ever rung. The same night the home NAS itself had
# been unable to look up a name for five days and no bell said so.
#
# WHAT IT DOES. One pass per services-sync cycle, on the NAS (DR-1360: the house
# is its own witness; no runner and no key stand between it and the reader):
#   1. asks this box's own tailscaled which machines it sees (`status --json`);
#   2. keeps, per machine, when it was first seen offline (state.json);
#   3. rings the family's bell ONCE when a machine the house expects to be up
#      has been dark past its limit, and once more when it comes back;
#   4. checks that this box itself can still look up a name and reach the
#      tower's model server, because a box that cannot is dark in a way the
#      device list does not show;
#      It also counts this box's UDP sockets, the early sign of the leak that
#      took name lookup down;
#   5. writes last-run.json in its own home, every pass, whatever happened.
#
# WHAT IT DOES NOT DO. It restarts nothing and changes nothing on any machine.
# A machine the house does not expect to be always on (a phone, a laptop) is
# listed and never rung about.
#
# THE WITNESS OUTSIDE (DR-0277). This box cannot ring about its own death. That
# is nas-heartbeat's row going stale in the app and loops-health reading this
# ledger from a runner; this rider is named there.
#
# BRAKES (DR-0248): one local command with a 20 s limit, two probes with a 5 s
# limit each, at most MAX_RINGS bells a pass, a lockdir, no retry loop. A dead
# bell or an unreadable status is written to the ledger and never raises.
import json
import os
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_HOME = "/volume1/PoeTech/house-devices"
DEFAULT_CONFIG = os.path.join(HERE, "house-devices.json")
TAILSCALE = "/var/packages/Tailscale/target/bin/tailscale"
NTFY_URL = (
    os.environ.get("NTFY_URL", "http://127.0.0.1:8081") + "/darrell"
)  # the pinned family topic (DR-0156)
MAX_RINGS = 4
NEVER = "0001-01-01"


def load_config(path):
    """{expected: {host: {dark_after_minutes, what}}, probes: {...}}. A missing or
    torn file is an empty expectation: every machine is listed, none is rung."""
    try:
        with open(path, encoding="utf-8") as f:
            doc = json.load(f)
        return doc if isinstance(doc, dict) else {}
    except (OSError, ValueError):
        return {}


def _epoch(iso):
    """Tailscale's LastSeen -> epoch seconds, or None for its zero value."""
    if not iso or str(iso).startswith(NEVER):
        return None
    try:
        return (
            datetime.strptime(str(iso)[:19], "%Y-%m-%dT%H:%M:%S")
            .replace(tzinfo=timezone.utc)
            .timestamp()
        )
    except ValueError:
        return None


def devices_of(status):
    """[{host, online, last_seen}] from `tailscale status --json`, this box left
    out. Hosts are lower-cased so a config written by hand still matches."""
    out = []
    for peer in ((status or {}).get("Peer") or {}).values():
        if not isinstance(peer, dict):
            continue
        host = str(peer.get("HostName") or "").strip().lower()
        if not host:
            continue
        out.append(
            {
                "host": host,
                "online": bool(peer.get("Online")),
                "last_seen": _epoch(peer.get("LastSeen")),
            }
        )
    return sorted(out, key=lambda d: d["host"])


def judge(devices, expected, state, now):
    """(new state, rings, report). Pure.

    state: {host: {"dark_since": epoch, "rang": bool}}. A machine is dark from
    the later of Tailscale's own last-seen and nothing: when this rider first
    sees it offline with no last-seen, the clock starts now, so a first pass
    never invents an outage it did not measure.
    """
    new, rings, report = {}, [], []
    seen = {d["host"]: d for d in devices}
    for host in sorted(set(seen) | set(expected)):
        dev = seen.get(host)
        rule = expected.get(host)
        prior = state.get(host) or {}
        if dev is None:
            # Expected, and tailscaled does not list it at all: removed from the
            # tailnet, or never joined. That is dark, from when we first saw it gone.
            online, last_seen, listed = False, None, False
        else:
            online, last_seen, listed = dev["online"], dev["last_seen"], True
        if online:
            if prior.get("rang"):
                rings.append(
                    {
                        "host": host,
                        "kind": "back",
                        "minutes": int((now - prior.get("dark_since", now)) // 60),
                    }
                )
            report.append({"host": host, "state": "up", "expected": bool(rule)})
            continue
        dark_since = prior.get("dark_since") or last_seen or now
        minutes = int((now - dark_since) // 60)
        entry = {"dark_since": dark_since, "rang": bool(prior.get("rang"))}
        limit = int((rule or {}).get("dark_after_minutes") or 0)
        if rule and limit > 0 and minutes >= limit and not entry["rang"]:
            rings.append(
                {
                    "host": host,
                    "kind": "dark",
                    "minutes": minutes,
                    "what": rule.get("what") or "",
                    "listed": listed,
                }
            )
            entry["rang"] = True
        new[host] = entry
        report.append(
            {
                "host": host,
                "state": "dark",
                "minutes": minutes,
                "expected": bool(rule),
                "listed": listed,
            }
        )
    return new, rings, report


def span(minutes):
    """Minutes as a person says them."""
    if minutes < 120:
        return f"{minutes} min"
    if minutes < 48 * 60:
        return f"{minutes // 60} hours"
    return f"{minutes // 1440} days"


def bell_text(ring):
    """(title, message) for one ring. Names and times only."""
    if ring["kind"] == "back":
        return (
            "{} is back".format(ring["host"]),
            "{} answers on the tailnet again after {}.".format(
                ring["host"], span(ring["minutes"])
            ),
        )
    where = (
        ""
        if ring.get("listed", True)
        else " It is no longer on the tailnet's list at all."
    )
    what = (" " + ring["what"].rstrip(".") + ".") if ring.get("what") else ""
    return (
        "{} has been dark for {}".format(ring["host"], span(ring["minutes"])),
        "The home NAS has not seen {} on the tailnet for {}.{}{}".format(
            ring["host"], span(ring["minutes"]), what, where
        ),
    )


def probe_name(host, timeout=5, resolver=None):
    """Can this box look a name up? (ok, why). Five days of 'no' went unseen."""
    old = socket.getdefaulttimeout()
    socket.setdefaulttimeout(timeout)
    try:
        (resolver or socket.gethostbyname)(host)
        return True, ""
    except OSError as e:
        return False, f"{e.__class__.__name__}: {e}"[:160]
    finally:
        socket.setdefaulttimeout(old)


def probe_http(url, timeout=5, opener=None):
    """Does a house road answer? (ok, why)."""
    try:
        with (opener or urllib.request.urlopen)(url, timeout=timeout) as r:
            code = getattr(r, "status", 200)
            return (200 <= code < 300), ("" if 200 <= code < 300 else f"HTTP {code}")
    except (urllib.error.URLError, OSError, ValueError) as e:
        return False, f"{e.__class__.__name__}: {e}"[:160]


def udp_sockets(path="/proc/net/sockstat"):
    """UDP sockets in use on this box, or None where that cannot be read."""
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                if line.startswith("UDP:"):
                    parts = line.split()
                    return int(parts[parts.index("inuse") + 1])
    except (OSError, ValueError, IndexError):
        pass
    return None


def judge_probes(results, state):
    """Rings for this box's own roads: once when one fails, once when it returns."""
    new, rings = {}, []
    prior = state or {}
    for name in sorted(results):
        ok, why = results[name]
        was_bad = bool(prior.get(name))
        if not ok:
            new[name] = True
            if not was_bad:
                rings.append({"kind": "road-down", "name": name, "why": why})
        elif was_bad:
            rings.append({"kind": "road-back", "name": name})
    return new, rings


def road_text(ring):
    if ring["kind"] == "road-back":
        return (
            "The NAS road '{}' is back".format(ring["name"]),
            "The home NAS can use '{}' again.".format(ring["name"]),
        )
    return (
        "The NAS road '{}' is down".format(ring["name"]),
        "The home NAS cannot use '{}': {}".format(
            ring["name"], ring.get("why") or "no answer"
        ),
    )


def push(title, message, opener=None):
    """Ring the bell. (delivered, why). Never raises: the ledger is the record."""
    req = urllib.request.Request(
        NTFY_URL,
        data=message[:900].encode("utf-8"),
        method="POST",
        headers={"x-title": title[:120], "x-priority": "4", "x-tags": "satellite"},
    )
    try:
        with (opener or urllib.request.urlopen)(req, timeout=10) as r:
            code = getattr(r, "status", 200)
            return (200 <= code < 300), (
                "" if 200 <= code < 300 else f"ntfy HTTP {code}"
            )
    except (urllib.error.URLError, OSError, ValueError) as e:
        return False, str(e)[:160]


def read_status(binary=TAILSCALE, run=subprocess.run):
    """(status dict or None, why)."""
    try:
        p = run([binary, "status", "--json"], capture_output=True, timeout=20)
    except (OSError, subprocess.SubprocessError) as e:
        return None, f"{e.__class__.__name__}: {e}"[:200]
    if p.returncode != 0:
        return None, "tailscale status exit {}: {}".format(
            p.returncode, (p.stderr or b"").decode("utf-8", "replace")[:160]
        )
    try:
        return json.loads(p.stdout.decode("utf-8", "replace")), ""
    except ValueError as e:
        return None, f"unreadable status: {e}"[:160]


def _load(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            doc = json.load(f)
        return doc if isinstance(doc, type(default)) else default
    except (OSError, ValueError):
        return default


def _save(path, doc):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(doc, f, indent=1, sort_keys=True)
    os.replace(tmp, path)


def one_pass(
    home,
    config,
    now=None,
    status_reader=read_status,
    bell=push,
    name_probe=probe_name,
    http_probe=probe_http,
    socket_count=udp_sockets,
):
    """One pass. Returns the ledger it wrote. Never raises."""
    now = time.time() if now is None else now
    os.makedirs(home, exist_ok=True)
    state_path = os.path.join(home, "state.json")
    state = _load(state_path, {})
    ledger = {
        "at": datetime.fromtimestamp(now, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "what": "ok",
    }
    expected = {
        str(k).lower(): v
        for k, v in (config.get("expected") or {}).items()
        if isinstance(v, dict)
    }

    rings = []
    status, why = status_reader()
    if status is None:
        # Unknown is never reported as healthy (DR-0076): no machine is judged,
        # nothing is forgotten, and the ledger says the list could not be read.
        ledger.update(what="no-status", error=why)
        devices_state = state.get("devices") or {}
    else:
        devices_state, dev_rings, report = judge(
            devices_of(status), expected, state.get("devices") or {}, now
        )
        rings += dev_rings
        ledger.update(
            devices=report,
            dark=[r["host"] for r in report if r["state"] == "dark" and r["expected"]],
        )

    probes = config.get("probes") or {}
    results = {}
    for name, host in sorted((probes.get("names") or {}).items()):
        results["name:" + name] = name_probe(host)
    for name, url in sorted((probes.get("roads") or {}).items()):
        results["road:" + name] = http_probe(url)
    # The early warning for the fault of 2026-12-14: the camera bridge leaked UDP
    # sockets for days (about 480 an hour, measured) until no name could be
    # looked up. Rung long before that point. An unreadable count judges nothing.
    limit = int(probes.get("udp_sockets_max") or 0)
    count = socket_count() if limit > 0 else None
    if count is not None:
        ledger["udp_sockets"] = count
        results["box:udp-sockets"] = (
            count <= limit,
            ""
            if count <= limit
            else f"{count} UDP sockets in use, over the limit of {limit}; name lookups fail when they run out",
        )
    roads_state, road_rings = judge_probes(results, state.get("roads") or {})
    ledger["roads"] = {k: ("ok" if v[0] else v[1]) for k, v in sorted(results.items())}
    if any(not v[0] for v in results.values()) and ledger["what"] == "ok":
        ledger["what"] = "road-down"

    sent, unsent = 0, []
    for ring in (rings + road_rings)[:MAX_RINGS]:
        title, message = (
            road_text(ring) if ring["kind"].startswith("road") else bell_text(ring)
        )
        ok, bell_why = bell(title, message)
        sent += 1 if ok else 0
        if not ok:
            unsent.append({"title": title, "why": bell_why})
    ledger.update(rings=len(rings) + len(road_rings), delivered=sent)
    if unsent:
        # The bell rides the house's own failure domain: say so, and keep the
        # ring owed by not marking those machines as rung.
        ledger["bell"] = unsent[:MAX_RINGS]
        for ring in rings:
            if ring["kind"] == "dark" and ring["host"] in devices_state:
                devices_state[ring["host"]]["rang"] = False
        for ring in road_rings:
            if ring["kind"] == "road-down":
                roads_state.pop(ring["name"], None)
    try:
        _save(state_path, {"devices": devices_state, "roads": roads_state})
        _save(os.path.join(home, "last-run.json"), ledger)
    except OSError as e:
        ledger.update(what="error", error=f"could not write its home: {e}"[:200])
    return ledger


def main():
    home = os.environ.get("HOUSE_DEVICES_HOME", DEFAULT_HOME)
    config = load_config(os.environ.get("HOUSE_DEVICES_CONFIG", DEFAULT_CONFIG))
    lock = os.path.join(home, "lock")
    os.makedirs(home, exist_ok=True)
    try:
        os.mkdir(lock)
    except FileExistsError:
        # A pass still running: skip, never stack (DR-0248). A lock older than
        # ten minutes is a pass that died; it is cleared for the next cycle.
        try:
            if time.time() - os.path.getmtime(lock) > 600:
                os.rmdir(lock)
        except OSError:
            pass
        print("house-devices: a pass is already running; skipped")
        return 0
    try:
        ledger = one_pass(home, config)
    finally:
        try:
            os.rmdir(lock)
        except OSError:
            pass
    print(
        "house-devices: {} | dark: {} | rings: {} (delivered {})".format(
            ledger.get("what"),
            ",".join(ledger.get("dark") or []) or "none",
            ledger.get("rings", 0),
            ledger.get("delivered", 0),
        )
    )
    return 0 if ledger.get("what") in ("ok", "road-down", "no-status") else 1


if __name__ == "__main__":
    sys.exit(main())
