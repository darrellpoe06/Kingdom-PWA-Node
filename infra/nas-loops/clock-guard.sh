#!/bin/sh
# clock-guard -- put back what a DSM package update takes away (DR-1892).
#
# Measured 2026-12-15: a Tailscale package update at 02:16 made DSM rewrite
# /etc/crontab at 02:21, which removed the services-sync clock, and restarted
# tailscaled without its network interface, so nothing on this box could dial
# a tower. Nothing on the box noticed either one.
#
# Fired by poetech-clock-guard.timer (systemd), which DSM does not rewrite.
# Deterministic, no model, no network call of its own.
#   BUDGET  the unit's TimeoutStartSec (120 s).
#   LOCK    a oneshot unit: systemd never runs two at once.
#   BRAKE   the Tailscale repair restarts a package, so it runs at most once
#           per TAILNET_REPAIR_EVERY seconds (6 hours), stamped BEFORE it acts.
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
CRONTAB="${CLOCK_GUARD_CRONTAB:-/etc/crontab}"
HOME_DIR="${CLOCK_GUARD_HOME:-/volume1/PoeTech/nas-loops}"
INSTALL_CLOCK="${CLOCK_GUARD_INSTALLER:-$REPO/infra/nas-loops/install-clock.sh}"
HAS_TAILNET="${CLOCK_GUARD_HAS_TAILNET:-ip addr show tailscale0}"
REPAIR_TAILNET="${CLOCK_GUARD_REPAIR:-/var/packages/Tailscale/target/bin/tailscale configure-host && synosystemctl restart pkgctl-Tailscale.service && sleep 20}"
EVERY="${TAILNET_REPAIR_EVERY:-21600}"
LOG="$HOME_DIR/clock-guard.log"
mkdir -p "$HOME_DIR" 2>/dev/null || true
say() { echo "$(date '+%Y-%m-%dT%H:%M:%S%z') $*" >> "$LOG"; }

if ! grep -q "run.mjs --loop=services-sync" "$CRONTAB" 2>/dev/null; then
  if sh "$INSTALL_CLOCK" >/dev/null 2>&1; then say "clock was missing; restored"
  else say "clock was missing; install-clock.sh FAILED"; fi
fi

if ! sh -c "$HAS_TAILNET" >/dev/null 2>&1; then
  STAMP="$HOME_DIR/tailnet-guard.stamp"
  NOW=$(date +%s); LAST=$(cat "$STAMP" 2>/dev/null || echo 0)
  if [ $((NOW - LAST)) -ge "$EVERY" ]; then
    echo "$NOW" > "$STAMP"
    sh -c "$REPAIR_TAILNET" >/dev/null 2>&1
    if sh -c "$HAS_TAILNET" >/dev/null 2>&1; then say "tailscale0 was missing; restored"
    else say "tailscale0 was missing; STILL MISSING after the repair"; fi
  fi
fi
exit 0
