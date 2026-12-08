#!/bin/bash
# house-runner -- GitHub Actions runners on a house machine that has Docker (DR-1805).
#
#   install.sh up <registration-token> [count]   register and start [count] runners (default 4)
#   install.sh start                             start the runners already registered
#   install.sh stop                              stop them (jobs then wait; unset CI_RUNS_ON to fall back)
#   install.sh status                            list them
#
# The token is used once, in a container that exits; it is never stored and
# the long-running runners never see it. Each runner lives in its own
# directory, mounted at the SAME path inside its container, so the job
# containers and service containers the gate starts see the same files.
set -euo pipefail

REPO_URL="https://github.com/darrellpoe06/Kingdom-PWA-Node"
IMAGE="${HOUSE_RUNNER_IMAGE:-ghcr.io/actions/actions-runner:latest}"
BASE="${HOUSE_RUNNER_DIR:-/volume1/PoeTech/house-runner}"
LABEL="${HOUSE_RUNNER_LABEL:-house}"
NAME="house-runner"

names() { docker ps -a --filter "name=^${NAME}-[0-9]+$" --format '{{.Names}}' | sort; }

run_in() { # run_in <dir> <docker-run-flags...> -- <command>
  local dir="$1"; shift
  local flags=()
  while [ "$1" != "--" ]; do flags+=("$1"); shift; done
  shift
  docker run "${flags[@]}" --user root -e RUNNER_ALLOW_RUNASROOT=1 \
    -v /var/run/docker.sock:/var/run/docker.sock -v "$dir:$dir" -w "$dir" \
    "$IMAGE" bash -c "$1"
}

case "${1:-}" in
  up)
    token="${2:?give the registration token from Settings > Actions > Runners}"
    count="${3:-4}"
    for i in $(seq 1 "$count"); do
      dir="$BASE/$i"
      mkdir -p "$dir"
      if [ ! -f "$dir/.runner" ]; then
        run_in "$dir" --rm -e "REG_TOKEN=$token" -- \
          "cp -a /home/runner/. . && ./config.sh --unattended --replace --url $REPO_URL \
             --token \"\$REG_TOKEN\" --name $NAME-$i --labels $LABEL --work _work"
      fi
      docker rm -f "$NAME-$i" >/dev/null 2>&1 || true
      run_in "$dir" -d --name "$NAME-$i" --restart unless-stopped -- "./run.sh"
    done
    names
    ;;
  start) names | xargs -r docker start ;;
  stop) names | xargs -r docker stop ;;
  status) docker ps -a --filter "name=^${NAME}-[0-9]+$" --format '{{.Names}}\t{{.Status}}' ;;
  *) sed -n 2,8p "$0"; exit 2 ;;
esac
