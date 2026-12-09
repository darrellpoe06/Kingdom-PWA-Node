#!/bin/sh
# services-sync -- the self-deploy loop (DR-0236: nothing waits for a hand).
# Reads infra/nas-loops/services.json and runs each enabled service's
# IDEMPOTENT installer from the repo checkout the NAS mirror keeps fresh.
# Merge to main -> mirror pulls -> this loop installs/repairs/starts the
# service. The runner (run.mjs) owns the brakes: timeout, daily cap, lock,
# LOOPS_ARMED, KILL_SWITCH. A failing installer fails THIS run loudly (ntfy
# via the runner) -- never silently.
set -e

REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
MANIFEST="$REPO/infra/nas-loops/services.json"

# FRESHEN THE MIRROR FIRST (2026-08-04, measured: the checkout sat a night
# stale at 254809ba while six merges — including a new manifest service —
# waited; every 15-min cycle faithfully synced YESTERDAY. "Merge to main ->
# mirror pulls -> this loop installs" is only true if THIS loop does the pull.
# Fail-soft: offline/diverged keeps the current checkout and says so — the
# cycle still runs what it has (an old-but-real manifest beats a dead run).
#
# 2026-08-15 (run 31871686957): root's pull NEVER advanced the mirror. The
# checkout is dpoe-owned, so git-as-root aborts with "dubious ownership"
# before touching anything; the fail-soft branch printed only to the cron log,
# and every root cycle deployed a stale tree while the nas-clock bridge's
# dpoe pulls were the only thing moving HEAD (mirror pinned at a33ff92b while
# main advanced through three merges — including the supabase cure this loop
# was supposed to be deploying). ONE OWNER for the mirror: when the loop runs
# as root, pull AS dpoe, so every git object stays dpoe-owned and the bridge
# and the cron can never fight over ownership again. The failure reason is
# printed to BOTH channels — a silent stale deploy looks exactly like a
# healthy one.
if [ "$(id -u)" = "0" ]; then
  PULL_CMD='sudo -n -u dpoe git -C "$REPO" pull --ff-only'
else
  PULL_CMD='git -C "$REPO" -c safe.directory="$REPO" pull --ff-only'
fi
if PULL_OUT=$(eval "$PULL_CMD" 2>&1); then
  echo "$PULL_OUT" | tail -3
else
  echo "services-sync: mirror pull FAILED - deploying the EXISTING (stale) checkout. Reason:"
  echo "$PULL_OUT" | tail -5
  echo "services-sync: mirror pull FAILED: $(echo "$PULL_OUT" | tail -2 | tr '\n' ' ')" >&2
fi

if [ ! -f "$MANIFEST" ]; then
  echo "services-sync: no manifest at $MANIFEST" >&2
  exit 1
fi

# DSM ships python3; use it as the JSON reader (no jq dependency on the NAS).
python3 - "$MANIFEST" "$REPO" <<'EOF'
import json, os, subprocess, sys
manifest, repo = sys.argv[1], sys.argv[2]
doc = json.load(open(manifest, encoding="utf-8"))
failed = []
degraded = []

# THE WITNESSES AND THE HEALER RUN FIRST (2026-12-09, DR-1862). MEASURED: the
# heartbeat, read over the tunnel by loops-health run 48316089542, said this
# clock last finished a cycle at 2026-12-09T01:18:21Z and nothing for 758
# minutes after, the same quarter hour Tailscale stopped answering. Thirteen
# installers below ask `tailscale funnel` with no timeout; with the backend
# hung the first one waits out its 480 s and the next is cut off by the
# runner's 600 s budget, so the cycle never reached the funnel watchdog (the
# healer), the tunnel rider, the heartbeat or the census, which sat behind
# them in the manifest. The patient was blocking its own doctor. These four
# need nothing from the installers, so they go first, in this order.
FIRST = ("funnel", "cf-tunnel", "nas-heartbeat", "lesson-queue-census")


def cycle_order(services):
    """The manifest's order, with the FIRST names moved to the front."""
    rank = {n: i for i, n in enumerate(FIRST)}
    lead = sorted((s for s in services if s.get("name") in rank), key=lambda s: rank[s.get("name")])
    return lead + [s for s in services if s.get("name") not in rank]


def tailscale_hung(timeout=15, which=None, run=None):
    """True only when tailscale is there and does not ANSWER in time.

    A quick refusal (logged out, stopped) is an answer and is not hung: the
    installers handle it. Only a call that never returns is held back."""
    import shutil  # noqa: PLC0415
    ts = (which or shutil.which)("tailscale") or "/var/packages/Tailscale/target/bin/tailscale"
    if not os.access(ts, os.X_OK):
        return False
    try:
        (run or subprocess.run)([ts, "status", "--json"], timeout=timeout,
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return False
    except subprocess.TimeoutExpired:
        return True
    except OSError:
        return False


def held_path(env=None):
    """A PATH whose `tailscale` refuses at once, for a cycle where it is hung.

    Every installer finds the binary with `command -v tailscale` first, so
    this turns thirteen unbounded waits into thirteen immediate refusals each
    installer already knows how to report. The watchdog is never given it."""
    import tempfile  # noqa: PLC0415
    d = tempfile.mkdtemp(prefix="poetech-ts-held-")
    shim = os.path.join(d, "tailscale")
    with open(shim, "w", encoding="utf-8") as fh:
        fh.write("#!/bin/sh\necho 'tailscale: not answering this cycle; services-sync held the call (DR-1862)' >&2\nexit 1\n")
    os.chmod(shim, 0o755)
    e = dict(env if env is not None else os.environ)
    e["PATH"] = d + os.pathsep + e.get("PATH", "")
    return e


HELD_ENV = None
PROBE_S = int(os.environ.get("SERVICES_SYNC_TS_PROBE_SECONDS", "15") or 15)
if tailscale_hung(timeout=PROBE_S):
    HELD_ENV = held_path()
    print(f"services-sync: tailscale did not answer in {PROBE_S} s; installers get an immediate refusal this cycle "
          "(the watchdog still gets the real binary)", file=sys.stderr)

for svc in cycle_order(doc.get("services", [])):
    if not svc.get("enabled"):
        print(f"services-sync: {svc.get('name')} disabled, skip")
        continue
    path = os.path.join(repo, svc.get("install", ""))
    if not os.path.isfile(path):
        print(f"services-sync: {svc.get('name')} installer MISSING at {path}", file=sys.stderr)
        failed.append(svc.get("name"))
        continue
    print(f"services-sync: installing {svc.get('name')} ...")
    # CAPTURE THE REASON, NOT JUST THE VERDICT (2026-08-14). Measured: every
    # recorded services-sync run since 2026-08-04 failed, and the loop event
    # log preserved only "installing ytzero ..." -- the last line of STDOUT --
    # while the actual error went to a stderr no one kept. Six identical
    # failures over a week and the cause was never once recorded, so diagnosing
    # it meant guessing. A failure that does not say WHY is barely better than
    # a silent one (DR-0076).
    try:
        r = subprocess.run(["sh", path], timeout=480,
                           env=None if svc.get("name") == "funnel" else HELD_ENV,
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        out = (r.stdout or b"").decode("utf-8", "replace")
    except subprocess.TimeoutExpired as e:
        partial = getattr(e, "output", None) or b""
        out = partial.decode("utf-8", "replace") if isinstance(partial, bytes) else str(partial)
        print(out, end="" if out.endswith("\n") else "\n")
        print(f"services-sync: {svc.get('name')} TIMED OUT after 480s", file=sys.stderr)
        failed.append(f"{svc.get('name')} (timeout 480s)")
        continue
    # Always echo the installer's own output so a GOOD run stays as readable as
    # it was before this change.
    print(out, end="" if out.endswith("\n") else "\n")
    if r.returncode == 3:
        # DEGRADED, NOT FAILED (2026-09-23). Exit 3 is a service saying "I am
        # installed and healthy but could not do my work this cycle" — the
        # choir-dates rider when YouTube will not answer, for one. Measured on
        # 2026-09-22/23: that single rider's exit 1 made EVERY services-sync
        # cycle read loop_run_fail for over eight hours while the photo
        # server, the tax archive, the voice road and the sovereign stack
        # were all fine. A fleet witness that is always red is no witness.
        # The degraded service is named on the summary line the event log
        # keeps; its own witness (harvest-health) owns the incident.
        tail = [ln for ln in out.strip().splitlines() if ln.strip()][-2:]
        why = " | ".join(tail) if tail else "(no output)"
        print(f"services-sync: {svc.get('name')} DEGRADED :: {why}", file=sys.stderr)
        degraded.append(f"{svc.get('name')} ({why[:140]})")
    elif r.returncode != 0:
        tail = [ln for ln in out.strip().splitlines() if ln.strip()][-3:]
        why = " | ".join(tail) if tail else "(no output)"
        print(f"services-sync: {svc.get('name')} exit={r.returncode} :: {why}", file=sys.stderr)
        failed.append(f"{svc.get('name')} (exit {r.returncode}: {why[:180]})")
if failed:
    print(f"services-sync: FAILED: {'; '.join(failed)}", file=sys.stderr)
    # ALSO to stdout: the loop runner records the last stdout line in its event
    # detail, which is how six failures logged the service name and never the
    # cause. Now the cause rides the channel that is actually kept.
    print(f"services-sync: FAILED: {'; '.join(failed)}")
    sys.exit(1)
if degraded:
    # Green for the fleet, loud about the one that could not work today.
    print(f"services-sync: all services synced; DEGRADED: {'; '.join(degraded)}")
    sys.exit(0)
print("services-sync: all services synced")
EOF
