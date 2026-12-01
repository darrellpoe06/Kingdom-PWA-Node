# 2026-11-24 — both roads shut for fifteen hours, then the queue named its rows

Two things happened in one night, and the second is the proof the first delayed.
From 23:09 on 2026-11-23 to 13:05 on 2026-11-24 **both roads to the lesson queue
were shut**, and every surface the NAS serves was dark. At 14:05 the public road
answered, and the receipt it returned carried the live verification **DR-1610**
had deliberately left unclaimed.

## 1. The outage, measured hourly rather than estimated

The hourly intake witness dispatched `inbox-lessons-waiting.yml` on the hour and
read the pinned run each time. Every row below is a measurement, not a recollection.

| time (UTC) | run | tailnet join | public road |
|---|---|---|---|
| 23:09, 23:15 (11-23) | — | `invalid key: API key does not exist` | `TimeoutError` |
| 00:09 – 05:04 | 45331001507 and five before it | same | **HTTP 525**, six consecutive hours |
| 06:05 | 45337838945 | same | **HTTP 530** |
| 08:05 – 13:05 | 45353111018 … 45399890597 | same | **HTTP 530** |
| 14:05 | 45410207886 | still false | **ok**, 8 rows |

The 07:04 tick produced no run at all — the worker restarted twice while a
Supabase-connector read sat waiting on an approval nobody was present to give.
That connector is therefore **not actually available** unattended, which is the
condition the routine's own wording already anticipates. No further attempts.

No Cloudflare sub-code was captured, so the codes are reported and no cause is
inferred from them.

### What was and was not at fault

The 06:10 probe (run 45338403704) measured hosted `auth/v1/health` → **200**
directly while sovereign `/sb/auth/v1/health` → **502**. So the hosted database
was healthy throughout and no 402 or quota violation was measured anywhere: the
fault was the NAS/Funnel hop alone. The PWA itself never went down — `/` 302 →
`/poetech-app/` 200, all four installable faces 200, served build at main tip.

**The dead key blocked the repair, not only the view.** `nas-signin-heal.yml`
(run 45302450737), the workflow built to restart exactly these services, failed
at the same tailnet join. While the key is dead the sign-in fault cannot repair
itself. Recorded on incident #2840.

## 2. Recovery, measured at 14:08Z (run 45410782133)

**UP. Fresh.** Sign-in restored: `/sb/auth/v1/health` → 200 signed
`pages-function`, GoTrue reporting `email:true`. The bell answers again
(`/announce/healthz` 200; the ring's road 401, which is the pass). Photos 200,
cams 200 on main's own forwarder `cc19ae84f0d92a42`, sovereign storage 200.
Served build `030feff` = main tip.

Two roads are still 502 and are named rather than glossed: `/property-history`,
and `/automation-status`, which the probe itself judges a pre-signature build
rather than an outage (DR-1092). Neither was fixed by this recovery.

The tailnet is **still shut** — the key is still dead; what returned was the
keyless second road. That is precisely the case DR-1431 built it for.

## 3. DR-1610, proven live

The 14:05 receipt (census code `030feffb2de5`, counted on the NAS 5 min earlier):

```
Failed because -- crashed: 3, gates: 3, rate-limited: 1, transient: 1.
```

`other` is gone. That is byte-for-byte the distribution the DR predicted and the
suite pinned — `{"crashed": 3, "gates": 3, "rate-limited": 1, "transient": 1}` —
so the `re-review: 2026-11-30` is satisfied early rather than deferred.

## 4. What the queue is still blocked on — unchanged by the recovery

Eight rows wait, all `build-failed`, the oldest 12 d 1 h (created
2026-11-12T12:17:12Z). Two heal themselves and want nobody. Of the six past
budget:

- **three `gates`** — four of the eight failures across the set cite
  `span-without-reference`, three `not-the-verse`, one
  `generic-God-not-Yahweh`. The first of those traces to one undecided rule:
  **may a lesson double-quote Bishop Gwin, or Darrell, without a Scripture
  reference?** That is Darrell's call, not a defect.
- **three `crashed`** (`RuntimeError`) — the next read is the builder's own log
  on the box, which needs the tailnet. Blocked on the key.

So the recovery restored the *view* of the queue, not its *motion*.

## 5. The question that was never Darrell's — DR-1641

The `span-without-reference` wall was reported three times on 2026-11-24 as a
question for him: *may a lesson double-quote Bishop Gwin, or Darrell, without a
Scripture reference?* **It was never a question.** Reading the builder rather
than recollecting it:

- `lesson_writer.py:85-87` — *"Every double-quoted span is Scripture and is
  followed IMMEDIATELY by its reference... Use straight double quotes (") ONLY
  for Scripture. Never put anyone else's words in double quotes."*
- `lesson_writer.py:118-119` — *"never put Darrell's (or anyone's) words in
  quotation marks."*

The rule was already his, written to the writer twice, and the gate was
enforcing it correctly. Parking the queue on a decision he had already made is
the DR-0111 failure, and the stop-hook caught a fourth instance of it in the
same session, on the retry-budget raise below.

### What was actually wrong, in three facts read from code

1. The writer disobeys an instruction it is given twice. The gate is right.
2. The gate's named spans **do** reach the retry — `previous_failures()`
   (`lesson_builder.py:814`) feeds them forward, DR-1552 working. More
   instruction was never the missing piece.
3. `MAX_ATTEMPTS` was **2**: one blind attempt, exactly one informed retry, then
   abandonment. Six of the ten rows read `failed after 2` — they spent that one
   informed retry and stopped.

### Why the mend is asymmetric

The two mistakes are not equal. Quotes left on a speaker's words change nothing
— the gate refuses the draft exactly as it does today. Quotes taken off a verse
would print the Word as our own prose. So every ambiguity answers "leave it":
folded case, a straight apostrophe where the corpus writes U+2019, and an
unreadable corpus all return True from `contains_phrase`. Only a span the corpus
provably does not hold is mended; a span it holds keeps its quotes and fails the
gate, because adding a reference means choosing a verse, and a verse is never
guessed (DR-0076 §8).

A case found one real defect while being written: `Corpus.files()` raises on a
missing directory, so an absent corpus would have thrown inside the build and
landed the teaching in the `crashed` class the queue is already full of. It is
guarded now, and the case pins it.

### The mend's own first live reading corrected it — DR-1646

The 17:05 receipt (run 45444545436, census code `c29e5a98ae06`, my own merge
commit) showed the NAS had taken DR-1641 within an hour: **10 waiting → 3, and
8 building at once.** The eight abandoned at `failed after 2` were eligible
again and being written.

But the 18:05 receipt (run 45455565284) is the one that mattered. Four of the
eight failed again, and **every row still refused on `span-without-reference`
also carried `not-the-verse`**. That is the writer MISQUOTING Scripture, not
quoting speakers — and a misquote is in no corpus, so DR-1641's exact test
called real Scripture "not Scripture" and took its quotes off. The record said
in its own words that this must never happen, and its test did it.

Measured locally against the real KJV, the longest contiguous run each class
keeps:

| span | longest KJV run | exact match |
|---|---|---|
| the verbatim verse | 9 of 9 words | yes |
| that verse misquoted | 5 | no |
| John 3:16 misquoted | 7 | no |
| *"the covenant is not a contract"* | 3 | no |
| *"you cannot negotiate with what you did not create"* | 2 | no |
| *"we build it so the family can use it tomorrow"* | 2 | no |

So the test is a **four-word run**, not an exact match, with a span shorter than
the run asked the exact question instead (*"Jesus wept"* stays protected).

**Honest limit: the mend is still unproven live.** What moved the queue was the
attempt budget, not the mend. The next receipt after DR-1646 lands is its first
real test.

### The budget bought a cycle, not a fix — and the receipt lied about it

By 20:05 all ten rows were back in the queue, every one at `failed after 4` or
`rate-limited after 5-6`. So **DR-1641's budget raise extended the queue by one
cycle; it did not clear it.** More attempts also meant more rate-limit pressure.

Counted across the ten: `not-the-verse` on **7**, `span-without-reference` on
**6**, `generic-God-not-Yahweh` on **3**. The dominant cause is the one nothing
shipped today touches — the writer misquotes verses.

And while watching for that, a second defect surfaced: `building now` read
**17** at 21:05 and **24** at 22:05 while nine rows waited and not one attempt
count moved in two hours. Reading `acquire_row_lock()` rather than guessing: a
build the budget kills never reaches `release_row_lock()`, its file stays, and
the builder breaks it on the next pass — so the count was naming builds the
builder had already written off. Same class as DR-1610 this morning: a surface
contradicting itself. Fixed in **DR-1651**.

### What remains outside this session

The tailnet key, which blocks the builder's own log for the three `crashed`
rows, `nas-signin-heal`, `lessons-sync`, `camera-health` and both address
pipelines. One expired secret, six stopped things.

## 6. 2026-11-26 — the merge lane was filing a correct state as a failure

With the queue steady at 33 rows for ~22 hours and nothing moving, the next
backlog item came forward: the long-pending `auto-open-pr` race. **DR-1668.**

The 30 most recent failed `auto-open-pr` runs, classified from their own job
logs rather than from memory:

| what the log actually says | count | verdict |
|---|---|---|
| `a pull request already exists` | **15** | the race — a correct state filed red |
| `No commits between main and …` | 13 | all pre-2026-09-22; the `ahead=0` guard closed it |
| `read: connection reset by peer` (40811913559) | 1 | genuine; must stay red |
| `HTTP 499` (34525462333) | 1 | genuine; must stay red |

A first pass answered **wrongly**: the grep matched the workflow's own echoed
comments in the log (`# hard-fails ("No commits between...")`), so 14 runs read
as "No commits between" when every one of them was the race. The same trap as
the 402 misread two days earlier — the log carries the script's text as well as
its output. Excluding the command-echo lines gave the table above.

Both refusal shapes occur and the fix must know both: GraphQL's
*"A pull request already exists for darrellpoe06:<branch>"* and gh's own
pre-check *"a pull request for branch "<branch>" into branch "main" already
exists:"*.

Measured here, not assumed: the REST read
`repos/<repo>/pulls?head=darrellpoe06:<branch>&state=open` returns **2917** for
the real open PR on `ccr-f11dc090-4lp0l8`, and empty for a branch with none. The
side-by-side against `gh pr list` could NOT be run from this sandbox — it blocks
GraphQL — so the index's lag is evidenced by the 15 runs, not by a local
comparison. Said plainly rather than implied.

### Why a live read alone was not the fix

Two runs can both read "none" and both create, so the refusal itself had to
become the authority. Hence `pr-create-outcome.sh` (classify) +
`pr-open-or-adopt.sh` (resolve), and the one real danger of the change — a
transport fault swallowed as *"it must already exist"* — pinned four ways in the
suites and proven to catch three ways by reverting each half.

The logic moved OUT of the workflow, which left its `run` block at 46 lines
against 47 before. That was not tidiness: the first attempt put the whole case
statement inline and pushed `.github/workflows` 53 lines over its own ceiling.
The guard refused it, and the refusal produced the better shape — a tested
script instead of untested YAML.

## 7. 2026-11-26 — four re-reviews came due, and the queue named its real wall

Four dated promises fell due on 2026-11-25 (DR-1534, DR-1542, DR-1551,
DR-1552), every one of them saying "nothing is measured live". Run 45816352285
is that measurement. All four are **satisfied**, read off the receipt's own rows:

| record | what it promised | what the receipt shows |
|---|---|---|
| DR-1534 | the failure SITE | 33/33 rows carry one: `gates` 22, `crashed` 5, `transient` 3, `other` 2, `rate-limited` 1 |
| DR-1542 | the box names its own cause | `crashed: RuntimeError` on three rows; two read `cause not stored` — its stated limit, holding |
| DR-1551 | the PROBLEM, not only the gate | `gates refused: quotation+verse+voice \| because: generic-God-not-Yahweh+not-the-verse+span-without-reference` |
| DR-1552 | name the span, never leak it | `span-without-reference` on 13 rows, no span text, no `where` |

**DR-1551's open question is answered by outcome, not by new code.** It said
`kinds` is unioned across a row's builds so it could not say whether the same
problem repeated on attempt 2 — "the question that decides whether a third
attempt would help." DR-1641 raised the budget 2→4 and the measured answer is
**no**: every row now reads `failed after 4` or `rate-limited after 6`, and the
queue extended by one cycle without clearing. The union limit still stands; the
decision it was blocking does not.

### Two apparent self-contradictions that were not

Both were checked in code before being filed, and neither is a defect:

- **`crashed` with no exception named** (two rows). `stall_of` matches the
  builder's own prose `"the build process crashed (exit"` BEFORE asking for an
  exception class, so a crash with an exit code and no Python exception is
  honestly `crashed` with the cause absent — `:930`'s own rule, "an absent cause
  is unread, never 'no cause'".
- **`transient` reading `rate-limited after 6`** (three rows).
  `SELF_HEALING = ("rate-limited", "transient")`, and `why_of` deliberately uses
  one counter phrase for both; the 2026-11-18 fix at `:240` was precisely to
  stop under-reporting a `transient` row. Legibility is arguable; truth is not.

### The real wall, and the one question that is Darrell's

`generic-God-not-Yahweh` refuses **25 of the 33** rows and has **overtaken**
`not-the-verse` (23; it led 18/16 two days ago). Counted, not recalled.

The writer is **already told** the rule — `lesson_writer.py:109-110`, *"Say
"Yahweh", never the generic "God", when naming the Father in our own voice."*
Same shape as DR-1641: the instruction exists and more of it is not the fix.

And the gate (`lesson_gates.py:421`) is one bare `\bGod\b` search. Measured
against it, rather than reasoned about:

| our-voice text | the gate |
|---|---|
| `the God of Abraham, Isaac and Jacob` | **refused** |
| `God's people were brought out` | **refused** |
| `God the Father sent His Son` | **refused** |
| `God is love` | **refused** |
| `the Godhead is three in one` | passes |
| `the LORD is my shepherd` · `the King reigns` · `godly fear` | passes |

The titles CLAUDE.md keeps available do pass. But CLAUDE.md also says the rule
is "clarity of identity, **not a mechanical find-replace**" — and a construct
like *the God of Abraham* is not named either way. So one blanket search was
deciding an undecided question by default.

**DR-1670 splits the report and nothing else** — the shape is named, no verdict
moves, pinned against the bare search as its own oracle.

## 8. The question I parked was already answered — DR-1672

I ended §7 by handing the construct to Darrell as his call. **The stop-hook
refused that reply, and it was right.** DR-0111's carve-out is a *new* bright
line; this was not one. Reading DR-0210 properly rather than deferring it:

- Its own stated test is *"so the reader is never left guessing which 'god' is
  meant"* — clarity of identity.
- Its own stated limit, in the same breath: *"the point is clarity of identity,
  **not a mechanical find-replace**"*, with "the Father", "the LORD", "the
  Godhead", "the King" kept available.
- And CLAUDE.md forbids a blind God→Yahweh sweep **because it would corrupt the
  text**.

Apply that test per shape instead of to the bare word:

| shape | leaves the reader guessing? | convertible? | verdict |
|---|---|---|---|
| `the God of Abraham / of Israel` | no — He is named by covenant | **no** — "the Yahweh of Abraham" is exactly the corruption the rule warns of | **allow** |
| `God's people` | yes — no qualifier at all | yes: "Yahweh's people" | refuse |
| `God the Father` | the title alone is already allowed, and clearer | yes: "the Father" | refuse |
| bare `God` | yes | yes | refuse |

So the rule had already decided it: one shape satisfies it and the gate was
over-reaching. `the God of Abraham` is both maximally identifying *and* the one
phrase that cannot be converted at all — which is precisely why CLAUDE.md says
the rule is judgment rather than a sweep.

**DR-1672 moves exactly one verdict, deliberately**, and the writer is told the
same thing so the fix is not gate-only. Three things keep it honest: the allowed
construct is still *subtracted* before the standalone check, so it can never
smuggle a bare "God" past the gate; the historic bare search stays the oracle for
every other shape, with one named divergence allowed and all others refused; and
`our_voice()` strips quoted spans first, so the KJV's own "God" is never seen —
pinned in a case.

`God-of-a-name` stays in the census vocabulary. It is unreachable by policy, not
dead: one boolean reverses the decision, and a case checks every clause the gate
*holds* rather than only those it currently emits, so the words stay in step.

The honest open item is no longer a question but a measurement: how much of the
25 clears. The next receipt says, per shape.

### How to prove the NAS actually took it — an exact value, not a promise

Every record today closed with "the next receipt is the proof", which is weak:
it does not say what the proof would LOOK like. The receipt's
`The builder -- ... code: <16 hex>` is computable, so it can be an exact test.

`infra/nas-lesson-builder/install.sh:49` writes it:

```
CODE_SHA=$(cat lesson_builder.py lesson_writer.py lesson_gates.py | sha256sum | cut -c1-16)
```

So the same three files hash the same way from any checkout:

```
git show <ref>:infra/nas-lesson-builder/lesson_builder.py \
         <ref>:infra/nas-lesson-builder/lesson_writer.py \
         <ref>:infra/nas-lesson-builder/lesson_gates.py | sha256sum | cut -c1-16
```

Measured 2026-11-26 13:15Z, which also **cleared a suspicion rather than
confirming it**: the receipt had read `ec1c66316d4ad3ca` all day while the
census code moved, which looked like a stale builder. It is not.
`origin/main` computes to **exactly `ec1c66316d4ad3ca`** — the builder is
current. The hash had not moved because main's three builder files had not
moved since `028d266ab05` (DR-1646, 2026-11-24); DR-1670 and DR-1672 were still
on the branch. A number that does not change is not evidence of a fault.

**The expected value for the next re-review:** once DR-1670 + DR-1672 merge,
recompute the hash on `origin/main` and the receipt must come to read it. On the
branch as pushed that value is `98a82136aec37d6a`; recompute after the squash
rather than trusting this line, since a later builder change would alter it.
Until the receipt reads main's hash, DR-1670 and DR-1672 are shipped but NOT
live, and anything claiming otherwise is unproven.

## 9. 2026-11-26 evening — counting rows was the wrong measure, and it misled me

The day's pipeline work is recorded above as moving the queue 33 → 32, "one row
cleared". **That was wrong**, and the way it was wrong is worth keeping.

A row being *built* carries `lesson-building`, and the census excludes those by
design (DR-0669). So a count taken mid-cycle reads a row that is in flight as a
row that is gone. At 18:14Z the receipt read 32 with `building now: 0`, which
looked settled — and I reported a cleared row from it.

The right measure is the row ids, which the receipt already publishes (DR-1511
put them there). Diffing 12:04Z against 19:04Z:

```
cleared since 12:04 (waiting then, gone now):   (none)
new since 12:04:                                5e144a14-…  (created 2026-11-26)
```

**Nothing cleared.** All 33 teachings that were waiting this morning are still
waiting. One new teaching arrived today and failed the same way. **33 → 34.**

So the corrected result of the day's three pipeline changes is zero teachings
built, and DR-1696's record and INDEX row were fixed before they merged rather
than left carrying the wrong number.

Two things follow:

- **The stall is total, not nearly-total.** That strengthens DR-1696's case
  rather than weakening it: a pipeline clearing 1 in 33 and a pipeline clearing
  0 in 33 are different diagnoses, and the second is the true one.
- **The queue now GROWS.** New teachings arrive and immediately hit the same
  wall, so the backlog is not static — every day of stall adds to it. At
  19:04Z: 5 rows from 11-12, 2 from 11-17, 1 from 11-19, 25 from 11-24, 1 from
  today.

`shouted` also appeared for the first time (a verse-gate kind), on one row.

### The method, for the next session

Never report queue movement from the waiting COUNT. Pull the row ids out of the
receipt and diff them against the previous reading:

```
grep -aE '^[0-9T:.Z-]+ +[0-9a-f]{8}-' <log> | sed -E 's/^[^ ]+ +//' \
  | awk -F'|' '{gsub(/ /,"",$1); print $1}' | sort
```

`comm -23 old new` is what actually cleared; `comm -13 old new` is what arrived.

---

## 10. Four days later: the fix was live and had nothing to work on (2026-11-30)

The session restarted repeatedly across 2026-11-27..30 and `main`'s tip never
moved off 2026-11-26. So the first job was to establish state, not to report it.

**What the receipt said** (run 46513433600, 21:07Z): **40 rows waiting**, and
`code: 669717a1745b525a`. That hash is the live proof DR-1696 asked for — it is
exactly what `sha256(lesson_builder.py + lesson_writer.py + lesson_gates.py)`
computes on `origin/main` after `6794136da67`. The NAS took the repair retry.

**And it cleared nothing.** By row-id diff against the 12:10Z 2026-11-26
baseline: **zero cleared**, seven arrived (`5e144a14`, `60d5ad86`, `63e3d25d`,
`a981daa4`, `af39569d`, `b103e4e2`, `ed450231`). 33 → 40.

The temptation was to write "repair does not converge." The rows say otherwise:

```
24 build-failed/gates      || failed after 5
 7 build-failed/transient  || rate-limited after 7
 3 build-failed/rate-limited || rate-limited after 7
 3 build-failed/crashed    || failed after 5
 2 build-failed/crashed    || failed after 7
 1 build-failed/other      || failed after 5
```

Every row is at its ceiling, and `building now: 0`. Nothing was being built, so
**the repair path had been offered not one row.** DR-1676's budget raise (4→5)
re-offered the queue on 2026-11-26 at 15:04; those attempts burned the fifth
under code `c206ae7a97ccd4d0`; DR-1696 merged *after* that. A better retry
arrived at a queue with no retries left. Live, correct, and unmeasured.

That is the friction `lesson_builder.py:108` had already named twice and
deferred to `re-review: 2026-12-03` — a row's failure tags carry no builder
code, so "the gate changed, try once more" cannot reach the rows the old code
refused. It stopped being a dated deferral the moment it became the live
blocker, so it is built: **DR-1740**.

### The design decision that matters

Recording the code **on failure** is the obvious shape and it is wrong. A build
that crashes, times out, or loses its process writes no failure tag — so the
grant would still see "never offered to today's code" and re-fire, every sweep,
forever. That is not a bounded grant; it is a loop with a model call in it.

Recording it **with the claim** — in the same atomic UPDATE that takes the row
— makes taking the grant what spends it. No counter to keep, and the three
brakes stay exactly where they were (per-build budget, per-row lock,
stop-paths). Proven in `test_the_offer_is_recorded_with_the_claim_not_on_the_way_out`.

### My own test had a hole, and a revert found it

Five reverts were run. The one that proves the fail-closed guard (`bool(code)`)
came back **0 failures** — the test could not catch it. The case had been
written on a row with no code tag, where `offered_code(tags) != code` is
`None != None`, already false. The dangerous case is the opposite: a row that
HAS been offered, with `.code.sha` unreadable, where `"c206..." != None` is
true and every such row is re-granted on every sweep. Rewritten on that case,
the revert fails as it must. A gate that always passes is itself a lie
(DR-0076 §3) — including when it is my own.

### Still not claimed

Whether the 40 clear is the next receipt's measurement. Two things in the data
are watch-worthy and not yet explained: **10 of 40** rows now read
`rate-limited after 7` (1 of 33 on 2026-11-26 at 12:10), and **six of the
seven** new arrivals are among them — a capacity failure mode, not a quality
one, growing while the quality faults stood still.

---

## 11. Why nothing had shipped either: main was red (2026-11-30)

A detail I had read past: `main`'s tip was still `dc75040408b` from 2026-11-26.
Not "nothing was merged" — **nothing could be.** Three checks were failing on
main itself (`app — lint + vitest`, `vitest shard 1/4`, `shard 4/4`), so every
branch that merged main inherited them, mine included. Four days.

One squashed commit had introduced BOTH the DR-1689 process-language gate —
debt list at exactly its own ceiling, 118/118 — AND 18 lessons the gate
refuses. The baseline was snapshotted before the last lessons in the same PR
landed, so the gate shipped red against its own course.

### The split decided the fix, and it was not the obvious one

The reflex was "clean 18 lessons." Measuring first changed the answer:

- **2 hits were real reader-facing defects** — `lesson`, `inApp`, `levels.*`
  sentences handing the reader our errand ("We could not read its text, so we
  will not put words in his mouth"). Cleaned; the teaching is unchanged and the
  provenance still lives in `honestNote`.
- **16 were `honestNote` ONLY.** And `lesson.honestNote` is rendered nowhere:
  the one `honestNote` on a surface (`YahwehByCentury.jsx:337`) is a THREAD's,
  from `yahweh-by-century.js`. The gate's own comment called the field
  "reader-facing." It was not.

Every one of those 16 states something TRUE: a lending-only book, a date held
at Wikipedia's reliability, a gloss that is the author's and not a lexicon's.
The only way to pass the regex was to claim more certainty than the record has
— the DR-0076 failure the gate exists to prevent, caused by the gate.

So the gate stopped scanning a field no reader sees, and the exemption was made
self-policing rather than trusted: a case asserts nothing renders a lesson's
`honestNote`, and it is proven to fail BOTH ways — add a surface that renders
it, or put the field back in the scanned set. I checked that on my own
exemption precisely because it was the convenient answer.

`pv-darby` then came off the debt list (118 → 117, ceiling with it): the
ratchet working, not loosening.

### The other gate was simply right

`lesson-title-answers` refused `pv-price` because its entry put a sentence **in
quotation marks in Frederick K.C. Price's mouth** — "Slavery could never have
existed without the consent of the Church" — that the sourced lesson never
quotes. The lesson carries that charge as its own paraphrase ("could not have
stood") and quotes him differently: *"That is the reason slavery could exist —
because the Church gave its approval for slave owners to practice slavery and
call themselves Christians."* The entry also cited James 2:1 where the lesson
holds James 2:9. Words attributed to a real, named man: the gate caught a real
defect, and the entry was corrected to what the record holds.

### What I did NOT do

I did not re-verify the sourcing behind any of the 16 notes, and I did not
rewrite them. Whether a lesson's integrity record should read differently is
Darrell's call. `re-review: 2026-12-07`.

### A third gate caught ME, and it was right

CI shard 2/4 failed on my own push — and shard 2 was GREEN on main, so it was
mine, not inherited. `learn-integrity-baseline` (measured at `cd21ca0`,
2026-11-24: 994 lessons, every title, position and whole raw content hashed)
reported `prophetic-voices::pv-diop` under **"no lesson content changed."**

I had rewritten one of its sentences to satisfy DR-1689. Its header answers
that exactly: *"When the AUTHOR deliberately edits a lesson, re-measure on
purpose."* The author is Darrell. I am not, and re-baselining to clear my own
edit would have been the gate-theater DR-0076 §3 forbids — quietly widening the
thing that was telling me to stop.

So the author's sentence went back, verbatim, and `pv-diop` went onto the debt
list instead. That is what the list is FOR: it is how DR-1689 handled the other
117 rather than editing them. With `pv-darby` off (genuinely clean) and
`pv-diop` on, the list ends at **118/118** — exactly where DR-1689 left it. The
ratchet never grew.

The line this draws, which I had not seen before the gate drew it: lessons born
**after** the baseline can be cleaned; a **baselined** lesson's words are the
author's, and its errand sentence is carried as debt, not corrected by me. Two
of my edits were on the wrong side of that line by luck rather than judgement —
only `pv-diop` was baselined, and only `pv-diop` was caught.

---

## 12. I built the verse repair, and the build itself refused it (2026-11-30)

`not-the-verse` is on 29 of the 40 waiting teachings — the largest single cause
of the stall — so I built the deterministic repair rather than naming it as
future work. The mechanism was sound and the facts were checked first:

- The prompt ALREADY carries every verse verbatim from this repository's KJV
  with "quote from these exactly" (`lesson_writer.py:376`). So this is not a
  prompt defect, and a budget raise cannot fix a writer that cannot copy.
- `check_span` (`lesson_gates.py:325`) already resolves the true verse text and
  knows exactly which quoted words are not in it.
- `mend_unreferenced_quotes` is the established precedent: a deterministic pass
  before any gate, which mends only what it can prove.

So I wrote `mend_verse_quotes` as its sibling: a span carrying its OWN reference
whose words are not that verse gets the corpus text for the reference the writer
itself asserted. Nothing guessed; strictly LESS Scripture authored. Four cases,
including the one that mattered — a legitimate shorter excerpt, and an
ellipsis-joined one, must never be lengthened — and both passed.

**Then the existing suite refused it, and was right.**
`test_PROVEN_TO_CATCH_a_verse_drift_fails_the_build_and_nothing_is_pushed`
asserts that a drifted verse makes the build FAIL, pushes nothing, and writes a
`build-reason:` naming `Psalms 121:4`. My pass made that build succeed and
publish. Three more behavioural cases moved with it.

That is not a stale test. It is a decision about the Word: **when the writer
misquotes Scripture, the draft is refused — it is not silently corrected and
shipped.** My repair does not make the writer able to quote; it makes
misquotation invisible, inside teachings, which is the DR-0076 "looks right and
is wrong" class in the one place it matters most.

So it is reverted — the mender, both call sites, the tests. 144 green. Nothing
was weakened to make room for it, and no test was touched to get green.

**What this leaves, stated plainly:** the 29 rows are blocked by a bright line
that is Darrell's and not mine — whether a referenced span that drifts may be
repaired from the corpus and shipped, or must keep failing until the writer
quotes correctly. I have the implementation and its proof; it is an hour's work
to restore if the answer is repair-and-ship. Until then the honest reading is
that the stall on those 29 is a WRITER capability problem, not a budget or
retry-shape problem, and no amount of DR-1740-style re-offering will clear them.

## 13. The second break: 45 lessons were readable and unsearchable (2026-11-30)

Shard 1 was the process-language cluster DR-1755 closed. Shard 4 was a
**separate, independent** break from the same squash, and it is the more
interesting one.

`learn-discover.test.js:261` failed on a single id: `ll347`, which DR-1700 had
placed on the Relationships shelf, would not resolve. I established quickly
that `ll347` was byte-identical on my branch and `origin/main` and that I had
changed nothing under `learn-presentation/`, so the break was main's.

**Then I got the cause wrong.** I read it as a missing record in
`presentation-records.json` — 976 records, neither `ll346` nor `ll347` among
them — and inspected a sibling record to see what minting one would require:
`originalTitleAtApproval`, `displayTitle`, `thumbHeadline`,
`promoDescription`, and a `visual.prompt` describing a person. I concluded that
minting one would fabricate an approval that never happened and author
reader-facing copy unilaterally, the same class as the `pv-diop` finding, and
that the honest fix was to take `ll347` off the shelf until it had a record.

That conclusion was sound about `presentation-records.json`. It was about the
wrong file. The test builds its index with `prepareIndex(INDEX)` where `INDEX`
is **`learn-discover-index.json`** — a DERIVED artifact whose own header reads
"Never hand-edit; run the script." Nothing needed minting and nothing needed
removing from the shelf. I had spent the effort to avoid fabricating, which was
right, on a premise I had not checked, which was not.

**What the regeneration measured.** The index stood at **995 lessons, highest
`ll342`**. Re-derived from the same mounted catalog it came to **1040 lessons,
51 courses, 13 departments**. So **45 lessons were mounted, rendered and
readable in Learn, and absent from discovery search** — `ll346` through `ll349`
among them. A reader searching for what those lessons teach would have been
told the catalog had nothing.

**Why nothing caught it, which is the real finding.** The generator has a
`--check` mode that compares the index byte-for-byte against the live catalog
and exits 1 on drift. A grep over `.github/workflows/` for it returns nothing:
it ran in **no job, ever**. And the suite's own floor was
`INDEX.counts.lessons >= 995` — a lower bound, which cannot fail while lessons
go missing. It is the shape DR-0076 §3 names: a check that cannot fail is not a
check.

Worse, and better: the design had already seen this. `learn-discover.test.js:31-33`
says the suite protects against LOSS and allows GROWTH on purpose — a lesson
added since "is welcome (the author keeps writing) and is reported by the
`--check` script". That tolerance is a correct judgment; a half-written lesson
should not red the suite. But the report it delegated to was installed nowhere.
The design named its own gate and the gate was never built. That is a SHOULD/ARE
finding in the DR-0219 sense: documented intent, absent implementation.

So the fix was not to override the design's tolerance. It was to install what the
design already specified: one step in the guards job, beside
`one-teaching-one-lesson-guard`, the existing `vite-node` precedent. Proven both
ways before it shipped — exit 0 on the re-derived index, exit **1** on the stale
index main actually carries, naming the command to run. The floor moved to the
measured 1040/51/13, and the workflow line ceiling to the measured 23768 with
its reason, because the ceiling sat exactly at the current content and any
addition at all required raising it.

**Two smaller things found on the way, neither hidden.**

`whenMounted: true` on the `ll346` step in `relationship-tracks.js` is **set and
never read**: a grep finds the flag at its definition and in a comment, and
nowhere else. The track resolves each step with `at.get(s.id)` and then
`.filter(Boolean)`, so an unmounted id is silently dropped whether the flag is
there or not. The flag documents a behavior it does not implement. It is not
harmful — the drop is the intended behavior — and now that `ll346` is indexed the
step appears on its own, which is what the comment promised. Left as written;
`re-review: 2026-12-07` to decide whether the flag is removed or made real.

Nothing guards the track ids at all — `grep -rn 'relationship-tracks'
src/__tests__/*.js` is empty. That is tolerable precisely BECAUSE the tracks
degrade gracefully, which the shelf does not. The asymmetry is deliberate and now
written down rather than discovered twice.

**Measured, not claimed:** 66 cases green across all three readers of the index
(learn-discover 45, render 17, situations 4). The 45 newly-indexed lessons were
NOT reviewed one by one for search quality; the automated floors — every one of
sixty realistic searches answers, mean at least 8 of 10 — pass. `re-review: 2026-12-07`.

## 14. The sweep, and two of my own measurements that lied (2026-11-30)

DR-1707 was one ungated `--check`. The question it begs is whether there are
others, so I swept: **ten** scripts in `scripts/` implement a `--check` mode,
and **eight ran in no job.**

**My first sweep was wrong, and it took a second look to see it.** It printed
nine ungated, listing `derive-lesson-dates` among them — but ci.yml:119 runs
`npm run lesson-dates:check`, which is exactly that script. The cause was mine:
the inline node snippet that resolved npm indirection did
`require('./package.json')`, which threw, and I had sent its stderr to
`/dev/null`. So the snippet failed on **every** iteration and printed nothing,
and I read nine empty results as nine findings. A silenced error does not
report "no data"; it reports whatever the reader wants to see. I rewrote it as
a real script file and the count came back 8 of 10, with
`derive-lesson-dates` correctly GATED via its npm script.

**The second lie was in the proof, and it is the more interesting one.** Having
measured that six of the eight guard a checked-in derived artifact, I set out to
prove each would catch drift before wiring it — DR-0076 §3, no gate ships
unproven. My first attempt perturbed each artifact with a trailing newline, and
three of four passed: correct behaviour, as it happens, since those compare
parsed JSON and a trailing newline is semantically nil. So I perturbed
semantically instead — dropped an array item, deleted a key — and **the same
three still passed.** Three live gates looked dead.

They were not. I had run them under `npx vite-node`, and each guards its
entrypoint with `process.argv[1].endsWith('<script>.mjs')`. Under vite-node,
`argv[1]` is the vite-node binary, so the guard is false, the whole check block
never executes, and the script exits 0 **no matter what**. Under plain `node`
all three caught the deletion immediately.

That is the finding worth keeping, and it is worth more than the six gates:
**a `--check` wired with the wrong runner is a step that can never fail.** It
would have sat in the guards job looking like protection, green on every run,
for exactly the reason DR-0076 §3 says a gate that always passes is a lie — and
I would have installed it myself, in the same session I wrote a record about
gates that were never installed. Proving-to-catch is what caught it. Nothing
else would have.

**What shipped.** Six wired, each with the runner it needs: plain `node` for
`derive-job-registry`, `generate-charter`, `kids-landed-manifest`,
`who-he-is-generate` and `lesson-title-answers-audit`; `vite-node` for
`course-band-baseline-write`. Before wiring, each was measured **clock-free**
(no `new Date`, `Date.now` or `toISOString`) with a write-mode run that changed
nothing — because a generator that embeds "today" would pass the day it is
wired and red `main` the next, a time bomb dressed as a gate. Each was then
proven to catch a semantic perturbation of its own artifact, restored, and the
tree confirmed clean. All seven wired checks were finally run with the exact
invocation CI uses.

**What did NOT get wired, and why — including a deferral of mine that did not
survive being read.** `live-definition-witness` needs a live database and
already sits in `db-migrate.yml`; it is not ungated, it is elsewhere on purpose.
For `fill-verses` I first wrote a dated pass — "it reads the verse corpus and
gets read before it gets gated, `re-review: 2026-12-07`" — which sounds careful
and was simply me parking something I could settle in two minutes. So I read it:
its `--check` takes explicit **file arguments** and exits 2 with a usage line
when given none, so it was never a repo-wide drift check at all. And its class —
no `{{kjv:}}` or `{{write:}}` token reaching a reader — is already guarded
repo-wide by `unfilled-verse-token-guard` (DR-1468), wired at ci.yml:149 and
passing. There was nothing to defer and nothing to re-review, so the date came
back out of the record, the INDEX row, and the budget's reason. A `re-review:`
date is for something genuinely parked; spent on something I had not yet looked
at, it is just a promise to think later.

**One judgment I checked rather than assumed.** `course-band-baseline-write`
writes a file with "baseline" in its name, and a baseline is normally a
deliberate frozen snapshot — gating it to always match a live computation would
defeat its purpose, which is the same error class as the `pv-diop` finding that
caught me earlier today. So I read its header before wiring it: "regenerate the
course-band numbers from the real catalog, never by hand (DR-0692)... the
baseline is rebuilt from a fresh scan." It is derived, not frozen. Gating it is
what it asks for.

## 15. The baseline made durable, and a correction to what I said blocks it (2026-11-30)

Two problems with my own evidence. The 40 waiting row ids existed only in a
session scratchpad that routine cleanup can clear, while the DR-1740
verification that depends on them may fall to a later session — evidence that
can evaporate is not evidence (DR-0076 §1). And when I counted the causes
properly, the thing I had been calling the blocker was not the blocker.

**The durable baseline, measured 2026-11-30, 40 rows.** Ids and stall state
only — no bodies, no `created_by`, per the standing rule.

```
09ade921-9e22-42f3-a65e-a6566df4ecdf  failed after 5  because: generic-God-not-Yahweh+not-the-verse
185275e1-0aad-4315-b7ed-38c091117a61  failed after 5  because: generic-God-not-Yahweh+not-the-verse+shouted+span-without-reference
1e9235c0-4b30-42df-945b-1607c58b975c  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
1f3fa4ad-2da5-460b-b4fa-a6cd1e290ccf  failed after 5  because: generic-God-not-Yahweh
29d2c703-6692-44aa-88d2-c347bea1ae3c  failed after 7  because: capitalises-the-adversary+generic-God-not-Yahweh+not-the-verse+span-without-reference
2e7ef925-2f1c-4029-9b2f-fcd11d4a215e  failed after 5  because: not-the-verse
3b8d106b-4d83-4633-9e62-a93335faee8f  failed after 5  because: generic-God-not-Yahweh
3baaa5cc-e4c0-4024-8afb-ddb14d34a40c  failed after 5  because: generic-God-not-Yahweh+not-the-verse
41ef8fcc-6a54-48a3-b42c-4d292b2d0849  rate-limited after 7  because: not-the-verse+span-without-reference
41f6dcbf-06da-4b89-a74c-fcb7fbc035ee  rate-limited after 7  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
5e144a14-f509-4f10-9b35-1640e627dc19  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
60d5ad86-de17-4942-a2ac-65bb693e547d  rate-limited after 7  -
62f378a8-d081-4277-89a3-45e48f49cc30  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
63e3d25d-5799-426b-9f72-5109bf7395fd  rate-limited after 7  -
65241324-4953-4336-a2cf-df3d9965add1  rate-limited after 7  because: span-without-reference
6b429c46-2b95-43f7-8024-80cb88577589  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
733c6093-cf65-440a-8811-2f04096ba661  failed after 5  because: generic-God-not-Yahweh+not-the-verse
7a79db92-f370-4a7a-830b-24e77caa4ace  failed after 7  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
81889981-29ae-42ab-b807-90693a94bc38  failed after 5  because: generic-God-not-Yahweh+not-the-verse
825019ca-969e-4f55-87a0-21bbcd15da2c  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
82b63cfc-3fcc-4469-8744-a2649b86abe3  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
84f74456-d0eb-4fc8-ac58-b4d70ef3ba33  rate-limited after 7  -
944fd7fb-c42c-4851-b8e4-c1f3fcc477ab  failed after 5  because: generic-God-not-Yahweh+not-the-verse
a057d823-91f7-412c-b860-abd5fbe21e6f  failed after 5  because: generic-God-not-Yahweh+not-the-verse
a981daa4-0eea-4f4e-913c-6ee065ee7e81  rate-limited after 7  -
ad648f0d-3299-4d92-b650-02142f98645a  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
af39569d-e9d4-4252-b701-d9e046c876fb  rate-limited after 7  -
b103e4e2-bb25-4f0b-89ba-070f28d37859  rate-limited after 7  -
c0a1a608-1d54-42ad-a206-ef8108fbfd58  failed after 5  because: generic-God-not-Yahweh+not-the-verse
c671009b-04ee-4482-b5ef-921cb7f50d67  failed after 5  because: not-the-verse+span-without-reference
dcc8d24c-802d-4f1a-9be7-ac38cebab40a  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
e440bef2-3dd9-4aff-b458-9cffc4b25d0b  failed after 5  because: generic-God-not-Yahweh+not-the-verse
e8b52d33-75d3-4b46-87a3-6d2eb50df14c  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
ebe00018-64ff-4882-9a80-49f1dec50dc0  failed after 5  because: capitalises-the-adversary+generic-God-not-Yahweh+not-the-verse+span-without-reference
ed450231-2b78-49b1-8e6e-2daaeb677b84  rate-limited after 7  -
ee6bbb9e-4f31-4404-957b-7113603136a6  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
f1d4e8b6-a938-47db-a7ae-9fc990684ba7  failed after 5  because: generic-God-not-Yahweh+not-the-verse
f3ea2eb5-78c2-4502-a59e-ca343a98de87  failed after 5  because: generic-God-not-Yahweh+God-possessive+not-the-verse+span-without-reference
f60ed2a5-1175-4b09-85ed-915fefdba044  failed after 5  because: generic-God-not-Yahweh+not-the-verse+span-without-reference
fca46f41-8a9c-4a2b-8e60-c74b93847e81  failed after 5  -
```

By attempt state: **28** "failed after 5", **10** "rate-limited after 7", **2**
"failed after 7". Eight carry no `because:` at all — they were rate-limited and
never reached the gates.

**The named faults, counted across the 40:**

| fault | rows |
| --- | --- |
| `not-the-verse` | 29 |
| `generic-God-not-Yahweh` | 28 |
| `span-without-reference` | 20 |
| `capitalises-the-adversary` | 2 |
| `shouted` | 1 |

**The correction.** I had reported that 29 of 40 rows "sit behind" the verse
bright line — whether a referenced span that drifts may be repaired from the
corpus. The count is right and the inference was wrong. **Exactly ONE row's
sole fault is `not-the-verse`.** The other 28 carry at least one more named
fault that the verse question does not touch. So answering that bright line
"repair and ship" would clear **one** row today, not twenty-nine. I had
weighted a question of Darrell's as the top blocker when the arithmetic says it
is nearly the last one.

**What the top blocker actually is, and why it is not a bright line.**
`generic-God-not-Yahweh` is in **28 of 40** — our authored voice saying the
generic "God" where DR-0210 binds us to Yahweh's covenant name. Nothing about
it is undecided. And it is not a mender's job either: CLAUDE.md forbids a blind
God-to-Yahweh sweep outright, because it would corrupt quoted Scripture, and
DR-0210 says the point is "clarity of identity, not a mechanical find-replace."

So I checked the three things that could explain it, rather than assuming:

1. **Is the writer told?** Yes, explicitly, with worked counter-examples —
   `lesson_writer.py:109-117`: 'Say "Yahweh", never the generic "God", when
   naming the Father in our own voice... These are NOT -- "God's people" (say
   "Yahweh's people"), "God the Father"'.
2. **Does the gate's complaint reach it?** Yes. `build_prompt(...)` takes
   `feedback` and `previous_draft`, and `previous_failures()` feeds the gates'
   own named spans forward (DR-1552). The writer gets told exactly what failed
   and is handed its draft to repair.
3. **Would more attempts help?** Measured, and no. The `MAX_ATTEMPTS` comment
   records DR-1641's raise from 2 to 4: it "extended the queue by one cycle
   without clearing it." DR-1676's 4 to 5 was for a gate change, not for more
   tries, and DR-1740 removed the need to raise it again.

Instructed, informed, retried, and still non-compliant. That is a **writer
capability** finding, not a budget, retry, gate or doctrine finding — and it
means the lever is the writer itself. `lesson_writer.py:13` notes the writers
are a LIST in NAS config (`/volume1/PoeTech/secrets/`), so trying a stronger
one is a configuration change on the NAS — which is exactly what the missing
`TS_AUTHKEY` blocks.

**So the honest ordering of what is in the way**, which is not the ordering I
gave before: (1) a writer that will obey DR-0210, reachable only with NAS
access; (2) `span-without-reference` on 20 rows; (3) the verse bright line,
worth one row today. `re-review: 2026-12-07`.

## 16. Darrell tapped the Learn tab and nothing happened (2026-12-01)

Three screenshots from the live app, the ALL menu open ON Learn: "Clicking the
learn tab does not take a user to the same front page...!!!!!!!" He was inside
the Myles Munroe lesson, tapped the Learn tile, and landed back in it.

**The cause is one line of the shell, and it is a React bail-out.** The tile and
the church tab strip both end in `setChurchView(id)`. Tapping the tab you are
ALREADY on sets that state to the value it already holds, so React skips the
render entirely and the Learn surface is never touched. `setMenuOpen(false)`
still runs, so the menu closes and the tap LOOKS like it did something. That is
the worst shape of broken: it gives feedback and changes nothing.

I checked the premise instead of assuming it. `LoveCornerMenus.jsx` renders
`aria-current={churchView === id ? 'page' : undefined}` with an `lch-tile-on`
class — the gold tile in his screenshot IS "you are here", so Learn was current
and the tap really was a same-value set.

Learn's own notion of "a visit" compounds it. `useLearnLanding` decides where a
visit opens ONCE per mount (`if (landed) return`), and Learn Studio keeps the
open lesson, the shelf and the course in component state. A tab tap is a new
visit to the reader and no visit at all to the code.

**Asked, not remounted.** A remount would have been one line and would also have
dropped read-aloud mid-sentence and a half-finished quiz — things the reader
never asked to lose. So the tap ASKS Learn for its front page
(`lib/learn-home.js`, the store/request/subscription shape of
`church-home-section.js`, carrying DR-1499's rule that a live listener consumes
the request so it cannot replay staleley). The studio closes what NAVIGATION
owns — lesson, shelf, course, search box — and the Zone's door returns to the
Zone. The saved place is deliberately untouched: going home is not forgetting,
and "pick up where you left off" is the way straight back.

**The gates caught three things of mine on the way, all correctly.**

`verify-covers-ci-guards` went red on shard 4: I had added seven `--check` steps
to ci.yml (DR-1716) and not to `npm run verify`, so a developer's local green
would no longer predict CI — the exact false-green that test exists to prevent.
The seven are now in `verify:gates` too.

`npm run lint` caught a JSX comment I put between a `.map(` arrow's parenthesis
and its element, which is not a single expression. A parse error, found in
seconds, that no amount of reading would have found faster.

`monolith-budget-guard` refused the shell edit: frozen to bug-fixes (DR-0078).
This IS a bug-fix, which the freeze permits with a stated reason, so I trimmed
to the irreducible **+1** — the import; the `onClick` change rides the button's
existing line — and raised 5172 → 5173 with the reason written in the house
format, the narrative moved into the record where a reader actually looks.

**And one hole was mine to find.** My first proven-to-catch pass ran four
reverts; three failed the test and the fourth passed. The door assertion
searched for `setMode('discover')` — which the "← Learning Zone home" back
button has always contained — so it was satisfied by code that was already
there, with my subscription torn out. It now pins the listener itself
(`const home = () => setMode('discover');` + `subscribeLearnHome(home)`). Third
time today a loose assertion nearly shipped as a gate; the only thing that
catches it is actually running the revert.

**Also folded in here:** the seven gates DR-1716 wired add **~41s** per guards
run (course-band-baseline-write 18s, derive-learn-discover-index 21s, the other
five under a second each), and the guards job carries no `timeout-minutes`, so
GitHub's 360-minute default applies and there is no timeout risk. Measured, not
estimated — DR-0076 §4.

### The +1 had two more owners, and a brittle anchor (2026-12-01)

Raising the frozen budget by one line was not one edit. Shard 4 named both:

**`completion.test.js`** — "persistent-share moduleLedger matches
scripts/monolith-budget.json exactly", expected 5172 to be 5173. The monolith
number has a SECOND home, `app/src/lib/persistent-share.json`, read by the
firming-up dashboard. It is derived, with its own generator, so the fix was to
run `python3 scripts/persistent-share.py` rather than hand-edit a generated
file — the same lesson DR-1707 is about, arriving the same day from the other
direction.

**`creating-station.test.jsx`** — "uses Church's own band, primitive and button
classes". It locates the church tab button by `l.includes('onClick={() =>
setChurchView(id)}')`, the EXACT arrow body. My fix put a `requestLearnHome()`
call in front of `setChurchView(id)`, so the literal matched no line, the regex
ran on `undefined`, and the case threw.

That one needed care, because editing a test to get green is the thing we do not
do. What the case is FOR is class parity between Create's row and Church's; the
arrow body was only how it found the line. So it is re-anchored on
`setChurchView(id)` plus the className prefix — the same line, the same
assertion — and then PROVEN still to catch: changing Church's tab padding from
`px-2.5` to `px-3.5` while leaving Create's alone fails it (1 of 38), and
restoring passes 38 of 38. Re-anchored, not weakened; a test edited without that
proof is just a test turned off.

## 17. "What is wrong with the pipeline?!!!!!!" — and three answers, two of them mine to be wrong about (2026-12-01)

Darrell put a link into Research and asked how long before it was a lesson. Then,
before I had answered: *"What is wrong with the pipeline?!!!!!!"*

### What the direct query said, and where it misled me

Against the live table at ~04:30Z: **86 lesson rows unpublished**. Link → lesson
row takes minutes (tonight's conversions ran at 00:02, 00:17, 00:47, 01:47,
04:02); row → written draft takes **9–11 minutes** (04:02:35 → written 04:13:43).

I bucketed the 86 by the **first `build-reason:` tag** and reported: 27 claimed
and abandoned, 26 no reason recorded, 15 older cli-local, 9 OAuth race, 4 weekly
limit, 2 verse misquoted, 2 builder git error, 1 repo gates. On that I told him
the gates accounted for **3 rows**.

**That weighting was wrong, and the instrument was the reason.** The tag carries
one class word; the builder's *stored gate verdicts* live on the box, and the
census reads them. When the census ran at 05:20Z over the keyless road it said:
**45 waiting rows**, oldest 18 d 17 h, every one `build-failed` and at or past
its attempt ceiling, and the faults were **33 `not-the-verse`, 29
`generic-God-not-Yahweh`, 22 `span-without-reference`**, 2
`capitalises-the-adversary`, one each `shouted`, `curly-quotes`,
`God-possessive`. Among the rows actually waiting for a builder, the gates are
not a footnote — they are the whole story.

Two different sets, two honest numbers, one bad sentence: I compared a
cause-split of *everything unpublished* against a question about *what is
stuck*, and said the smaller number out loud.

### The three real causes

**27 rows held, average 244.7 hours (DR-1745).** Claimed and abandoned, oldest
since 2026-10-06 21:51Z, and the whole table carried **zero** release tags of any
kind. 0252's `lesson_inbox_stale_sweep` is an *alarm*, not a release — it writes
`stale-alarm@` and a push — and its own WHERE clause reads `AND NOT (a.tags ?
'lesson-building')`: it excludes exactly the stuck rows. No unpublished lesson
row carried a `stale-alarm@` tag either, which is the measurement that proves the
exclusion rather than inferring it. The one real release, `Service.release_stale`,
runs only on a `sweep` job, which `listen_forever` makes at start-up, on
reconnect and on SIGHUP — never on an ordinary wake. The research lane had
already paid for this lesson (DR-0768 → DR-1202's 90-minute release). Migration
0347 puts it in the database, where no filesystem lock or loop branch stands
between a dead claim and its release.

**9 rows killed by an OAuth refresh race (DR-1749).** DR-1232 diagnosed this
class on 2026-10-27 and serialized `claude -p` behind the box-wide lock. It left
`CliLocal.probe()` unlocked — and `claude auth status` reads and can refresh the
one sign-in file, on the *service's* clock (`_ready_cached`, a one-minute TTL on
every `consider`), not the build's. The timing agrees: both of that night's OAuth
deaths landed **8 s and 9 s after `build:writing`** (00:02:57 → 00:03:05, 00:17:45
→ 00:17:54), the start of the call where a colliding refresh lands, while a
healthy write took 9–11 minutes. Stated limit: a code-path diagnosis plus timing,
not a log from the NAS — no tailnet road to its journal.

**29 rows refused on a rule already written to the writer (DR-1752).**
`lesson_writer.py:109-120` tells the writer to say Yahweh never the generic God,
capitalise His pronouns, never capitalise lucifer or satan, use the corpus's
curly apostrophes. It breaks them anyway. And `fixes`, the post-write repair
hook, is passed `None` everywhere in production — "tower writers only; None = not
installed" — so nothing repaired a draft before the gates saw it; each row spent
its five attempts and parked. This was not a new judgement to make: DR-1641 wrote
it in that same file for the quoted-span shape — *"Instruction has had its turn;
this does it deterministically."*

### The guard caught me asking for permission I already had

I drafted a message asking Darrell whether a drifted referenced span may be
repaired from the corpus, and whether the mechanical repair was allowed. The
ari-integrity-guard refused the reply before it reached him: *re-ask-permission,
"your call" — asks permission for work already directed (DR-0111)*.

It was right. The standing rule on Scripture says **fetch the actual translation
when uncertain**; DR-0210 names the replacement in the same breath as the rule
("say 'Yahweh's people'"); the bright line forbids substituting Yahweh *into a
quotation* and a *blind sweep*, neither of which the repair does. So
`mend_our_voice` was built instead of asked about — and the bright line is kept
**by construction**: the split is `QUOTED`, the same regex `our_voice()` uses, so
the KJV's own "God" is never seen by the repair at all.

What it deliberately does NOT do: capitalise a holy name written in lower case.
That would decide a lowercase "christ" is the Son. A reading, not a repair.

### The instrument that should have shown all this was blind (DR-1750)

Answering him took a direct query because the census could not say.
`lesson-building` sits in its `EXCLUDED_TAGS` — correctly, that is the waiting
definition, pinned to `scripts/lesson-inbox-waiting.sql` by a test — and nothing
else counted those rows. So it could not see **one** of the 27. A third of
everything unpublished was absent from the only eye a keyless session has, and
had been for ten days. The surface was not wrong in what it said; it was silent
about the largest thing there was to say, which is the same failure in a quieter
register.

### And the last correction, in the right direction

I told him "nothing publishes". Then I looked at the open PRs: **six lesson PRs
opened between 04:06 and 05:34** — L365, L366, pm20, sov102, sov104 — and by
06:35 **main carried L350 merged** (#2971). Teachings were reaching PRs the whole
time; what froze them was a repo-wide queue of 43 runs against **2 concurrent
jobs**, the oldest CI run waiting two hours. A backlog, not a wall, and it was
draining on its own by 06:35.

The habit this session kept teaching: before saying what a system is doing, check
whether the instrument I am reading can see it.

### DR-1740's own measurement, taken (2026-12-01)

DR-1740 closed with *"Not claimed: no live proof; the 40 are the next receipt's
measurement. `re-review: 2026-12-03`."* The receipt came, so here is the answer,
by row-id diff and nothing softer.

**Baseline** — 2026-11-30, run 46513433600: **40 rows**, 24 `failed after 5`,
10 `rate-limited after 7`, 5 crashed, 1 other.
**Today** — 2026-12-01 05:20Z, run 46580769847: **45 rows**, 31 `failed after 5`,
12 `rate-limited after 7`, **2 `failed after 7`**.

Diffed by id: **cleared 0, arrived 5.** Not one of the forty left the queue.

The grant is not inert — two rows carry attempts past the plain ceiling of five,
which under the old rule could not happen. So the re-offer reached rows; the
re-offered attempts failed the same way they failed before. (I cannot prove the
mechanism from this road alone: the census does not carry the `build-code@` tag,
and both over-ceiling rows are `build-failed/crashed`, which DR-1740 §3 says
still spends the attempt. What is certain is the diff.)

**That is the finding, and it names tonight's work as the missing half.** A
re-offer hands a row another attempt at a writer that reproduces the same faults
— 29 of the 45 on `generic-God-not-Yahweh`, with the rule already in its prompt.
DR-1740 made the change measurable; DR-1752 is what gives the extra attempt
something different to do. Neither alone clears the forty, and the forty will not
clear themselves: they sit at the ceiling, so the builder will not re-offer them
again without another code change to grant it.

## 18. I built the verse repair and the house refused it (2026-12-01)

The one question I had been holding for Darrell — may a quoted span that drifted
from the reference it NAMES be replaced with the corpus text for that reference?
— turned out not to be his to answer. The ari-integrity-guard had already
refused one reply of mine for asking it (*re-ask-permission, "your call"*), and
it was right the second time too, for a reason I had not seen.

**I built it.** `mend_drifted_verses`: only a span matching
`SPAN_WITH_REFERENCE`, so it carries its own reference and nothing is guessed;
only where the reference RESOLVES in the corpus; only where `check_span` returns
`not-the-verse`; the quoted text replaced with the corpus's, character for
character. Never an unreferenced span (DR-1641's rule), never an unresolvable
reference (DR-0076 §8), never a faithful partial or elided quote — `check_span`
accepts any side that is a substring, so those return None and are left alone.
Six new cases green, including the gate accepting what the repair produced.

**Then the full suite went red — four existing tests**, and the first one is the
answer in its own name:

```
test_PROVEN_TO_CATCH_a_verse_drift_fails_the_build_and_nothing_is_pushed
```

It asserts the outcome is `failed`, `git.pushed` is empty, the row does NOT gain
`lesson-captured`, and the build-reason names the reference. Behind it: the two
retry-loop cases — the second attempt is told exactly what the first got wrong
and REPAIRS that draft — and the backfill comparison.

So the decision already existed and runs the other way from my build: **a
misquoted verse must FAIL the build, so the teaching is rewritten, not silently
patched into looking right.** My repair would have converted "this draft
misquotes Scripture" into "this draft passed" — precisely what those tests were
pinned to prevent. Reverted whole: the function, both wirings, my six cases.
155 builder cases green again, and nothing of it is on the branch.

**What I should have done first** is DR-0076 §5, characterize before you change:
search for an existing guarantee about the thing you are about to make
impossible. I went looking for permission and not for a decision, and the
decision was sitting in the suite the whole time, written in capitals.

### The measuring instrument, again

The same session: I ran the gate chain as `npm run verify:gates | grep ... ;
echo GATES_DONE` and read GREP's exit code. The chain had been failing since
DR-1745 and I called it passing three times. Four separate failures were hiding
behind that pipe — ChurchLearn's file ceiling, a stale `workflow-register.json`,
the `.github/workflows` line ceiling, and a `learn-discover-index.json` fifteen
lessons behind the catalog, which meant fifteen teachings mounted and
unsearchable. Each is now fixed at the MEASURED size with its reason recorded,
never waived.

Two hours earlier I had written into §17: *before saying what a system is doing,
check whether the instrument you are reading can see it.* Then I committed four
times with an instrument that could not see the thing I was claiming. Writing a
lesson down is not the same as holding it.

### And the disk

The session volume reached 0 MB mid-run, which produced a burst of 28 spurious
test errors and made `git merge` report `Could not read <sha>` five times and
then `refusing to merge unrelated histories` — which looked exactly like
repository damage from the `git gc` I had just run to free space. It was not:
`git cat-file -t` read the "missing" object fine, `git fsck --connectivity-only`
was clean, and `git merge-base` found a real common ancestor. Disk, not damage;
the merge succeeded on the retry. Checked rather than assumed, because I was the
one who had run the gc. The repack took `.git` from 7.0 G to 689 M.

### The coverage gate guards one direction only (2026-12-01)

`app — lint + guards` went red on `9ce5f3b4e2e` after I had verified
`verify:gates` exit 0 and `lint` exit 0 with my own eyes on the exit codes. The
failing step was **`format-guard over the files added since main`** — three of
the test files I wrote tonight were not Prettier-formatted. Fixed with
`node scripts/format-guard.mjs --fix`.

**Why honest local verification still missed it.** `verify-covers-ci-guards.test.js`
asserts ONE direction: *every guard reachable from `verify:gates` is also run by
CI* — the DR-1716 shape, a guard that runs in no job. It does not assert the
reverse: *every guard CI runs is reachable from some local verification*. So a
gate can live in CI's guards leg and in no local chain, and a local run that is
genuinely green stays genuinely green while CI goes red.

Measured now: **14 scripts CI runs in that leg are not reachable from
`verify:gates`** — `format-guard`, `asset-size-guard`, `chrome-layout-probe`,
`curriculum-cli`, `curriculum-snapshot`, `gpu-preemption-guard`,
`intake-autofix-scope-guard`, `mic-record-probe`, `photo-sharpness-probe`,
`read-highlight-probe`, `scripture-inference-guard`, `surface-audit`,
`sw-nav-check`, `table-a11y-guard`.

Several are legitimately CI-only — the browser probes need a browser,
`curriculum-snapshot` needs a database. So the reverse gate wants an allow-list
with a reason per entry, exactly as the forward one has, and an allow-list
written carelessly is a rubber stamp. That is a real piece of work and not a
one-liner, so it is NOT being built at the end of a long session on a PR that is
mid-flight with seven checks still queued; the immediate obligation is a green
PR, and the gap is dated rather than dropped.

`re-review: 2026-12-08` — add the CI→verify direction to
`verify-covers-ci-guards.test.js`, with a reasoned allow-list for the probes
that genuinely cannot run locally, and proven to catch by removing one entry.

The lesson underneath, which is the third time tonight: **a green local run
answers only the question the local chain asks.** I read the right exit codes
this time and was still surprised, because the set being verified was smaller
than the set that decides.

## 19. The wall is the verse, not the voice — and I had the weighting wrong twice (2026-12-01)

Two records tonight, and the second one started by correcting me.

### What the queue actually says

The 09:28Z read (`inbox-lessons-waiting.yml`, run 46613349864) is the fourth
byte-identical read in five hours: **45 rows, every one `build-failed`, every one
at its attempt ceiling** ("failed after 5" / "rate-limited after 7"), the oldest
waiting 18 d 21 h. The builder's own record in the same receipt says `state:
ready`, `building now: 0` — it is alive and idle. The rows are not refused; they
are simply never re-offered.

Thirty-six of the 45 carry a stored fault list. Counting the fault NAMES:

| fault | rows |
| --- | --- |
| `not-the-verse` | 33 |
| `generic-God-not-Yahweh` | 29 |
| `span-without-reference` | 22 |
| `capitalises-the-adversary` | 2 |
| `shouted` / `curly-quotes` / `God-possessive` | 1 each |

Counting whole ROWS instead, which is the number that decides anything:

- rows the voice repair (DR-1752) clears **on its own**: **2**
- rows carrying `not-the-verse`: **33**
- rows carrying both `not-the-verse` and `span-without-reference`: **21**
- rows carrying neither: **2**

So my earlier framing — "29 rows refused on a voice rule" — was a count of fault
*names*, not of rows that the voice fix unblocks. The voice rule is *a* fault on
29 rows and the *only* fault on two of them. **The wall is the verse.** That is
the second time this session a per-name tally read as a per-row answer (§17 was
the first), and the lesson is the same one: a histogram of causes is not a
forecast of what a fix will clear.

### DR-1759: the writer names the verse, the corpus writes it

The builder already hands the writer every cited verse verbatim in the prompt and
tells it twice to copy exactly. It miscopies anyway, and DR-1696 measured why
retrying cannot converge — 100+ quotations must all be right at once.

The close is to stop asking. Scripture is now quoted only as a `{{kjv:Ref}}`
token and `gates.fill_verse_tokens()` writes the words off disk before the quote
mend and before every gate. This is **not** the verse repair the house refused in
§18: that one would have corrected words the model wrote about Scripture, and the
bright line forbids it. This one means the model never writes Scripture at all —
which is the standing rule, and the convention hand-written lessons have used
since DR-1468. A writer that ignores the token and types a verse out meets the
verse gate exactly as before, so the change is one-directional.

Nothing is guessed: an unreadable token, a reference the corpus does not hold, or
a `|part` the verse does not contain stays in place, is recorded, and the new
`token_gate` refuses the draft — the same rule
`scripts/unfilled-verse-token-guard.mjs` keeps for lessons written by hand.

### DR-1758: the gate that should have caught format-guard

While driving #2970 I found the honest version of §14's "instrument that lied".
`format-guard` went red in CI while `npm run lint` and `npm run verify:gates`
were both exit 0 here — and `verify-covers-ci-guards.test.js`, the gate whose
whole job is that, had two blind spots. **Span:** it reads ci.yml:115..358, one
job of 23. **Shape:** format-guard sits INSIDE that window (ci.yml:241) and was
missed anyway, because the pattern demanded a literal `- run: node
../scripts/x.mjs` and format-guard runs in a `run: |` block from the workspace
root.

Measured: **ci.yml invokes 67 repo scripts as steps; verify reached 50.** Six of
the seventeen missing run from a plain checkout in about four seconds and were
simply never wired in; they are in `verify:gates` now. The other eleven cannot
run here (Chromium and a served build, `dist/`, the job's PostgreSQL, the NAS's
Python 3.8, CI plumbing) and carry written reasons in `CI_ONLY` that the gate
asserts stay true.

### Correction: the 45 rows re-offer themselves, and I said they would not

Earlier tonight I told Darrell that clearing the parked rows "is a deliberate
act — nothing re-offers them without another builder code change." The first
clause is wrong because the second one is already satisfied: **DR-1759 IS
another builder code change**, and the machinery to use it was shipped on
2026-11-30 as DR-1740.

The chain, verified in the repo rather than assumed:

1. `lesson-builder` is `enabled: true` in `infra/nas-loops/services.json:158`
   with `install: infra/nas-lesson-builder/install.sh` — so merging to main IS
   the NAS deploy (DR-0236), on the self-deploy loop's 15-minute clock.
2. `install.sh:50-51` restarts the service and writes the new `.code.sha` when
   the code changed.
3. `eligibility()` (lesson_builder.py:309) reads
   `renewed = bool(code) and fails > 0 and offered_code(tags) != code` — a row
   whose budget was spent under OLDER code earns exactly ONE more attempt.
4. Both of the states the 45 rows are in are already proven cases:
   `test_...spent_budget_measures_code_that_no_longer_runs` covers the ordinary
   ceiling (5) and `test_a_rate_limited_row_gets_the_same_one_grant...` covers
   the rate-limited ceiling (7).

So when DR-1759 merges, all 45 rows are offered once more, to a builder that can
no longer miscopy a verse it was handed. Nothing needs re-offering by hand, and
no re-offer-by-cause instrument needs building — which is why I did not build
one. What DOES stay true from the earlier framing: the grant is ONE attempt per
code change, so if the drafts still fail, the rows park again and the next cause
has to be worked the same way.

### The deploy finding, and the first draft of it that was wrong

I wrote DR-1760 at ~10:50Z saying the deploy "is never reached" and the queue
"never drains" — a starvation loop. Forty minutes later the watch reported a
successful deploy and the claim was false. The record was corrected before it
merged, and renamed, because its title carried the overstatement too.

What is actually true, measured from the run's own timestamps:

- `997eed0ca`'s deploy was created **10:17:14Z** by its push and succeeded
  **11:14:44Z** — **57 minutes in the queue**.
- The site served `b1bcf3165` (09:03Z) through SIX merges before that landed.
- Of that window's deploys, three were cancelled by a later one and two sat
  queued; the push run for `997eed0ca` survived and advanced the site.
- The queue: 15 CI runs at 10:40Z, 17 by 11:00, against **one** in progress.

So the lane is **slow, not deadlocked** — an hour of latency, not a stall. That
is a smaller finding, and the difference matters: a stall is an incident, an
hour's latency is a capacity problem with a known cause. DR-0076 §1 cuts against
over-claiming exactly as hard as under-claiming, and what caught it was having
armed a watch instead of ending the turn on the inference.

Two other premises I checked rather than cited, both this session:

- **`curl https://poetech.us/` from the sandbox answers `CONNECT tunnel failed,
  response 403`.** DR-0125's "the sandbox has no route to poetech.us" holds —
  verified now, not quoted. Adding the host to this environment's allowlist would
  give every future session its own eye on the site; it needs Darrell's approval.
- **DR-0054, read rather than remembered** after the cited-but-unread hook caught
  me. Its rule is one lane with no post-merge human step, and that is intact — it
  is the promised *consequence* (deployed = recorded) that fails here. Its §3 also
  names the symptom a reader meets: the header BUILD stamp reads the older build,
  and it is the first question of every bug report.

### 11:04Z — the grant fired live, and 40 rows left the queue by being CLAIMED

The 11:04Z census (run 46634250019) reads differently from the five identical
reads before it:

- **Waiting lesson rows: 5** (was 45). Oldest 11 h, was 18 d 22 h.
- `By shape -- build-failed: 5. Failed because -- gates: 3, transient: 2.`
- `The builder -- service: active; building now: **40**; code: **ba9d9c402eed7825**`

The builder's code was `669717a1745b525a` at 09:04Z. It changed, so
`eligibility()`'s `renewed` grant (DR-1740) fired on every row whose budget was
spent under the old code, and the builder claimed forty of them. They left the
waiting count because `lesson-building` is not counted as waiting — this is the
mechanism predicted in the correction above, observed live.

**Forty rows CLAIMED is not forty lessons built.** Only one new lesson PR opened
in that window (#3001, 10:54Z), so the outcome of the forty is still unknown and
must not be reported as finished work.

And the likely outcome is sober: `ba9d9c402eed7825` does NOT carry DR-1759, so
the verse cause behind 33 of the 36 stored verdicts is still unfixed, and most of
those forty will probably spend their one granted attempt and park again. That is
recoverable rather than wasted — the grant is one attempt per code CHANGE, so
merging DR-1759 changes the code again and re-offers every row that parks. It
does make the merge of PR #2970 the thing that matters, and its 11 remaining
checks are queued behind the backlog DR-1760 measures.
