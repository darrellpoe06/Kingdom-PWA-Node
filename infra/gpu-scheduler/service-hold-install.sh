#!/bin/sh
# service-hold -- the house reads the church's calendar and keeps its own work off
# the church's computers for every service (DR-2633). Rides the ALREADY-ARMED
# services-sync clock, every 15 minutes: one read, one small file, and out. No AI,
# no runner, no schedule of its own. A calendar it cannot read holds.
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
timeout 60 python3 "$REPO/infra/gpu-scheduler/service_hold.py"; HELD=$?
# And the main thing (DR-2653): can the house see a stream going out, right now? Every road asks this for itself, all
# the time it works. This line only proves, every 15 minutes, that the two looks still work.
timeout 60 python3 "$REPO/infra/gpu-scheduler/live_eye.py"; SEES=$?
[ "$HELD" = 0 ] && [ "$SEES" = 0 ]
