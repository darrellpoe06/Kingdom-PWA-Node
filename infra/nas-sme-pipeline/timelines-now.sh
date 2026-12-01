#!/bin/bash
# =============================================================================
# timelines-now.sh -- give named videos their caption TIMELINES now, from the NAS (DR-1712)
# =============================================================================
# Darrell 2026-11-30: "Why no timestamps?" / "Keep all timelines so we can always
# sync up" / "We don't need Tailscale!!! Ssh.... cli!!!" The runner road into the
# NAS needs a tailnet key that expires; Darrell's own SSH does not. He runs ONE
# line from his desktop; the NAS fetches this script from the branch named and
# runs the transcript loader of that same branch for the videos named:
#
#   ssh dpoe@192.168.1.26 "cd /volume1/PoeTech/repos/Kingdom-PWA-Node; git fetch -q origin <branch>; git show FETCH_HEAD:infra/nas-sme-pipeline/timelines-now.sh | bash -s -- <id,id,...> <branch>"
#
# WHERE IT WRITES. The HOSTED copy (the secrets file /volume1/PoeTech/secrets/
# supabase.json names it), where a session reads the timed captions to cite each
# quote to its second. The sovereign database the app reads is refilled by the
# transcript trickle on its own clock (load-transcripts.py, DR-1712), so this
# never doubles the YouTube calls against the same rows.
#
# SAFE BY CONSTRUCTION. It runs load-transcripts.py WITHOUT --refetch: a video
# whose words are stored gets only its timeline (a failed refill writes nothing,
# the words stay), a video with no words gets its words and timeline. The copy
# sits in the pipeline folder so it shares the trickle's single-flight lock and
# its IP-block backoff; it is removed on exit. Brakes: --max 30, 15-40 s between
# fetches (inside the measured ~180/day residential ceiling).
# =============================================================================
set -euo pipefail

IDS="${1:?usage: timelines-now.sh <video-id,video-id,...> [branch]}"
BRANCH="${2:-main}"
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
SECRETS="${HOSTED_SECRETS:-/volume1/PoeTech/secrets/supabase.json}"
PIPE="$REPO/infra/nas-sme-pipeline"
PY="${PYTHON:-python3}"

case "$IDS" in *[!A-Za-z0-9_,-]*) echo "Refusing ids '$IDS': YouTube ids and commas only." >&2; exit 1 ;; esac
case "$BRANCH" in *[!A-Za-z0-9_./-]*) echo "Refusing branch '$BRANCH'." >&2; exit 1 ;; esac
N=$(printf '%s' "$IDS" | tr ',' '\n' | grep -c .)
[ "$N" -le 30 ] || { echo "Refusing $N ids: at most 30 per run (budget brake)." >&2; exit 1; }
[ -f "$SECRETS" ] || { echo "No hosted secrets file at $SECRETS." >&2; exit 1; }

TMP="$PIPE/.timelines-now-$$.py"
trap 'rm -f "$TMP"' EXIT
cd "$REPO"
git fetch -q origin "$BRANCH"
git show FETCH_HEAD:infra/nas-sme-pipeline/load-transcripts.py > "$TMP"

SUPABASE_URL=$("$PY" -c 'import json,sys; print(json.load(open(sys.argv[1]))["url"])' "$SECRETS")
SUPABASE_SERVICE_KEY=$("$PY" -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d.get("service_key") or d.get("service_role_key") or "")' "$SECRETS")
[ -n "$SUPABASE_URL" ] && [ -n "$SUPABASE_SERVICE_KEY" ] || { echo "The hosted secrets file lacks url or service key." >&2; exit 1; }
export SUPABASE_URL SUPABASE_SERVICE_KEY
export PYTHONPATH="$PIPE/.vendor:/var/services/homes/dpoe/.local/lib/python3.8/site-packages${PYTHONPATH:+:$PYTHONPATH}"

echo "timelines-now: $N video(s) from branch $BRANCH -> the hosted copy"
cd "$PIPE"
"$PY" "$TMP" --ids "$IDS" --max 30 --sleep-min "${SLEEP_MIN:-15}" --sleep-max "${SLEEP_MAX:-40}"
