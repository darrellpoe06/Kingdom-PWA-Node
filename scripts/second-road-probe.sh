# shellcheck shell=bash
# =============================================================================
# second-road-probe.sh -- SOURCED by site-health.yml's probe step (DR-1857)
# =============================================================================
# 2026-12-08/09: the Funnel was dark for eleven hours and the site witness wrote
# "nobody can sign in" on every run, while the served app carried a second road
# (the Cloudflare Tunnel, DR-1653, armed 2026-11-25) that no witness had ever
# asked. A verdict about one road was read as a verdict about the family.
#
# Reads:  SB_ALT (the fallback origin found in the served bundle, or empty),
#         SB_SOV (what the first road answered), SB_ANON, note(), add_fail().
# Sets:   SB_ALT_CODE, SB_ALT_OK (true | false | unmeasured), SB_FAILS_OVER.
# Asked the way the app asks: a GET for liveness and the POST sign-in uses.
# The failover list is app/src/lib/sb-failover.js FAILOVER_STATUSES, plus 000
# (no answer: the app's network-error arm). A test holds the two equal.
SB_ALT_CODE=""; SB_ALT_OK="unmeasured"; SB_FAILS_OVER="false"; SB_ALT_POST=""
if [ -n "${SB_ALT:-}" ]; then
  SB_ALT_CODE=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "$SB_ALT/auth/v1/health" 2>/dev/null) || SB_ALT_CODE="000"
  case "${SB_ALT_CODE:-000}" in
    200|401) : ;;
    *) sleep 5; SB_ALT_CODE=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "$SB_ALT/auth/v1/health" 2>/dev/null) || SB_ALT_CODE="000" ;;
  esac
  SB_ALT_POST=$(curl -sS --max-time 25 -X POST \
    -H "apikey: ${SB_ANON:-}" -H 'Content-Type: application/json' \
    -d '{"email":"site-health-probe@poetech.invalid","password":"not-a-real-password"}' \
    "$SB_ALT/auth/v1/token?grant_type=password" 2>/dev/null || echo "")
  case "${SB_ALT_CODE:-000}" in
    200|401) if [ -n "$SB_ALT_POST" ]; then SB_ALT_OK="true"; else SB_ALT_OK="false"; fi ;;
    *) SB_ALT_OK="false" ;;
  esac
  note "- \`GET ${SB_ALT#https://}/auth/v1/health\` (second road, the tunnel) -> **${SB_ALT_CODE:-000}** · POST sign-in -> **${#SB_ALT_POST} bytes** · carries sign-in: **${SB_ALT_OK}**"
else
  note "- second road: **none in the served build** (no fallback origin found in the bundle)"
fi
case "${SB_SOV:-000}" in
  000|502|503|504|520|521|522|523|524|525|526|527|530) if [ "$SB_ALT_OK" = "true" ]; then SB_FAILS_OVER="true"; fi ;;
esac
if [ "$SB_FAILS_OVER" = "true" ] && [ "${LIVE_SB:-unknown}" != "false" ]; then
  add_fail "THE FIRST ROAD IS DARK, SIGN-IN RIDES THE SECOND — poetech.us/sb answered HTTP ${SB_SOV:-000} (the Funnel), and the tunnel road ${SB_ALT#https://} answered ${SB_ALT_CODE} with a real sign-in body, so the family can sign in and read data. What the second road does NOT carry: realtime, photos, cameras and the phone bell still ride the Funnel"
fi
