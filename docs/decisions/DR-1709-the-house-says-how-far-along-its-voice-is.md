# DR-1709: The house says how far along its voice is, and no tailnet key is needed to know

**Date:** 2026-11-30
**Status:** Accepted (code, migration and tests shipped; it counts as working when the live receipt carries `voice_clone`, P66)
**Tier:** B (a NAS witness field and a reader line; no money, no new door; the receipt was already public, DR-1399)
**Type:** fix + premise correction
**Area:** `infra/nas-loops/heartbeat.py` (+ `test_heartbeat.py`), `infra/supabase/migrations-auto/0346-the-house-says-how-far-along-its-voice-is.sql`, `app/src/lib/voice-clone-state.js` (new), `app/src/lib/chosen-voice-narrator.js`, `app/src/__tests__/the-house-says-how-far-along-my-voice-is.test.js` (new), DR-1685 (corrected)
**Pairs with:** DR-1360 (the NAS initiates every road), DR-1399 (0318, the public heartbeat receipt), DR-1685, DR-1538, DR-0310 / DR-0374 (the hosted project is a mirror), DR-0076, P66

## Context

Darrell, 2026-11-30 (relayed by the sibling session): *"We don't need Tailscale!!!!!! Stop believing lies."* DR-1685 said the voice clone's install state "is not observable from here" because the runner's tailnet key was dead. It also said `nas_heartbeat_receipt()` read `seen: false`.

## What was measured

- **The premise was wrong, twice.** (1) DR-1360 reversed the road: the NAS writes its own heartbeat into `agent_inbox` every 15 minutes, and 0318 serves it over `poetech.us/sb` with the site's own anon key. No tailnet is involved. (2) The `seen: false` reading, and DR-1685's consent row, came from the HOSTED Supabase project. `infra/nas-supabase/REPOINT-ARMED` says in capitals that the hosted project is not the live database (the DR-0374 miss, repeated). On 2026-11-30 the hosted mirror held no `nas-heartbeat` row at all.
- **The live witness answers.** loops-health run 46314551510 (2026-11-29 21:52Z) read the heartbeat over `poetech.us` with no key: services-sync last fired 21:32Z, every loop ran. The tailnet step in that same run failed and did not matter.
- **What was really missing:** the heartbeat carried no word about the clone. Nothing outside the house could say which install step the clone was on.
- **Deploy of DR-1685/DR-1690:** proven. Cloudflare Pages run 45908733706 deployed `dc75040` (which contains #2941's `3359320`) at 2026-11-26 23:18Z.

## Impact

Once the NAS runs this code (its next services-sync cycle after merge), the reader's "My voice" line says which step the house is on, for example "step 2 of 5, installing PyTorch; next try Dec 1, 3:00 AM", instead of only "not answering". The same field reaches anyone who reads the public receipt, including the runner witnesses. Nothing changes for a listener who has not picked a person voice.

## Decision

1. **The clone reports itself through the heartbeat.** `heartbeat.py` reads the clone installer's own files on the NAS (no torch import, cheap every cycle). The step follows `install.sh`'s order: `voice-lite`, `torch`, `openvoice`, `weights`, `server`, `ready`, plus `off`, `not-started` and `unknown`. It also carries the last and next daily try, and the measured `rtf` with its time. It writes all of this as `voice_clone` in its one row. A failure to read the clone never stops the heartbeat.
2. **The receipt passes it field by field (0346).** Same RETURNS shape (jsonb). Only a step from the fixed list, its place 1 to 6, timestamps of one exact shape and a numeric `rtf` pass. No log text, no path, no reason string leaves the house.
3. **The reader says it.** `voice-clone-state.js` reads the receipt, and the new look's hand-over line carries the house's step. If the receipt answers after the hand-over, the line is said again. A missing recording still names the Voice tab and never blames the house.
4. **DR-1685 is corrected in place** on its four wrong lines: the consent and `seen: false` readings are marked mirror evidence, and the "needs a key" claim is struck. Its ConnectBot paste stays as a way to skip the daily wait, not a way to see.

## Verification

- `test_heartbeat.py`: 18 tests (5 new), each step in the installer's order, `rtf` passed and nothing else from `status.json`. **Proven to catch:** dropping `voice_clone` from the body fails one case, and treating librosa alone as the modules fails another.
- 0346 applied to a local PostgreSQL 16 on top of 0318 and replayed twice. A good row passes `step/of/tried_at/next_try_at/rtf`; an `error` path field is dropped; an unknown step drops the object; a malformed date is dropped. The prose, replay-order and return-type migration guards pass.
- `the-house-says-how-far-along-my-voice-is.test.js`: 9 cases. **Proven to catch:** with `main`'s narrator, the hand-over case fails.
- **Not yet observed:** the live receipt carrying `voice_clone`. It counts as working when loops-health or a `poetech.us/sb/rest/v1/rpc/nas_heartbeat_receipt` read shows it after the NAS pulls this merge. `re-review: 2026-12-02`.
