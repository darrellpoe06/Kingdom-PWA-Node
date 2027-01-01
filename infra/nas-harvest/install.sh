#!/bin/sh
# harvest -- the house reads its own services (DR-2650), riding the ALREADY-ARMED services-sync clock: once per 15-minute cycle, then it ends.
# Nothing outside is asked and no AI is used. Stop: services.json "enabled": false.
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
PATH=/usr/local/bin:/opt/bin:/usr/bin:/bin:$PATH; export PATH
NODE=$(command -v node 2>/dev/null || true)
[ -n "$NODE" ] || { echo "harvest: node not found on the NAS; nothing read" >&2; exit 4; }
NODE="$NODE" timeout 300 python3 "$REPO/infra/nas-harvest/harvest.py"
