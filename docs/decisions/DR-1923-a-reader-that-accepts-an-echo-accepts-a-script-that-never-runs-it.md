# DR-1923 — A reader that accepts an echo of the command accepts a script that never runs it

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (one clause added to a reader that merged hours earlier; nothing loosened)

## Context

Two sessions answered the same lapsed gate the same night, and **DR-1921 merged first and answered it better.** This record is what survives of the other attempt.

`a-service-comes-home.test.js` carried a dated promise with its own instruction for lapsing — *"if 2026-12-15 passes with the reader unchanged, this gate goes red again and the next session owes a why, not another month."* It lapsed at midnight and reddened every open PR.

**DR-1921's answer is the one that stands,** and it is better than the one this branch had written: it created `STACKS_ON_THE_WAY` — a category for *a stack we run but did not write* — moved **both** `supabase` and `ytzero` onto it, and left `BORN_BEFORE_THE_WAY` empty, so the date has nothing left to hold. The attempt on this branch had only moved the reader and left both services on a debt list with a quarterly re-ask. **That part is withdrawn, not merged.**

One thing it had that DR-1921 does not is kept here, because it was measured.

## What was measured

DR-1921's `convergeOnEveryPath` skips comment lines but not **printing** lines. Run against the real installer:

| | |
| --- | --- |
| the line it matched | **177** — `echo "nas-supabase: docker compose up -d (no-op when already current)"` |
| the actual converge | **180** — `$COMPOSE --env-file "$ENV_FILE" up -d --remove-orphans` |

So the gate passed **for the wrong reason**. A stack whose installer only *printed* `docker compose up -d` and never ran it would have walked onto `STACKS_ON_THE_WAY`. And because the reader's `exit 0` scan stops at the line it matches, anything between the echo and the real converge went unread — the ordering guarantee was quietly weaker than it reads.

## Impact

This is DR-1912 inside a reader written the same night: the thing that **describes** the work accepted in place of the work. It did not produce a wrong answer here — both stacks do converge — which is exactly why it would have gone unnoticed. A gate that is right by accident is a gate that will be wrong by accident.

## Decision

1. **A line whose command is `echo` or `printf` is not a converge.** It prints one.
2. **Reject the printers; do not enumerate the invokers.** The first attempt whitelisted leading command words (`$VAR`, `docker compose`) and **broke `ytzero`**, whose converge is its own `if ! COMPOSE_OUT="$(…)"` branch condition — a real invocation on every path that matches no such list. The failure is the record of why the rule is written the way it is.
3. **The real installer is asserted at its converge, by line number** — `convergeOnEveryPath(read('infra/nas-supabase/install.sh'))` is `180`, not `177`. A fixture cannot catch this class; only the artifact that caused it can.

## Verification

- `a-service-comes-home.test.js` — **17 cases green**, 2 added to DR-1921's own proven-to-catch block.
- **Proven to catch:** removing the printer clause reddens that block. Measured before and after on the real file: line 177 → line 180.
- `ytzero` and `supabase` both still read as converging on every path, so nothing moved off `STACKS_ON_THE_WAY`.

## What this record is not

It does not re-date `AUDIT_BY`, re-open `BORN_BEFORE_THE_WAY`, or contest DR-1921 in any part. DR-1921 settled the audit; this adds one clause to the reader it shipped.

**Pairs with:** DR-1921 (the audit closed, and the stacks' own list) · DR-1119 (a service comes home by one Way) · DR-1912 (the describer is not the judge) · DR-0076 §3 (proven to catch).
