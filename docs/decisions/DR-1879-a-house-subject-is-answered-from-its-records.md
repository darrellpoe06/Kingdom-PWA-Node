# DR-1879: A house subject is answered from its records

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** orchestration
**Area:** `app/src/lib/subject-records-unread.js`, `scripts/ari-guard-stop-hook.mjs`, `app/src/__tests__/a-house-subject-is-answered-from-its-records.test.js`
**Sent in by:** Darrell, 2026-12-14: our Ways and documentation; the DRs, Ways and documentation should be in our processes; make it be what is needed.
**Pairs with:** DR-0076, DR-0108, DR-0250, DR-0291, DR-1796, DR-1822

## Context

Darrell asked that the towers be made to work. The agent answered from a tool's generic setup text and handed him app-settings steps. Two records on the towers (DR-1796, DR-1822) sat unopened in the same repository. He had made this correction before.

## What was measured

- CLAUDE.md and a memory note both already say to read the records before reporting. The reply went out anyway: a sentence in a file did not stop it.
- The stop hook already holds a reply that cites a record it never opened (DR-0291). It had no check for a reply that should have opened a record and cited none.
- The transcript records every file and command of the session, so whether a record was opened is checkable.
- The index files 6 records with a tower in the title and 12 with a runner. The reply that cost the correction names the towers many times.

## Impact

An answer that skips the records repeats work already decided, hands Darrell steps the house already has a Way for, and costs him the correction again.

## Decision

1. The stop hook holds a reply that speaks about a listed house subject (two or more mentions) when the session opened none of the decision records the index files under that subject. The message names the newest six.
2. Subjects listed now: the towers, the house runners, the Funnel, the NAS, the lesson builder, the census, the lesson writers, the tailnet, the merge lane, the deploy, the scheduled tasks. A subject is added when it costs a correction.
3. A record counts as opened when the session read it with the Read tool or named it in a shell command. Reading one record filed under the subject clears that subject for the session.
4. Fail-open, like every check in the hook: an unreadable transcript or index holds nothing.
5. What this does not do: it cannot tell that the right record was read, only that one was. re-review: 2026-12-22, on how often it held a reply and whether one record is enough.

## Verification

- `a-house-subject-is-answered-from-its-records.test.js`: the towers reply is held and names DR-1822 and DR-1796; it passes once either is opened by Read or from the shell; a passing mention and a subject with no record are not held; every listed subject finds records in the real index; the hook is wired.
- Run against this session's own transcript: the hook exits clean, because the tower records were opened before this reply.
- `ari-integrity-guard.test.js` still passes with the new test (38 tests before the subject list grew).
