#!/bin/sh
# install.sh -- idempotent, self-running installer for the roads router
# (DR-1863; DR-0236: nothing waits for a hand -- the NAS installs this ITSELF
# via services-sync, merge to main IS the deploy).
#
# One loopback door (127.0.0.1:8806) that routes by path prefix to the same
# loopback services the Funnel mounts, so the Cloudflare Tunnel (DR-1653) can
# carry every road with ONE hostname. Stdlib only: no venv, no pip, no secret.
# It mounts NOTHING on the Funnel and asks tailscale nothing: this door exists
# for the day the Funnel is dark. Safe to run every cycle.
set -e

REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
SRC="$REPO/infra/nas-roads"
UNIT=/etc/systemd/system/poetech-roads.service
HOME_DIR=/volume1/PoeTech/roads
STAMP="$HOME_DIR/.code.sha"

# ONE FUNCTION, CALLED ON EVERY PATH (THE-WAY-A-SERVICE-COMES-HOME, step 4):
# the unit, the code sha and the restart. A running process reads its source
# once, so a changed file with no restart is new code on disk and old code
# answering; restart when the code or the unit changed, start when dead.
server_follows_code() {
  mkdir -p "$HOME_DIR"
  NEED_RESTART=0
  if [ ! -f "$UNIT" ] || ! cmp -s "$SRC/poetech-roads.service" "$UNIT"; then
    cat "$SRC/poetech-roads.service" > "$UNIT"
    systemctl daemon-reload
    NEED_RESTART=1
    echo "  unit installed (new, or its contents changed)"
  fi
  systemctl enable poetech-roads >/dev/null 2>&1 || true
  CODE_SHA="$(sha256sum "$SRC/roads_router.py" 2>/dev/null | cut -d' ' -f1)"
  if [ -z "$CODE_SHA" ]; then
    NEED_RESTART=1
    echo "  cannot checksum roads_router.py -- restarting rather than assume"
  elif [ ! -f "$STAMP" ] || [ "$CODE_SHA" != "$(cat "$STAMP" 2>/dev/null)" ]; then
    NEED_RESTART=1
    echo "  roads_router.py changed since the running process started"
  fi
  [ "${FORCE_RESTART:-0}" = "1" ] && NEED_RESTART=1
  if ! systemctl is-active --quiet poetech-roads; then
    systemctl restart poetech-roads
    echo "  started poetech-roads (it was not running)"
  elif [ "$NEED_RESTART" = "1" ]; then
    systemctl restart poetech-roads
    echo "  RESTARTED poetech-roads onto the newly installed code"
  else
    echo "  poetech-roads already running the installed code"
  fi
  [ -n "$CODE_SHA" ] && printf '%s' "$CODE_SHA" > "$STAMP"
  return 0
}

echo "== roads install: systemd unit =="
server_follows_code

echo "== roads install: proving it answers =="
sleep 1
H="$(curl -sS --max-time 8 http://127.0.0.1:8806/health 2>/dev/null || true)"
if ! printf '%s' "$H" | grep -q '"ok": *true'; then
  # A process that is active but not answering is restarted ONCE, by the same
  # function, then asked again; a second silence fails the run loudly.
  echo "  the door did not answer (${H:-nothing}); restarting it once"
  FORCE_RESTART=1
  server_follows_code
  sleep 2
  H="$(curl -sS --max-time 8 http://127.0.0.1:8806/health 2>/dev/null || true)"
fi
if printf '%s' "$H" | grep -q '"ok": *true'; then
  echo "  roads router is up on 127.0.0.1:8806"
else
  echo "  ROADS ROUTER IS NOT ANSWERING: ${H:-no answer on /health}" >&2
  exit 1
fi

# THROUGH THE DOOR, not only at it: one road end to end, the database
# gateway's own open health. A door that answers /healthz and forwards nothing
# is the built-correct-never-connected class this house keeps paying for.
C="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:8806/sb/auth/v1/health 2>/dev/null || echo 000)"
D="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:8800/auth/v1/health 2>/dev/null || echo 000)"
echo "  /sb/auth/v1/health through the door: $C (the gateway asked directly: $D)"
if [ "$C" != "$D" ]; then
  echo "  THE DOOR AND THE GATEWAY DISAGREE: $C through the door, $D direct" >&2
  exit 1
fi
echo "== roads install: done (the tunnel hostname that points here is set in the Cloudflare dashboard, DR-1863) =="
