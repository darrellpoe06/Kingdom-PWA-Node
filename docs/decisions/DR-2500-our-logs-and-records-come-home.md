# DR-2500: Our logs and records come home, at no cost

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** way
**Area:** `.github/workflows/`, `scripts/sovereign-read-over-tailnet.sh`, `infra/nas-loops/`, the OpsBoard
**Sent in by:** Darrell, 2026-12-28: "pull in and incorporate all the logs and information inside of our app... Unless we gotta have it outside, put it in and make it work"; "I still don't want to pay no money."
**Pairs with:** DR-1360, DR-1805, DR-1810, DR-1898, DR-2499

## Context

The code is public on GitHub, so the logs of its checks are public too. Reads of the house database print there.

## What was measured

- 163 job definitions name a machine: 32 the house, 99 GitHub's, 32 GitHub's unless a setting says the house.
- 75 past reads of the house database are in those logs. Two, of 2026-10-01, show about 50 feedback notes in people's own words, with emails and cells masked.
- GitHub's standard machines cost nothing for a public project. A private one has a monthly allowance and then a price per minute; our own machines cost nothing in either.

## Impact

What happened, when, and why is read in the app, on our own hardware. No bill is added.

## Decision

1. An answer about a person is never printed in an outside log. It is shown in the app to those who may see it.
2. The log of each check, release and failure is copied to the house and shown in the app in plain words.
3. Not now: moving every test to the house, or the code off GitHub. The house also runs the live database, so a busy test day could slow the app; and GitHub is the backup and the gate. Darrell, the same day: "I don't want to tear nothing up. I don't want to undermine our processes." Looked at again only if GitHub starts to cost or to fail us.
4. What stays outside, and why: the front door for poetech.us (the site stays up when the house has no power), phone alerts (Apple and Google carry them), card payments and banks, and videos that already live on YouTube.
5. Nothing here may cost money. Anything that would is brought to Darrell before it is used.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the app's boards that read GitHub | seven read it live | open: read the house copy first; re-review: 2027-01-04 |
| Every person: owners see all; nobody else sees people's answers | decided here | open: prove it with the first screen; re-review: 2026-12-31 |
| Not in the app yet: the logs themselves | links to GitHub | open: copy and show them; re-review: 2026-12-31 |
| What was already there: the house's own runs and heartbeat | kept, shown on the OpsBoard (DR-1360) | closed |
| What could be lost: old logs, which GitHub drops with age | not copied yet | open: copy before anything is removed; re-review: 2026-12-31 |
| Every road in: the jobs GitHub runs | they stay there, on purpose | closed: item 3 says why |
| When it fails: the house is down | GitHub still has the original | closed |
| Who watches it | the heartbeat for the house; nothing yet for the copy | open: the copy says its own age; re-review: 2026-12-31 |
| Signed in as them: an owner reading a log in the app | not built yet | open: with the first screen; re-review: 2026-12-31 |

## Verification

None yet: this is the decision. Each part is proven in the app before the outside one is set aside.
