#!/usr/bin/env bash
# Run a command on the NAS's own Python (3.8.15) from whichever registry will give it.
# One registry refused the image on 2026-12-24 ("Data limit exceeded") and held every merge (DR-2331).
# Usage: bash scripts/nas-py38.sh '<shell command>'   (runs at the repository root)
set -euo pipefail
name="nas-py38:local"
DOCKER="$(command -v docker || true)"; [ -n "$DOCKER" ] || { echo "nas-py38: no docker here"; exit 1; }
if ! "$DOCKER" image inspect "$name" >/dev/null 2>&1; then
  got=""
  for from in mirror.gcr.io/library public.ecr.aws/docker/library docker.io/library; do
    if timeout 120 "$DOCKER" pull -q "$from/python:3.8.15-slim"; then "$DOCKER" tag "$from/python:3.8.15-slim" "$name"; got=1; break; fi
    echo "nas-py38: $from would not give the image; trying the next"
  done
  [ -n "$got" ] || { echo "nas-py38: no registry gave python:3.8.15-slim"; exit 1; }
fi
"$DOCKER" run --rm -v "$PWD:$PWD" -w "$PWD" "$name" sh -c "$1"
