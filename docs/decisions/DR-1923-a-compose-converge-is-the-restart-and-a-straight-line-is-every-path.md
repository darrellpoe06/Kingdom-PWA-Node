# DR-1923 — A compose converge is the restart, a straight line is every path, and the rest is a door we should not write

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a reader taught to read what was already true; no gate loosened, no service changed)

## Context

`a-service-comes-home.test.js` carries a dated promise, and on 2026-12-16 it came due and went red exactly as written:

> *"NOT a licence to drift: if 2026-12-15 passes with the reader unchanged, this gate goes red again and the next session owes a why, not another month."*

The 2026-11-16 note had narrowed the whole audit to two entries and named the one actionable piece: `restartOnEveryPath` counts only a **systemd function called twice**, so `supabase` — whose restart is `compose up -d` — could never pass however correct it was. *"The open item is therefore in the READER, not in the service."*

## What was measured

| | |
| --- | --- |
| the reader, before | one rule: a function containing `systemctl restart`, called **≥ 2 times** |
| `supabase`'s converge | `$COMPOSE --env-file "$ENV_FILE" up -d --remove-orphans`, at **column 0** of `infra/nas-supabase/install.sh`, reached on every path past "docker unreachable" |
| the gate, after the reader change | **14 of 15 green** — only the date itself still red |
| did it move `supabase` to `ON_THE_WAY`? | **No.** That list also requires a `door` of our own answering with a reason in words (DR-1000), and `supabase` has none |
| the two remaining entries' lack, now | **the same kind in both**: a door a third-party product does not offer |

## Impact

The reader was short, and a correct service sat on a debt list for two months for it. But closing it surfaced what the old note did not foresee: `supabase` and `ytzero` now lack **the same one thing**, and in both cases it is someone else's product. `supabase`'s door is the Supabase gateway's own `/auth/v1/health`, which answers with a code; `ytzero` has no health route at all. Writing a door for either means wrapping a third-party product to satisfy our own gate — which would make the ledger read better and the system no truer.

## Decision

1. **A top-level `compose up -d` is read as the restart it is.** It converges every container on the compose file, which is what `systemctl restart` does for a unit.
2. **"On every path" is read MORE strictly for it, not less.** A function earns that phrase by being *called* twice, which is a proxy. A statement at column 0 earns it by construction: straight-line shell runs on every path that reaches it. So a converge inside a function, or indented under an `if`, is **not** counted — that is exactly the conditional restart the gate exists to refuse.
3. **The line must INVOKE compose, not mention it.** The first version matched any column-0 line carrying both words — which the installer's own `echo "nas-supabase: docker compose up -d (no-op when already current)"` satisfies. It therefore answered correctly **for the wrong reason**, and would have answered correctly for a script that only printed advice. That is DR-1912 inside this reader, caught by its own proven-to-catch case before it shipped.
4. **`supabase` stays on the list, for a different and smaller reason**, written down in place of the old one. The reader item is closed; what remains is a door we should not write.
5. **The new date is not another month on the reader.** `AUDIT_BY` moves to **2027-03-16**, a quarterly re-ask of one question that is outside our hands and moves on someone else's clock: *has either product grown a door of its own?* **If a third entry ever appears on this list the date comes back to weeks**, because a new member means the Way was skipped at birth, and that IS ours.

## Verification

- `a-service-comes-home.test.js` — **20 cases green**, 5 added.
- **Proven to catch, four ways:** a converge inside a function is not on every path; one indented under a condition is not; a line that merely mentions compose is not a converge; and the installer's own echo, which made the first version pass by accident, is refused by name.
- The real artifact, not a fixture: `composeConverge` is run against `infra/nas-supabase/install.sh` itself and must return `compose up -d`.
- No service file changed. No gate loosened. `ON_THE_WAY`, `LOOPS_ON_THE_WAY` and the birth rule are untouched.

**Pairs with:** DR-1119 (a service comes home by one Way) · DR-1000 (a door answers with a reason) · DR-0075 (a non-improvement carries a why and a date) · DR-1510 (the gate prescribes its own remedy) · DR-1912 (the describer is not the judge).
