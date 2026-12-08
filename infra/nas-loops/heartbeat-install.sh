#!/bin/sh
# nas-heartbeat -- the house's own witness, one row per services-sync cycle (DR-1360).
# Rides the ALREADY-ARMED services-sync clock (the lesson-voice pattern): this
# script is run once per cycle by the installer loop and exits. No daemon, no
# schedule of its own, one read and one write. No credential = quiet no-op.
#
# THE NO-OP IS NO LONGER QUIET. Measured 2026-12-07: agent_inbox has carried
# ZERO nas-heartbeat rows since DR-1360 shipped, and from the cloud that reads
# identically to "the clock never picked this up" -- the one state DR-1360 built
# this witness to rule out. The cause is the exit below: it ran, found no
# credential, said so to a stdout nobody keeps, and exited 0. So the witness
# built to prove the NAS is alive could fail in exactly the shape it exists to
# catch (DR-0076 section 3: absent is not a no).
#
# The fix is the one infra/nas-supabase/install.sh:379 already names after four
# passes of the same blindness -- "The status file is the fix: written every run
# regardless of exit, read by nas-health, so success and failure leave the same
# receipt." Same pattern here, same reader. Exit codes are unchanged: the
# no-credential path still exits 0 so a credential-less box does not fail the
# cycle, and heartbeat.py's own code still decides the rest.
#
# NOT YET PROVEN ON THE BOX (P66). The receipt counts as working only when a
# real cycle is seen leaving one, and no road to this NAS is open: the runner
# road died with the tailnet auth key (run 47926070148, 2026-12-07 21:44Z,
# "Tailnet join FAILED using the authkey credential"). Both paths are tested
# locally in test_heartbeat_install.sh; the first on-box cycle after the key is
# minted is the proof, and until then this is built, not working.
REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
SECRETS="${SUPABASE_SECRETS:-/volume1/PoeTech/secrets/supabase.json}"
STATUS="${HEARTBEAT_STATUS:-/volume1/PoeTech/nas-heartbeat.status}"

# Every run leaves this, whatever happens next. The write can never break the
# cycle, so a read-only or missing directory is swallowed on purpose.
stamp() {
  {
    echo "at: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
    echo "nas-heartbeat: $1"
  } > "$STATUS" 2>/dev/null || true
  echo "nas-heartbeat: $1"
}

if [ ! -s "$SECRETS" ] && [ -z "$SUPABASE_SERVICE_KEY" ] && [ ! -s /volume1/docker/supabase/.env ]; then
  stamp "no credential (no secrets file at $SECRETS, no env key, no sovereign stack) - quiet no-op"
  exit 0
fi
if [ ! -d "$REPO" ]; then
  stamp "repo absent at $REPO - the services-sync clock has not pulled it onto this box"
  exit 0
fi
stamp "credential found, running heartbeat.py"
if SUPABASE_SECRETS="$SECRETS" python3 "$REPO/infra/nas-loops/heartbeat.py"; then
  stamp "wrote its row"
  exit 0
fi
stamp "heartbeat.py FAILED - its own output is above in this cycle's log"
exit 1
