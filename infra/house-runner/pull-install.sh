#!/bin/sh
# house-runner-pull -- the NAS registers its own runners and arms the lane (DR-1810).
# Rides the ALREADY-ARMED services-sync clock (the learn-thumbs-pull pattern):
# run once per 15-minute cycle, stamp-gated to one pass every 15 minutes while
# the lane is not yet armed and one a day after. The NAS starts the road
# (DR-1360); nothing outside the house reaches in.
#
# BRAKES (DR-0248, deterministic class: budget + lock).
#   budget  the stamp below, written BEFORE the pass; 30 s on every API call,
#           300 s on the installer, `timeout 420` around the pass, under the
#           480 s services-sync rider ceiling; one proof asked per 6 hours.
#   lock    a lockdir in the pass's home.
#   stop    services.json "enabled": false (a PR); delete the CI_RUNS_ON
#           variable to return every job to GitHub's runners.
# No GitHub token is a named quiet no-op (exit 0).
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
HOME_DIR="${HOUSE_RUNNER_DIR:-/volume1/PoeTech/house-runner}"
STAMP="$HOME_DIR/.last-pass"
LOCK="$HOME_DIR/.lock"
EVERY_SECONDS=840
grep -q '"what": "done"' "$HOME_DIR/last-run.json" 2>/dev/null && EVERY_SECONDS=86400

mkdir -p "$HOME_DIR" || { echo "house-runner-pull: cannot make $HOME_DIR" >&2; exit 1; }
now=$(date +%s)
last=0
[ -f "$STAMP" ] && last=$(cat "$STAMP" 2>/dev/null || echo 0)
case "$last" in ''|*[!0-9]*) last=0 ;; esac
if [ $((now - last)) -lt "$EVERY_SECONDS" ]; then
  echo "house-runner-pull: passed $(( (now - last) / 60 )) min ago; nothing to do this cycle"
  exit 0
fi
if ! mkdir "$LOCK" 2>/dev/null; then
  echo "house-runner-pull: a pass is already running; skipped"
  exit 0
fi
trap 'rmdir "$LOCK" 2>/dev/null' EXIT INT TERM
echo "$now" > "$STAMP"

PATH=/usr/local/bin:/opt/bin:/usr/bin:/bin:$PATH; export PATH
if command -v timeout >/dev/null 2>&1; then
  timeout 420 python3 "$REPO/infra/house-runner/house_runner_pull.py"
else
  python3 "$REPO/infra/house-runner/house_runner_pull.py"
fi
