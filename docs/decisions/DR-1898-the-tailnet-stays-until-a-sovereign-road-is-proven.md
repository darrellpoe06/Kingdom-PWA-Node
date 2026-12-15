# DR-1898: The tailnet stays until a sovereign road is proven

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B
**Type:** process
**Area:** `CLAUDE.md`, `.github/actions/join-tailnet/action.yml`, `.github/workflows/lesson-inbox-bell.yml`, `.github/workflows/inbox-lessons-waiting.yml`
**Sent in by:** Darrell, 2026-12-15: use the tailnet as a fallback or the first process until we find a working sovereign way, then it is a backup only; first it must work; do not undermine the tailnet process until it is proven.
**Pairs with:** DR-1828, DR-1831, DR-1360, DR-1859, DR-1890, DR-1892, DR-0076

## Context

DR-1828 said the house does not need Tailscale and set the 67 workflows that name the tailnet key to be reversed to published roads, with a re-review on 2026-12-22. Read alone, that invites a session to switch the tailnet off wherever a published road exists. Darrell corrected that reading today: the tailnet is the working process until a sovereign road is proven, and afterwards it is the backup. It is not removed.

## What was measured

2026-12-15:

- `lesson-inbox-bell.yml`, last 100 runs: 78 failed, 18 cancelled, 4 succeeded. The cause was the NAS clock, gone since 2026-12-08 (DR-1892), not the bell.
- The published road has carried the bell for hours, not days: every run since 8:50 AM Central succeeded over it (`served=ok`).
- The runner's tailnet join fails on every run: `invalid key: API key does not exist` (runs 49608329971 at 12:01 PM and 49620835906 at 12:57 PM Central). It last worked on 2026-10-28 (DR-1831). Each run spends about 4 minutes on five attempts before the published road is read.
- The NAS's own tailnet interface was restored today and reaches the left tower in 0.07 s (DR-1892).
- A dead service on the NAS cannot be restarted from the lane by any road but the tailnet (DR-1890).

## Impact

Hours of success do not prove a road. Switching the tailnet off now would leave the starters in DR-1890 with no road at all, and would remove the only fallback on the day the published road fails.

## Decision

1. **The tailnet road is not removed, skipped or reordered in any workflow until that workflow's sovereign road is proven.**
2. **Proven means measured:** the sovereign road answered on its own in every run of that workflow for 7 days running, read from the run logs, with the count written in the record that changes the order.
3. **Once proven, the tailnet becomes the backup:** kept in the workflow and tried second. It is never deleted for being unused.
4. **DR-1828 item 4 is amended.** 2026-12-22 is a measurement date, not a removal date: on it, count per workflow which road answered.
5. **DR-1828's other clauses stand:** the road order for reading a value the NAS holds, and no key is asked of Darrell on a dead join. The count of join sites still may not grow (DR-1831).
6. **The general rule, in Darrell's meaning the same day:** a working program or automation is not stopped before its replacement is working, tested and producing. Then the replacement becomes the Way and the old one stays as the backup for an outage.
7. An uncommitted change made today that read the census before the join in two workflows was withdrawn under item 1.

## Verification

- No workflow changed. `CLAUDE.md` carries the rule in the Ways section, inside its byte budget.
- Stated plainly: the runner's join does not work today, so the tailnet is the first road in name only on runners. This record changes no key and asks for none.
- re-review: 2026-12-22, per item 4.
