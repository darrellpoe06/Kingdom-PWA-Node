#!/usr/bin/env bash
# =============================================================================
# lesson-bell-served.sh -- the bell's second road (DR-1859). Read-only.
# =============================================================================
# Run by lesson-inbox-bell.yml when the tailnet did not join. It asks the
# census the NAS takes of its own queue (served-lesson-queue.py: the Funnel,
# then the tunnel, DR-1857) with the anon key the site ships, and writes into
# the directory given (default bell) the same files lesson-builder-status.sh
# writes over the NAS road, so lesson-inbox-bell.mjs reads either road:
#   rows.txt      the WAITING rows only, tags exactly ["lesson"]
#   versions.txt  empty (gate results are not carried on this road)
#   service.json  null
#   prs.json      the lesson PRs
# A build milestone (building, gated, shipped) is not carried here, and a row
# that rang inside the census's 15-minute clock may not be named yet: the last
# line prints how many rang unnamed instead of guessing. RANG_IDS is read from
# the environment, never interpolated. Exit is the reader's own code (10-14
# all mean UNKNOWN, never zero); GITHUB_OUTPUT receives read= / count= / road=.
# =============================================================================
set -uo pipefail
OUT="${1:-bell}"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"
: > "$OUT/versions.txt"
echo null > "$OUT/service.json"
echo '[]' > "$OUT/prs.json"
KEY=$(python3 "$HERE/served-anon-key.py") || KEY=""
[ -n "$KEY" ] && echo "::add-mask::$KEY"
SOVEREIGN_ANON_KEY="$KEY" python3 "$HERE/served-lesson-queue.py" \
  --rows-out "$OUT/rows.txt" --github-output "${GITHUB_OUTPUT:-/dev/null}" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
rc=${PIPESTATUS[0]}
[ "$rc" = "0" ] || exit "$rc"
if [ -n "${GH_TOKEN:-}" ] && [ -n "${REPO:-}" ]; then
  gh pr list -R "$REPO" --state all --limit 100 --json number,url,headRefName,state \
    --jq '[.[] | select(.headRefName | startswith("claude/lesson-l"))]' > "$OUT/prs.json" 2>/dev/null \
    || echo '[]' > "$OUT/prs.json"
fi
UNNAMED=0
for id in $(printf '%s' "${RANG_IDS:-null}" | jq -r '(. // [])[]? | select(test("^[0-9a-f-]{36}$"))' 2>/dev/null); do
  grep -q "^$id|" "$OUT/rows.txt" || UNNAMED=$((UNNAMED + 1))
done
echo "rang but not named as waiting by the census: $UNNAMED (a build milestone, or newer than the census)"
exit 0
