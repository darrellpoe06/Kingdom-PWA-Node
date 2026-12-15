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
if HOUSE_DEVICES_HOME="$HOME_DIR" timeout 90 python3 "$REPO/infra/nas-loops/house-devices.py"; then
  exit 0
fi
echo "house-devices: house-devices.py FAILED - its own output is above in this cycle's log"
exit 1
