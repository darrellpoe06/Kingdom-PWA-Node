#!/usr/bin/env python3
"""The house harvests its own services (DR-2650).

Darrell 2027-01-01: "create some workflow that has nothing to do with anybody
else... inside of our own space." The words of each service are already in our
own database. Each cycle this asks our database which services have not been
read, has the app's own rules read them (harvest.mjs), and keeps what was
found. It asks nothing outside this house and uses no AI.

Brakes (DR-0248): a wall clock (WALL_S) and a page size; the clock above holds
the lock. When nothing is owed it is one question and nothing else.
"""

import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SECRETS = os.environ.get("SUPABASE_SECRETS", "/volume1/PoeTech/secrets/supabase.json")
WALL_S = int(os.environ.get("HARVEST_WALL_S", "150"))
PAGE = 8


def ask_node(node, args, body=None, timeout=90):
    r = subprocess.run(
        [node, os.path.join(HERE, "harvest.mjs")] + args,
        input=body,
        capture_output=True,
        check=False,  # said below, in its own words
        timeout=timeout,
    )
    if r.returncode != 0:
        raise RuntimeError("harvest.mjs: " + r.stderr.decode("utf-8", "ignore")[-400:])
    return r.stdout.decode("utf-8")


def rpc(url, key, name, args, timeout=60):
    req = urllib.request.Request(
        url + "/rest/v1/rpc/" + name,
        data=json.dumps(args).encode("utf-8"),
        method="POST",
    )
    for k, v in (
        ("apikey", key),
        ("Authorization", "Bearer " + key),
        ("Content-Type", "application/json"),
    ):
        req.add_header(k, v)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8") or "null")


def run(call, read, rules, wall_s=WALL_S, now=time.time):
    """Read what is owed, a page at a time, until nothing is or the clock runs out. -> (read, left)."""
    start, done = now(), 0
    last = None
    while now() - start < wall_s:
        owed = call("service_harvest_owed", {"p_rules": rules, "p_limit": PAGE})
        if not owed:
            return done, False
        ids = [o["video_id"] for o in owed]
        if ids == last:  # kept, and still owed: stop and say so, never go round
            raise RuntimeError(
                "the same %d services came back after they were kept" % len(ids)
            )
        last = ids
        done += call("service_harvest_keep", {"p_rows": read(owed)})
    return done, True


def main():
    sys.path.insert(0, os.path.join(HERE, "..", "nas-supabase"))
    from sovereign_target import load_target

    url, key = load_target(SECRETS)
    if not (url and key):
        print("harvest: no credential on this box; nothing read")
        return 0
    node = os.environ.get("NODE", "node")
    rules = int(ask_node(node, ["--rules"]))
    try:
        done, more = run(
            lambda n, a: rpc(url, key, n, a),
            lambda owed: json.loads(
                ask_node(node, [], json.dumps(owed).encode("utf-8"))
            ),
            rules,
        )
    except urllib.error.HTTPError as e:
        if e.code == 404:
            print("harvest: the database has not taken 0495 yet; next cycle")
            return 0
        print(
            "harvest: the database answered %s: %s"
            % (e.code, e.read().decode("utf-8", "ignore")[:300])
        )
        return 1
    print(
        "harvest: %d services read%s"
        % (
            done,
            "; more next cycle" if more else "; every service with words has been read",
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
