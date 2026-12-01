# DR-1774: The recording witness decodes without ffmpeg

- **Date:** 2026-12-01
- **Status:** Accepted
- **Tier:** A (one script, one CI pin, one workflow install line; no app surface)
- **Type:** fix
- **Area:** `scripts/recording-witness.py`, `infra/requirements-ci.txt`, `.github/workflows/recording-witness.yml`
- **Pairs with:** DR-1765 (a quote from a recording is heard twice), DR-1330 D3 (CI packages pinned in one place), DR-0076 §3

## Context

DR-1765's runner makes the second hearing of a recording. Its first two real runs, for Dr. Munroe's Family and Success sermons, were to supply that hearing.

## What was measured

- Runs 46692980704 and 46693039017 both failed with `FileNotFoundError: [Errno 2] No such file or directory: 'ffmpeg'`: the runner image has no ffmpeg program.
- faster-whisper decodes audio itself through PyAV, so ffmpeg was never needed. But faster-whisper 1.2.1 under the newest PyAV (19.0.2) fails with `TypeError: open() got an unexpected keyword argument 'metadata_errors'`.
- With PyAV 15.1.0 and no ffmpeg anywhere on the PATH, the same video decodes (48,298 samples) and transcribes.

## Impact

No second hearing could be made, so the two Munroe lessons could not pass the gate that DR-1765 set.

## Decision

1. The script hands the downloaded file straight to faster-whisper; the ffmpeg step is gone.
2. `av==15.1.0` is pinned in `infra/requirements-ci.txt` beside `faster-whisper==1.2.1`, with the reason, and the workflow installs both pins.

## Verification

- In a clean virtual environment holding exactly the CI pins, with PATH stripped of ffmpeg: an mp4 decodes and transcribes. The same environment with PyAV 19.0.2 fails with the TypeError above, so the pin is what makes it work.
- `recording-witness.py --selftest`: OK.
- format-guard: OK.
- The real proof follows the merge: the Family and Success recordings are dispatched again, one at a time.

re-review: 2027-01-05, or when faster-whisper releases a version that accepts PyAV 16+; then raise both pins together.
