# DR-1935 — The row said why all along, and the tag filter threw it away

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a reader given a reason it already had; nothing loosened, no body printed)

## Context

DR-1906 told the lesson writer what the `talkTogether` gate requires, and left a promise: the re-measure is whether `talkTogether` stops appearing in the stuck rows' failure reasons. Answering that should have been a glance at the bell. It took a hand-written database query, because **the bell never carried the reason** — and DR-1159 says a question answered by hand that a channel could answer is a Ways finding, not a delivery.

## What was measured, on the live rows

| | |
| --- | --- |
| rows that entered a build | **159** |
| rows handed back | **108** |
| handed back with no reason recorded | **0** — the builder has always written one |
| reasons naming `talkTogether` | **2**, both `repo gates failed (fullLevels,talkTogether)`, newest `2026-12-15T02:26:24Z` |
| reasons that are an OAuth token refresh racing another process | **13** |

Two corrections to what this session first said. A first count reported "15 with no reason" — those were rows that **never entered a build**, not silent hand-backs; the builder records a reason every time. And a first `ILIKE '%talk%'` matched **7** rows, five of them on the word `talkingPoints`. The real figure is 2.

**So the dominant recorded cause was never the lesson's content at all** — it was infrastructure. A writer sent to rewrite those rows would have been rewriting something that was never wrong.

## The root cause, which was not "the bell forgot to print it"

`safeTags()` filters every tag through `SAFE_TAG = /^[A-Za-z0-9:@._\-/+]{1,200}$/`, which **forbids spaces**. Every `build-reason:` is prose. So the tag carrying WHY was discarded at the door, before any code in the bell could look at it. The bell was not declining to report the reason; it could not see it.

**Loosening `SAFE_TAG` is the wrong fix.** It exists to keep arbitrary text out of a public pull-request comment, and the lesson's own words are exactly that text. Measured in the same reasons:

```
process failed (levels.teen: carries a timestamp or record id ("at 4:30"); leave it out)
voice failed  (levels.teen: the generic "God" in our own voice (say Yahweh))
```

That is a person's words, under a lane whose own contract reads *never a body*.

## The decision

**1. The reason gets one narrow path.** `rawReason(tags)` reads past `safeTags` deliberately, and what it returns goes ONLY to an extractor — never to a printable variable.

**2. An allowlist, not a scrub.** `PRINTABLE_GATES` is a closed list of gate names. The extractor returns members of that list plus a COUNT, so only words already written in our own source can reach a comment. A scrub can leak what it failed to anticipate; an allowlist cannot leak by construction.

**3. An unlisted gate is counted, never swallowed.** A new gate name prints as `+N not on the printable list`. An allowlist that drops in silence is the blind witness this night was about (DR-0975).

**4. The causes roll up.** One line counts the hand-backs by kind and names the gates among them, so the queue reports its own shape instead of only its size — and it is withheld on the blind public road, where the count would be zero presented as a fact.

## Proven to catch

The three leak tests **passed vacuously at first** — a wrong fixture meant no row was recognised and `not.toContain` was trivially true. The positive assertions caught that, which is why they sit beside every negative one. Re-broken properly, by printing `rawReason` in place of the gate names, all three fail:

| | |
| --- | --- |
| prints the gate name but not one word the reason quoted | caught |
| does not leak the voice gate's quoted phrase either | caught |
| never prints the raw build-reason text, whatever it is | caught |

52 green on `lesson-inbox-bell.test.js`.

## What this answers, and what it does not

`talkTogether`'s last recorded appearance is **2026-12-15T02:26:24Z, before DR-1906 landed**. But no row has been handed back *since* DR-1906 landed in this copy, so **DR-1906's re-measure is still unanswered** — there is nothing yet to read. From the next hand-back on, the bell answers it without anyone querying anything. `re-review: 2026-12-23`.
