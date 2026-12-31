# DR-2581: The root listener works the builder's clone as its owner, never as root

**Date:** 2026-12-31
**Status:** Accepted
**Tier:** A (the builder's own git calls; no schema, no new road, no money)
**Type:** decision
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`Git.g`, `Git.as_owner`, `Git.owner_name`)
**Supersedes:** DR-2579 decision 1 (the per-path trust). Decisions 2 (the journal) and 3 (news rings, a backlog does not) stand.
**Pairs with:** DR-2579, DR-2343, DR-0669, DR-1232

## Context

DR-2579 made the root listener trust the builder's clone, so `mark_shipped` could read it. The clone belongs to `dpoe`; every build already drops to `dpoe` before touching it (`_spawn_child`, `sudo -n -u dpoe -H`).

## What was measured

- After DR-2579 merged (`cd63a469d`, deploy proved, NAS builder code `23008db65849fa15`), the journal now shows the listener's lines. Marking still failed: `fatal: not in a git directory`.
- The trust itself works with the NAS's git 2.39 by hand, whether passed with `-c` or in the environment. So trusting the clone was never the right shape.
- **Harm found:** 17 files in the clone's `.git/objects` were root-owned, left by the listener's root fetch. Builds run as `dpoe` and must be able to write there.
- `sudo -n -u dpoe -H git -C <clone> rev-parse` works on the NAS as root.

## Impact

Built lessons leave the line and send their message without root ever writing into the clone the builds depend on. The fix as first shipped could have made builds fail; this closes that.

## Decision

1. **The listener works the clone as its owner.** When the process is root and someone else owns the clone, each git call is run as `sudo -n -u <owner> -H -- /usr/bin/env <GIT_* the caller set> git ...`, the same road a build takes. Root never trusts and never writes the clone. Every other caller keeps its argv unchanged: builds, a root-owned clone, CI.
2. **The 17 root-owned files go back to the clone's owner** once this is live (chown to the owner, inside the clone only). Their contents are untouched.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Arrivals card and "Your lesson is published" (0311), the census, the late-lesson alarm (0252) | done on merge |
| Every person | Darrell's rows and a member's | done |
| Not in the app yet | Nothing; the fix is in the builder the app reads from | done |
| What was already there | Builds as `dpoe`, the stuck-ref heal (DR-1232) and its argv tests, `redo` (DR-2341) | kept |
| What could be lost | Root-owned objects could stop a build writing; handed back to `dpoe` | open; re-review: 2027-01-01 |
| Every road in | Trains, the house builder's own lessons, hand-built lessons naming a row | done |
| When it fails | A failed drop is a logged "could not be marked" line in the journal (DR-2579), never silent | done |
| Who watches it | `TheRootListenerWorksTheCloneAsItsOwner`, the census, lesson-builder-health | done |
| Signed in as them | Darrell's phone: the next train's lesson arrives as "Your lesson is published" | open: Darrell; re-review: 2027-01-02 |

## Verification

- `TheRootListenerWorksTheCloneAsItsOwner`: as root over a foreign-owned clone, every call, fetch included, goes through `sudo -n -u dpoe -H`, and no `safe.directory` appears. Real git refuses without the drop, as on the NAS. Who drops and to whom: a build, a root-owned clone, an unknown uid (`#uid`). GIT_* values ride across the sudo reset.
- **Proven to catch:** with the drop removed, the first test fails.
- All 428 builder tests pass; nas-python38-guard reports 0 findings on 3.8.20; ruff findings are unchanged from main.
- **On the NAS after merge:** no root-owned file in the clone; the census shows the 20 built rows gone; the journal says "left the line".
