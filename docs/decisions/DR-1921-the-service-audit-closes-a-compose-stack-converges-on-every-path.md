# DR-1921: The service audit closes; a compose stack's restart is its converge, reached on every path

**Date:** 2026-12-16
**Status:** Accepted
**Tier:** A (one gate's reader and lists; no service, installer or schema changed)
**Type:** process
**Area:** `app/src/__tests__/a-service-comes-home.test.js`, `docs/00-foundations/_root/THE-WAY-A-SERVICE-COMES-HOME.md`
**Pairs with:** DR-1119 (the Way), DR-0075 (a why and a date), DR-1510 (the date moved with a why), DR-0076 §3, DR-0236

## Context

The DR-1119 gate holds every NAS service born before the Way on a list with what it still lacks and one audit date. On 2026-11-16 the date moved to 2026-12-15 with a why: two services left, supabase and ytzero, and the open item was in the gate's READER, which counts only a systemd restart function and could not see a compose stack's restart. The note said that if the date passed with the reader unchanged, the next session owed a why, not another month. On 2026-12-16 the date passed, and `a-service-comes-home.test.js` went red on main and on every open PR (the lesson train's #3160 among them).

## What was measured

- Both installers are compose stacks. `infra/nas-supabase/install.sh:180` runs `$COMPOSE --env-file "$ENV_FILE" up -d --remove-orphans` unindented; `infra/nas-ytzero/install.sh:71` runs `$COMPOSE ... -p ytzero up -d` as an unindented `if !` condition. Neither has an `exit 0` before it; every earlier exit is `exit 1`, a failure the cycle records.
- Both already stamp the code they converged on and name `nas-health.yml`, whose lines say where the install stands. supabase lacks nothing readable; ytzero lacks only `health`, because the pinned vendor image has no health route (recorded 2026-10-20).
- Locally, before the change: 1 failed, 14 passed, the one being the audit date.

## Decision

1. **The reader learns a compose converge.** `convergeOnEveryPath` accepts an unindented `compose ... up -d` line with no `exit 0` ahead of it. A converge inside a function or a branch, after a quiet `exit 0`, or in a comment does not count.
2. **A list for compose stacks, `STACKS_ON_THE_WAY`.** A stack's witness must stand, it must stamp its code, and its converge must be on every path. The only part it may lack by nature is `health`, and only where the door is the vendor's, with the why written beside it. supabase and ytzero move onto it.
3. **The audit closes.** `BORN_BEFORE_THE_WAY` is empty, and the date binds only while that list holds a service. `AUDIT_BY` stays in the file for the chain. A service born now joins a list at birth.
4. No gate was loosened: every check that held these two services still holds them, and the new check is stricter about the restart than the date was.

## Impact

main's suite returns to green for this gate, and the PRs it held, the lesson train #3160 among them, can land. No NAS service, installer or witness changes. ytzero's missing health route stays named with its why. Closing it means a door on a vendor's image, which is outside this repository.

## Verification

- `a-service-comes-home.test.js` and `the-lessons-email-lands-in-the-app.test.js`: 44 of 44 pass (17 in the gate file).
- **Proven to catch (DR-0076 §3):** a quiet `[ -f "$DATA/.installed" ] && exit 0` inserted before supabase's converge turned the stack check and the proven-to-catch case red (2 failed, 15 passed); restored, all green. The new cases also refuse a converge in a branch, in a function, and in a comment.
- re-review: 2027-03-16, whether ytzero's image has gained a health route (pinned 0.25.3).
