# 2026-12-08 — the probe called a stale build fresh

The narrative behind **DR-1807** (README rule 6: the record is a record; the
session note carries the story).

## How it was found

Not by looking for it. Two PRs merged (#3028, the Darby/Ahab correction Darrell
asked for, and #3056, the church-name gate fix), and DR-0107 §3 obliges a check
that the served build advanced. The cloud sandbox has no route to poetech.us at
all (DR-0125's own measured constraint), so `site-health` is the only eye.

Reading it, I met the label before the measurement — and nearly reported the
site fresh when the probe had found it stale. That is the exact cost DR-1041
records from the other direction: a reader misled by a label twice stops
reading it.

## What the run actually said

Run **48075909105**, step summary, in this order on one page:

```
- served app's auth backend: poetech.us/sb (sovereign)
- served build: 116c4ae · main tip: 48a52e6
- GET /nas-photos/healthz -> 200 (sovereign photo server, via Funnel)
- GET /announce/healthz   -> 200 (the sovereign phone bell)
- GET /cams/health        -> 200 (family camera road)
UP. But STALE — dispatching the deploy heal.
site-health-verdict: UP — the probe found nothing wrong.
run_name=UP · fresh
```

Every road 200; the site genuinely up; the heal correctly dispatched. And the
run labelled `UP · fresh` while its own body said STALE four lines earlier.

Worth separating two things that look alike: those NAS roads answer through the
Funnel perfectly well. What is expired is the tailnet JOIN credential a GitHub
runner needs (#2517) — not the Funnel's serving.

## The cause, and why neither half was wrong alone

The `verdict` step is handed `fail_reasons` and `outcome`, and never `stale`.
So `classifyReasons('')` could only return a constant, `UP · fresh`, and the
workflow's own `case "$V" in UP)` printed a constant, `**UP. Fresh.**`.

Two producers of one sentence, neither able to see the reading it described.
The script's `headline` is printed directly beneath that heading, so the page
carried both claims at once and they disagreed the moment staleness appeared.

## What the workflow budget changed about the fix

The first draft threaded `stale` through a new `env:` entry and spelled out the
reasoning in comments: +10 lines. CI refused it —

```
.github/workflows: 23957 lines, over the ceiling of 23947
```

`workflow-register` freezes that count **down only**, and it sat exactly at the
ceiling. The guard offers "raise the ceiling by hand with a reason", but paying
for my own comments with budget the house means to shrink is the wrong trade.

Reshaping it to fit produced the better design: pass `stale` on the existing
invocation line (net zero lines), and delete the heading's freshness claim
entirely so the script's headline is the ONE producer. The root cause was two
producers; the budget pushed the fix at the root rather than at the symptom.
Safe to interpolate, checked: `stale` is only ever the literal "true"/"false",
assigned from constants at lines 196/198/211 of that workflow, never from the
network.

## The flag coercion, got wrong once

My first implementation used a truthy test, so `'yes'` or `'1'` would have read
as stale. Strict `=== true` would have been worse — the workflow hands this
across a process boundary as a STRING, so rejecting `'true'` puts the original
bug back through the other door. It now accepts the boolean `true` or the
string `'true'` and nothing else. My own test caught the first version.

## Left undone, with a date

The probe's **cadence**. Its runs on 2026-12-08: 04:16, then 2026-12-07 15:03,
04:04, 2026-12-06 22:58 — **9 to 11 hours apart against a ~10-minute design**.
Nothing had observed poetech.us for nearly ten hours, across two merges and two
deploys. DR-0125 §31 names cron throttling as a known constraint ("closer to
hourly at times"), but this is an order of magnitude past that, and a witness
that looks twice a day cannot answer "how many times today?" — the question
DR-0125 was written to make answerable. `re-review: 2026-12-15`.
