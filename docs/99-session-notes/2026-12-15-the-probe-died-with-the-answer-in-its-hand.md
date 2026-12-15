# 2026-12-15 — The probe died with the answer in its hand

Working note behind **DR-1875**. The record holds the decision; this holds how it was found.

## How it surfaced

Not by looking for it. The sign-in outage was on its sixth day and I was waiting on CI for an unrelated PR, so I read the newest site-health run to see whether the site had come back. It had not — but the fault it reported was new:

```
NEW FAULT · the probe crashed before reporting
```

Which is a different sentence from the one the previous eleven runs had filed, and a worse one. For six days the probe had been saying `SIGN-IN IS DOWN — poetech.us/sb returned HTTP 502`. Now it was saying nothing about the site at all.

## Finding the cause rather than guessing it

My first instinct was that my own DR-1807 change had broken it — I had threaded `stale` through the verdict step days earlier, and this is the file I touched. That was worth checking before anything else, and it was wrong: `git log` on the file shows DR-1807 (#3057) as the newest change, and the run on 2026-12-14 at 10:24 used that same code and reported `SIGN-IN IS DOWN` correctly. So the probe's code had not changed between a working run and a crashing one.

The log told the rest, once the echoed script was filtered out of it — most of what `gh api …/logs` returns for this job is the step's own source, and grepping for "error" finds the word inside comments, which sent me in a circle for a minute. The actual sequence:

```
00:11:34Z  - `GET poetech.us/sb/auth/v1/health` (sovereign transport) -> **000**
00:11:54Z  ##[error]Process completed with exit code 28
```

Twenty seconds apart, and every curl in that step carries `--max-time 20`. Exit 28 is curl's "operation timed out". So: one call after the last successful reading, a timeout, and death.

The mechanism is in the step header — `set -uo pipefail` at `site-health.yml:104`, under GitHub's default `bash -e {0}`. `-e` was never removed, so pipefail plus `-e` means a timeout inside a *captured pipeline* kills the step. The call that fits is `FN_HDRS=$(curl … | tr -d '\r')` on `/automation-status`, the next capture after that reading, and the only one near it without a `||`.

## The gate found the second one

I wrote the gate to pin the class rather than the line, and its first run failed with eight entries instead of one. Six were my own regex reading line-by-line and calling guarded multi-line calls unguarded — a gate that cries wolf, which P53 says costs more than the fault it watches, so that version is not what shipped; the test now rejoins backslash-continuations first.

But one of the eight was real: `SB_HDRS=$(curl … | tr -d '\r')` on `/sb/auth/v1/health`, the identical shape, equally fatal, which I had not noticed by reading. That is the whole argument for gating the class — the second instance was found by the machine, in the first minute, for free.

## What I deliberately did not do

The deeper fix is for the probe to write its reasons as it measures them, so a crash late in the step cannot erase what was already true early in it. That is the real lesson of this run: the reasons existed and were thrown away. But it restructures how the only working witness reports, during the sixth day of an outage, with main moving under me every few minutes from another session's merges. Two `||` fallbacks and a gate close the measured hole now; the restructure carries `re-review: 2026-12-22` rather than being half-done tonight.

## Still open

- Sign-in has been 502 since 01:44 on 2026-12-09. Nothing here fixes that; it makes the witness able to keep saying so.
- The Funnel still needs a hand on the box: `sudo /var/packages/Tailscale/target/bin/tailscale funnel status`, then `sudo synopkg restart Tailscale`.
- Another session is merging into this repository concurrently — main moved three times in the hour this was written, and DR-1859 through DR-1874 were already reserved when I asked for a number.
