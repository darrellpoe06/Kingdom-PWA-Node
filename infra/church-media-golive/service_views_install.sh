#!/bin/sh
# service-views -- every service shows how many people watched it (DR-2446), on the
# services-sync clock beside stream-length. The budget is in service_views_sync.py; the
# lock and the outer timeout are the nas-loops runner's (DR-0248). Most cycles are two
# reads of the database and nothing else. yt-dlp is the NAS's own (DR-0723).
set -e

REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
DIR="$REPO/infra/church-media-golive"
mkdir -p "$DIR/state"

YTDLP_HOME="${YTDLP_HOME:-/volume1/PoeTech/yt-dlp}"
if ! sh "$REPO/infra/nas-yt-dlp/install.sh"; then
  echo "service-views: the NAS yt-dlp is not ready (reason above); nothing read this cycle" >&2
  exit 1
fi
PATH="$YTDLP_HOME:$DIR/state:$PATH"
export PATH YTDLP_HOME
echo "service-views: yt-dlp is $(command -v yt-dlp 2>/dev/null || echo none)"

python3 "$DIR/service_views_sync.py" --commit --chunk 20 --time-budget 150
