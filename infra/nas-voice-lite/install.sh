#!/bin/sh
# install.sh -- idempotent, self-running installer for the NAS's own REAL-AUDIO
# reading voice (Piper on CPU), the /voice-lite road (DR-0627, the reader's
# background playback; the /taxes + /voice pattern).
#
# WHAT THIS CLOSES. Darrell 2026-09-24, Android phone, lesson reading: "Why
# doesn't the player remain playing in the background when I switch between
# apps?!!? Fix it." With the GPU studio dark, the reader fell back to the
# phone's Web Speech engine, which Android stops when the app leaves the
# screen. A real audio clip keeps playing like music. This puts a voice that is
# always AUDIO on the NAS itself, so the reader has one even when the GPU is off.
#
# PROVE, NEVER ASSUME (DR-0076). Nothing is mounted on the Funnel until:
#   1. the piper binary runs on THIS box (glibc / arch are real risks),
#   2. it synthesizes a real sentence into a non-empty WAV here,
#   3. the server answers /health 200 on 127.0.0.1.
# A cycle that fails any step says which, mounts nothing, and exits 0 so
# services-sync keeps running; the next cycle tries again.
#
# Brakes: request-driven server (no timers); MAX_INFLIGHT / MAX_CHARS /
# SYNTH_TIMEOUT / cache cap live in voice_lite_server.py. This installer only
# downloads when a file is missing (~26 MB piper + ~2 x 63 MB voices, once).
# RECORDED-STATE: infra/nas-transport/RECORDED-STATE.md (the /voice-lite row).
set -e

REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
SRC="$REPO/infra/nas-voice-lite"
HOME_DIR=/volume1/PoeTech/voice-lite
TOKEN_FILE=/volume1/PoeTech/secrets/chat-bridge-token.txt
UNIT=/etc/systemd/system/poetech-voice-lite.service
PORT=8772
PIPER_TAG=2023.11.14-2
VOICE_BASE=https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US

echo "== voice-lite install: token =="
if [ ! -s "$TOKEN_FILE" ]; then
  echo "  $TOKEN_FILE is missing -- the server refuses to start an unlocked door. Nothing done."
  exit 0
fi
command -v curl >/dev/null 2>&1 || { echo "  curl missing -- cannot download or verify; nothing done"; exit 0; }

# ONE FUNCTION, CALLED ON EVERY PATH (THE-WAY-A-SERVICE-COMES-HOME, step 4;
# 2026-10-20, the audit of the services born before the Way). This block sat
# after the piper and voice downloads, each of which exits 0 on failure, so a
# box still downloading left the OLD server serving and the new code's reason
# (/health 503 "piper or its voices are not on this box yet") unread. It now
# runs once before the first download and once more at the end. No-op when
# the unit and the code are already the ones running.
server_follows_code() {
  PY="$(command -v python3 || true)"
  [ -n "$PY" ] || { echo "  python3 not found -- the server cannot run"; return 0; }
  TMPU="$(mktemp)"
  sed -e "s|@PYTHON@|$PY|" -e "s|@SRC@|$SRC|" -e "s|@HOME@|$HOME_DIR|" -e "s|@PORT@|$PORT|" \
      "$SRC/poetech-voice-lite.service" > "$TMPU"
  NEED_RESTART=0
  if [ ! -f "$UNIT" ] || ! cmp -s "$TMPU" "$UNIT"; then
    cp "$TMPU" "$UNIT"
    systemctl daemon-reload
    NEED_RESTART=1
    echo "  unit written"
  fi
  rm -f "$TMPU"
  # THE RUNNING PROCESS MUST FOLLOW THE CODE (2026-10-07). The service restarted
  # only when its UNIT changed, so a merge that changed voice_lite_server.py
  # (the pace, DR-0769) left the OLD process serving with the new file on disk.
  CODE_SHA="$(sha256sum < "$SRC/voice_lite_server.py" | cut -c1-16)"
  STAMP="$HOME_DIR/.code.sha"
  if [ "$(cat "$STAMP" 2>/dev/null)" != "$CODE_SHA" ]; then
    NEED_RESTART=1
    echo "  server code changed ($CODE_SHA) -- restarting so the running process follows the code"
  fi
  systemctl enable poetech-voice-lite >/dev/null 2>&1 || true
  if [ "$NEED_RESTART" = "1" ]; then
    systemctl restart poetech-voice-lite && echo "$CODE_SHA" > "$STAMP"
  else
    systemctl is-active --quiet poetech-voice-lite || systemctl restart poetech-voice-lite || true
  fi
  return 0
}

echo "== voice-lite install: systemd unit, before anything that can stop this install =="
mkdir -p "$HOME_DIR"
server_follows_code


mkdir -p "$HOME_DIR/voices" "$HOME_DIR/cache"

echo "== voice-lite install: piper binary =="
if [ ! -x "$HOME_DIR/piper/piper" ]; then
  case "$(uname -m)" in
    x86_64|amd64) ARCH=x86_64 ;;
    aarch64|arm64) ARCH=aarch64 ;;
    armv7l) ARCH=armv7l ;;
    *) echo "  unsupported CPU $(uname -m) -- nothing mounted"; exit 0 ;;
  esac
  TGZ="$HOME_DIR/piper_$ARCH.tar.gz"
  curl -fsSL -m 200 -o "$TGZ" "https://github.com/rhasspy/piper/releases/download/$PIPER_TAG/piper_linux_$ARCH.tar.gz" \
    || { echo "  download FAILED -- nothing mounted"; rm -f "$TGZ"; exit 0; }
  tar xzf "$TGZ" -C "$HOME_DIR" && rm -f "$TGZ"
  echo "  installed piper $PIPER_TAG ($ARCH)"
  # ONE large download per cycle, so this installer (registered LAST) can
  # never eat the services-sync cycle ceiling. The voices come next cycle.
  echo "  voices download on the next cycle -- nothing mounted yet"
  exit 0
else
  echo "  piper already installed"
fi

echo "== voice-lite install: voices (at most one large file per cycle) =="
BIG_DONE=0
for V in ryan amy john norman bryce kristin; do
  NAME="en_US-$V-medium"
  for EXT in onnx.json onnx; do
    F="$HOME_DIR/voices/$NAME.$EXT"
    [ -s "$F" ] && continue
    if [ "$EXT" = "onnx" ] && [ "$BIG_DONE" = "1" ]; then
      echo "  $NAME.onnx waits for the next cycle"
      continue
    fi
    curl -fsSL -m 200 -o "$F.part" "$VOICE_BASE/$V/medium/$NAME.$EXT" \
      && mv "$F.part" "$F" && echo "  downloaded $NAME.$EXT" \
      || { rm -f "$F.part"; echo "  download of $NAME.$EXT FAILED (retried next cycle)"; }
    [ "$EXT" = "onnx" ] && BIG_DONE=1
  done
done
if [ ! -s "$HOME_DIR/voices/en_US-ryan-medium.onnx" ]; then
  echo "  the first voice is not on disk yet -- nothing mounted"
  exit 0
fi

echo "== voice-lite install: prove piper speaks on THIS box =="
PROBE_WAV="$HOME_DIR/cache/.install-probe.wav"
rm -f "$PROBE_WAV"
START=$(date +%s)
if echo "In the beginning was the Word." | "$HOME_DIR/piper/piper" --model "$HOME_DIR/voices/en_US-ryan-medium.onnx" --output_file "$PROBE_WAV" >/dev/null 2>&1 \
   && [ -s "$PROBE_WAV" ]; then
  echo "  piper synthesized $(wc -c < "$PROBE_WAV") bytes in $(( $(date +%s) - START ))s"
else
  echo "  piper did NOT produce audio on this box -- nothing mounted (check glibc / arch)"
  exit 0
fi

echo "== voice-lite install: ffmpeg, for lighter clips (Opus, DR-0747) =="
# A Piper clip is PCM WAV at 44,100 bytes a second; the same words in Opus at
# 24 kbit/s are a fourteenth of that. The server encodes with any ffmpeg on
# this box whose encoders include libopus; none found, a static build is
# fetched once (one large download per cycle, like the voices). ffmpeg is
# never a condition of mounting: without it the voice is WAV as before.
FF=""
for c in "$HOME_DIR/ffmpeg/ffmpeg" "$(command -v ffmpeg 2>/dev/null || true)" /usr/bin/ffmpeg /usr/local/bin/ffmpeg /var/packages/ffmpeg7/target/bin/ffmpeg /var/packages/ffmpeg6/target/bin/ffmpeg /var/packages/VideoStation/target/bin/ffmpeg; do
  if [ -n "$c" ] && [ -x "$c" ] && "$c" -hide_banner -encoders 2>/dev/null | grep -q libopus; then FF="$c"; break; fi
done
if [ -z "$FF" ]; then
  case "$(uname -m)" in
    x86_64|amd64) FFARCH=amd64 ;;
    aarch64|arm64) FFARCH=arm64 ;;
    armv7l) FFARCH=armhf ;;
    *) FFARCH="" ;;
  esac
  if [ -z "$FFARCH" ]; then
    echo "  no ffmpeg with libopus and no static build for $(uname -m); clips stay WAV"
  elif [ "$BIG_DONE" = "1" ]; then
    echo "  ffmpeg waits for the next cycle (one large download per cycle); clips stay WAV until then"
  else
    TXZ="$HOME_DIR/ffmpeg-static.tar.xz"
    if curl -fsSL -m 300 -o "$TXZ" "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-$FFARCH-static.tar.xz" \
       && mkdir -p "$HOME_DIR/ffmpeg" && tar xJf "$TXZ" -C "$HOME_DIR/ffmpeg" --strip-components=1; then
      rm -f "$TXZ"
      BIG_DONE=1
      echo "  downloaded static ffmpeg ($FFARCH)"
      if "$HOME_DIR/ffmpeg/ffmpeg" -hide_banner -encoders 2>/dev/null | grep -q libopus; then FF="$HOME_DIR/ffmpeg/ffmpeg"; else echo "  the static ffmpeg does not run here or lacks libopus; clips stay WAV"; fi
    else
      rm -f "$TXZ"
      echo "  ffmpeg download FAILED (retried next cycle); clips stay WAV"
    fi
  fi
fi
if [ -n "$FF" ]; then
  PROBE_OPUS="$HOME_DIR/cache/.install-probe.opus"
  rm -f "$PROBE_OPUS"
  if "$FF" -y -loglevel error -i "$PROBE_WAV" -ac 1 -c:a libopus -b:a 24k -vbr on -application audio -f ogg "$PROBE_OPUS" >/dev/null 2>&1 && [ -s "$PROBE_OPUS" ]; then
    echo "  $FF encodes Opus on this box: $(wc -c < "$PROBE_WAV") bytes WAV -> $(wc -c < "$PROBE_OPUS") bytes Opus"
  else
    echo "  $FF is present but the Opus encode FAILED; clips stay WAV"
    FF=""
  fi
fi

echo "== voice-lite install: the family's voices (DR-2539) =="
# The voice maker's files, from the copy kept with us, each checked. No voice is in this repository: a voice is offered only when its file is in voices/ here.
VM=/volume1/PoeTech/voice-maker
VMB=https://github.com/darrellpoe06/Kingdom-PWA-Node/releases/download/voice-maker-zonos3-mini-1
mkdir -p "$VM/voices"
for F in SHA256SUMS zonos3-cli spk-encoder.gguf steer.gguf zac-keep2.gguf backbone-ptq.gguf; do
  [ -s "$VM/$F" ] && continue
  case "$F" in *ptq.gguf|zac*) if [ "$BIG_DONE" = "1" ]; then echo "  $F waits for the next cycle"; continue; fi; BIG_DONE=1 ;; esac
  curl -fsSL -m 280 -o "$VM/$F.part" "$VMB/$F" && mv "$VM/$F.part" "$VM/$F" && echo "  downloaded $F" || { rm -f "$VM/$F.part"; echo "  $F did not come (retried next cycle)"; }
done
chmod +x "$VM/zonos3-cli" 2>/dev/null || true
RT="$SRC/runtime-ubuntu-24.04.tgz" # Ubuntu 24.04's own C library, in the repository: the box's is older than the voice maker needs
[ -x "$VM/rt/ld-linux-x86-64.so.2" ] || { [ -s "$RT" ] && tar xzf "$RT" -C "$VM" && echo "  its own C library is beside it"; } || true
python3 "$SRC/get_voices.py" || true # from the house's own private shelf (DR-2624)
echo "  voices here: $(ls "$VM/voices" 2>/dev/null | wc -l) of 12"

echo "== voice-lite install: systemd unit, once more now the downloads have run =="
server_follows_code

echo "== voice-lite install: the server must answer before the Funnel points at it =="
sleep 2
HCODE="$(curl -s -m 8 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/health" 2>/dev/null || echo 000)"
echo "  http://127.0.0.1:$PORT/health -> $HCODE"
if [ "$HCODE" != "200" ]; then
  echo "  not answering 200 -- NOT mounting. See: journalctl -u poetech-voice-lite -n 50"
  exit 0
fi
# The server finds ffmpeg at start; a box that just gained one restarts once
# so health lists "opus" and the lighter clips begin.
if [ -n "$FF" ] && ! curl -s -m 8 "http://127.0.0.1:$PORT/health" 2>/dev/null | grep -q '"opus"'; then
  systemctl restart poetech-voice-lite
  sleep 2
  curl -s -m 8 "http://127.0.0.1:$PORT/health" 2>/dev/null | grep -q '"opus"' \
    && echo "  restarted: the server now makes Opus clips" \
    || echo "  restarted, but health still lists no opus -- see: journalctl -u poetech-voice-lite -n 50"
fi

echo "== voice-lite install: funnel path mount (guarded, additive, reversible) =="
TS="$(command -v tailscale 2>/dev/null || true)"
[ -n "$TS" ] || TS="$(ls /var/packages/Tailscale/target/bin/tailscale 2>/dev/null || true)"
if [ -n "$TS" ]; then
  if sudo -n true 2>/dev/null; then TSC="sudo -n $TS"; else TSC="$TS"; fi
  FSTAT="$($TSC funnel status 2>/dev/null || true)"
  printf '%s' "$FSTAT" | grep -q "/voice-lite" \
    && echo "  /voice-lite already mounted on the funnel" \
    || { $TSC funnel --bg --set-path /voice-lite "http://127.0.0.1:$PORT" \
         && echo "  mounted /voice-lite -> 127.0.0.1:$PORT on the PUBLIC funnel (additive)" \
         || echo "  mount FAILED -- by hand: sudo $TS funnel --bg --set-path /voice-lite http://127.0.0.1:$PORT"; }
else
  echo "  tailscale binary not found -- mount by hand:"
  echo "    sudo /var/packages/Tailscale/target/bin/tailscale funnel --bg --set-path /voice-lite http://127.0.0.1:$PORT"
fi
echo "== voice-lite install: done =="
