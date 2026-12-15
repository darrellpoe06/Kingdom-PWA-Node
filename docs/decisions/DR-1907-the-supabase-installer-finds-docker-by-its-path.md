# DR-1907: The supabase installer finds docker by its path

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** fix
**Area:** `infra/nas-supabase/install.sh`, `scripts/nas-docker-path-guard.mjs`
**Sent in by:** Darrell, 2026-12-15: trace the supabase failure and fix it.
**Pairs with:** DR-1904, DR-0314, DR-1892, DR-0306, DR-0076

## Context

The first direct read of the NAS in six weeks (DR-1904) showed `services-sync` ending every cycle
with `FAILED: supabase`.

## What was measured

- The NAS's own line, read 2:17 PM Central: `nas-supabase: docker unreachable (neither direct nor
  sudo -n) - cannot install`.
- In the same cycle `sovereign-replay` reported `ok: true`. It talks to the same docker daemon, so
  the daemon was up.
- `replay_migrations.sh` resolves the binary by path. Its header records why: DSM does not put
  docker on a non-login shell's PATH, and the bare probe could only fail (DR-0314, 2026-09-02).
- `install.sh` still carried that bare probe: `if ! docker ps` and `if sudo -n docker ps`.
- `nas-docker-path-guard` passed it. Its pattern saw a command only at the start of a line or after
  `| ; & (`, never behind `if` or `!`.
- With the pattern widened, the guard flags those two lines and one more file, a hand-run bootstrap
  that checks `command -v docker` first.
- Not measured: since when the cycle has failed this way, and whether the running stack is behind
  its compose file. The stack itself answered: the replay applied against it.

## Impact

The database kept serving. What stopped is the installer's convergence: a change to the compose
file, the gateway template or the roles would not have reached the running stack.

## Decision

1. `install.sh` resolves docker the way `replay_migrations.sh` does: the environment's `DOCKER_BIN`,
   then PATH, then `/usr/local/bin/docker` and `/usr/bin/docker`; plain first, `sudo -n` second.
   Its two refusals now say which it is: binary not found, or found and not answering.
2. The guard reads a bare docker behind `if`, `!`, `then`, `elif`, `else`, `while`, `until` and `do`.
3. The hand-run bootstrap is a named exception with its reason and a re-review date.

## Verification

- `nas-docker-path-guard.test.js`: the shipped probe is flagged on both lines; six keywords flagged;
  the resolved probe passes; the installer is clean.
- `bash -n infra/nas-supabase/install.sh`.
- After merge the NAS pulls the code on its own clock. The next `loops-health` read must show
  `services-sync` without `FAILED: supabase`; that read is the proof, and it is reported.
- re-review: 2026-12-17, the read above and how long the stack sat unconverged.
