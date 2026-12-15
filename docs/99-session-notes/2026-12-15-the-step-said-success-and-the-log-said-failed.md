# The step said success and the log said FAILED

**2026-12-15 · session note · DR-1891**

## The question that was being asked

The services-sync clock on the NAS has been dark since 2026-12-09 — six days. DR-1890 recorded that all three roads to it were walked and that a hand on the box is the only one left. One of those roads is `nas-clock.yml`, which failed at "Join the tailnet (ephemeral)".

Then the deploy was checked, for a different reason, and it also joins the tailnet. Run **49553161214** had just succeeded at 13:38Z. DR-0108's standing question is whether a stated "can't" is an unverified premise, so the step list was read:

```
build + deploy to Cloudflare Pages :: Join the tailnet (repoint armed only) -> success
```

That looked like a premise conflict with DR-1890, found an hour after writing it. It was not.

## What the step actually is

```json
{"conclusion":"success","name":"Join the tailnet (repoint armed only)","number":5,
 "status":"completed","started_at":"2026-12-15T14:35:39Z","completed_at":"2026-12-15T14:39:00Z"}
```

That is the whole object. The log of the same step says:

```
##[error]Tailnet join FAILED using the authkey credential.
anon key: the NAS did not answer over the tailnet (0 bytes); asking the served site...
anon key road: served-site
```

The step carries `continue-on-error: true`, correctly — DR-1269 gave it a second road precisely so a refused key cannot end the deploy. GitHub does not expose `continue-on-error` anywhere in the jobs API. There is no field, on the step, the job or the run, that distinguishes a step that passed from a step that failed and was forgiven.

## Why this is worse than a red

The conclusion drawn from reading `success` was "the tailnet works today." It is dead. Reading conclusions alone would have reversed a true record on false evidence, and the only thing that caught it was fetching the log by hand — the step a tool exists to remove.

A green that was never earned ends an investigation. DR-0975 already named this the dangerous direction for the site witness; DR-1881 named it this morning for the lesson sweep. This is the same shape in the instrument the team reads runs with: `scripts/gh-read.mjs`, whose own `re-review: 2026-12-05` was ten days past due.

## What the truth is, and where

Only in the run's annotations, three hops away:

```
run 49553161214 -> check_suite 133950929911 -> check-run 152572597549 -> annotations
  failure  Process completed with exit code 1.
  failure  Tailnet join FAILED using the authkey credential...
```

So `gh-read.mjs steps` now walks that itself and prints the faults beneath the steps, `faults <runId>` is the walk alone, and the walk is never silent: faults, or `FAULTS none -- no failure annotation on any of this run's N check run(s)`, or `FAULT-READ UNPROVABLE: <why>` with exit 2. Every way the walk can be cut short answers unprovable, never clean.

## What it says about the clock

DR-1890 stands, now confirmed a second, independent way. The inbound tailnet road is dead for the deploy too; it has been riding its DR-1269 second road — reading the public anon key back off the served site — silently, on every deploy. The hand on the box is still the only road to the clock:

```
cd C:\Users\dpoe\Kingdom-PWA-Node
ssh dpoe@192.168.1.26 "sudo crontab -l | grep -iE 'services-sync|nas-loops'; echo '--- newest event ---'; ls -t /volume1/PoeTech/nas-loops/events 2>/dev/null | head -3"
```

## Verified

17 cases (21 → 38), all offline against a fake `gh`. Proven to catch twice by breaking it: dropping the walk from `steps` reddens one case; letting a cut-short walk answer `clean` reddens six. Proven on the real artifact: `faults 49553161214` prints both failures a `steps` read called success.

## Addendum, same day, 18:00Z: the instrument's own false green

The first live use of `faults` after #3133 merged was the deploy run it merged on, `49605786439`. It reported nothing and exited 0. Read by hand, that run carried **two** failure annotations — `Process completed with exit code 1.` and the same `Tailnet join FAILED using the authkey credential` line this record was written about.

The code was never wrong. The copy was. To run the merged version against a live run, the file had been pulled out of the commit into the scratchpad as `gh-read-main.mjs`, and the entry guard asked the FILENAME whether to run `main()`:

```
const invokedDirectly = process.argv[1] && process.argv[1].endsWith('gh-read.mjs');
```

Under any other name it loaded, matched nothing, ran nothing, printed nothing, exited 0. Silence plus a zero is indistinguishable from "walked the run, found no faults" — the DR-0975 shape this very record is about, in the instrument written to catch it. An absent witness at least does not answer CLEAN.

Fixed by asking the module its identity instead of its name: `pathToFileURL(resolve(process.argv[1])).href === import.meta.url`.

### Verified

4 cases (38 → 42). Three spawn the real file under names it cannot recognise and require it to still speak; one pins the guard's shape. Proven to catch by restoring the filename test: 3 red, and the control — the same file under its own name — stays green, which is why the old guard looked fine. Proven on the real artifact: the exact renamed copy that reported nothing at 17:43Z reports both faults at 18:05Z.

## And the other direction: a passing test was already shouting into that window

With the walk working, the second read was a fully GREEN `ci.yml` run, `49609123509`. It reported **two** faults:

```
FAULT	app — vitest shard 2/4	GitHub says a PR already exists for claude/a-branch but none could be read back.
FAULT	app — vitest shard 2/4	gh pr create failed for claude/a-branch (exit 1).
```

`claude/a-branch` does not exist. It is the fixture branch in `app/src/__tests__/pr-open-or-adopt.test.js`, and those are the two refusal lines `scripts/pr-open-or-adopt.sh` prints when the lane cannot open a PR. The test drives both refusals on purpose and passes. But vitest runs on the runner, the script spawned with `...process.env`, and `::error::` is a **workflow command** — so a passing proven-to-catch case wrote two failure annotations onto every green CI run.

Nothing was broken before DR-1891, because nobody read annotations. Now they are the one place a tolerated failure can be seen, and they arrived pre-filled with noise naming a branch that does not exist. That is the DR-0975 saturation a layer down: a witness that always says FAULT teaches the reader to stop reading it.

The prefix is now emitted only when the lane itself is speaking — `GITHUB_ACTIONS` non-empty — and the test spawns with it empty. The words are unchanged; only the workflow-command prefix is withheld, and only under test.

### Verified

3 cases (8 → 11 in that file). Proven to catch in **both** directions: making the prefix unconditional again reddens the two silence cases; withholding it always reddens the case that requires the real runner to still get its annotation. So neither the noise nor the loss of a genuine lane failure can pass.

Earlier in this session I read those same two lines on a cancelled run and wrote them down as evidence the lane's PR-opener was broken. It is not. They are a passing test, and `claude/a-branch` is a fixture, not a truncated branch name. That reading was wrong and is withdrawn here.
