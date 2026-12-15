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
