#!/bin/sh
# research-day-scan -- the Monday scan that feeds the Research Day (DR-2083).
# Rides the ALREADY-ARMED services-sync clock (the nas-heartbeat pattern): this
# script is run once per cycle by the installer loop and exits. No daemon and no
# schedule of its own. On every cycle but one a week it reads one small file,
# writes its ledger and leaves. On Monday it makes one bounded pass.
#
# It starts by record (services.json, enabled) and stops by record. There is no
# switch for a person to turn. Its brakes are the budget and the lock inside
# research-day-scan.py, proven in test_research_day_scan.py.
#
# NOT YET PROVEN ON THE BOX (P66). It counts as working only when a real cycle
# leaves /volume1/PoeTech/research-day-scan/last-run.json and a real Monday pass
# leaves its row for the app. Until then this is built, not working.
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
HOME_DIR="${RESEARCH_DAY_SCAN_HOME:-/volume1/PoeTech/research-day-scan}"
SECRETS="${SUPABASE_SECRETS:-/volume1/PoeTech/secrets/supabase.json}"

if [ ! -d "$REPO" ]; then
  echo "research-day-scan: repo absent at $REPO - the services-sync clock has not pulled it onto this box"
  exit 0
fi
mkdir -p "$HOME_DIR" 2>/dev/null || true

# `timeout` is the outer wall: twice the pass's own clock, so the pass's own
# budget always ends it first and this line only ever ends a hung interpreter.
if POETECH_REPO="$REPO" RESEARCH_DAY_SCAN_HOME="$HOME_DIR" SUPABASE_SECRETS="$SECRETS" \
   timeout 480 python3 "$REPO/infra/nas-loops/research-day-scan.py"; then
  exit 0
fi
echo "research-day-scan: research-day-scan.py FAILED - its own output is above in this cycle's log"
exit 1
