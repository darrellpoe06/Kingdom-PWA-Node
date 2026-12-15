#!/bin/sh
# house-devices -- the house says which of its machines it can still reach.
# Rides the ALREADY-ARMED services-sync clock (the nas-heartbeat pattern): this
# script is run once per cycle by the installer loop and exits. No daemon and no
# schedule of its own. One local question to this box's own tailscaled, two
# short probes, at most four bells. It restarts nothing and changes nothing on
# any other machine.
#
# NOT YET PROVEN ON THE BOX (P66). It counts as working only when a real cycle
# leaves /volume1/PoeTech/house-devices/last-run.json and a real bell reaches a
# phone. Until then this is built, not working.
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
HOME_DIR="${HOUSE_DEVICES_HOME:-/volume1/PoeTech/house-devices}"

if [ ! -d "$REPO" ]; then
  echo "house-devices: repo absent at $REPO - the services-sync clock has not pulled it onto this box"
  exit 0
fi
mkdir -p "$HOME_DIR" 2>/dev/null || true

# The clock guard (DR-1892): keep its two systemd units installed and its timer
# running, so a DSM update that wipes /etc/crontab cannot stop this very cycle
# for a week again. Copy only on a difference; say so plainly when it cannot.
UNITS="${CLOCK_GUARD_UNITS:-/etc/systemd/system}"
if [ -d "$UNITS" ] && command -v systemctl >/dev/null 2>&1; then
  SUDO=""; [ "$(id -u)" != "0" ] && SUDO="sudo -n"
  changed=0
  for u in poetech-clock-guard.service poetech-clock-guard.timer; do
    cmp -s "$REPO/infra/nas-loops/$u" "$UNITS/$u" && continue
    $SUDO cp "$REPO/infra/nas-loops/$u" "$UNITS/$u" && changed=1
  done
  [ "$changed" = 1 ] && $SUDO systemctl daemon-reload
  if ! systemctl is-active poetech-clock-guard.timer >/dev/null 2>&1; then
    $SUDO systemctl enable poetech-clock-guard.timer >/dev/null 2>&1
    $SUDO systemctl start poetech-clock-guard.timer
  fi
  if ! systemctl is-active poetech-clock-guard.timer >/dev/null 2>&1; then
    echo "house-devices: the clock guard timer is NOT running - a wiped clock would stay wiped"
    GUARD_DOWN=1
  fi
fi
if HOUSE_DEVICES_HOME="$HOME_DIR" timeout 90 python3 "$REPO/infra/nas-loops/house-devices.py"; then
  [ "${GUARD_DOWN:-0}" = 1 ] && exit 1
  exit 0
fi
echo "house-devices: house-devices.py FAILED - its own output is above in this cycle's log"
exit 1
