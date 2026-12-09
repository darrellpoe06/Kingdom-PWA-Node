#!/usr/bin/env bash
# =============================================================================
# cf-tunnel-reach-probe.sh -- may the repository's Cloudflare token SEE the
# tunnel? READ-ONLY (DR-1859; the question DR-1653 left open for the roads
# beyond sign-in).
# =============================================================================
# Run by cf-roads-worker.yml's probe step. The second road (the Cloudflare
# Tunnel, DR-1653) carries one hostname, sb.poetech.us, to the database
# gateway. On 2026-12-08/09 the Funnel was dark for over twelve hours and
# cameras, photos and the phone bell had no second road, because each needs
# its own hostname on that tunnel and the tunnel is configured remotely, in
# the Cloudflare account. Whether a runner can add one, or only a person in
# the dashboard can, was never measured. This measures the READ half:
#   - the account's tunnels: name, status, how many connections each holds
#   - each tunnel's ingress: public hostname -> the service it points at
# It makes two GETs per tunnel and changes nothing. A `success: false` with
# error 10000 means the token cannot see tunnels at all, so adding a route is
# a dashboard step; a listing means the token reads them, and the edit half
# is then a one-call question for the change that needs it.
# NO SECRET IS PRINTED: the token is only ever a request header. Never fails
# the step that runs it.
# =============================================================================
set -uo pipefail
if [ -z "${CF_API_TOKEN:-}" ] || [ -z "${CF_ACCOUNT_ID:-}" ]; then
  echo "=== Cloudflare Tunnel: not asked (no token or account id here)"
  exit 0
fi
api() { curl -sS --max-time 30 -H "Authorization: Bearer $CF_API_TOKEN" "https://api.cloudflare.com/client/v4$1"; }
echo "=== Cloudflare Tunnels on the account (needs Cloudflare Tunnel:Read)"
TJ=$(api "/accounts/$CF_ACCOUNT_ID/cfd_tunnel?is_deleted=false" || echo '{}')
echo "$TJ" | jq -r '"  success: \(.success // false)  tunnels: \((.result // []) | length)",
  ((.result // [])[] | "   - \(.name)  status: \(.status // "unknown")  connections: \((.connections // []) | length)"),
  (.errors[]? | "  error: \(.code) \(.message)")' 2>/dev/null || echo "  the answer was not JSON"
for TID in $(echo "$TJ" | jq -r '(.result // [])[].id' 2>/dev/null); do
  echo "=== ingress of one tunnel (hostname -> service)"
  api "/accounts/$CF_ACCOUNT_ID/cfd_tunnel/$TID/configurations" \
    | jq -r '"  success: \(.success // false)",
      ((.result.config.ingress // [])[] | "   - \(.hostname // "(catch-all)") -> \(.service // "?")"),
      (.errors[]? | "  error: \(.code) \(.message)")' 2>/dev/null || echo "  the answer was not JSON"
done
exit 0
