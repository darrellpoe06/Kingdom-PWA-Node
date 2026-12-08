# DR-1806: the church name the gate refused, and no repair could reach

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- one gate verdict, in our authored voice only; quoted Scripture untouched
**Type:** standard
**Area:** `infra/nas-lesson-builder/lesson_gates.py`, `test_lesson_builder.py`
**Pairs with:** DR-1672 (which moved the first verdict, on the same reasoning), DR-1670 (which named the shapes), DR-0210 (say Yahweh), DR-0076 §3 (proven-to-catch), DR-1782 / #3026 (the open ruling this deliberately does NOT touch), CLAUDE.md Typographic Theology
**Declared by:** me, tracing why the gate-refused rows in the lesson queue cannot clear

## Context

Darrell, measured twice this month: *"What is wrong with the pipeline?!!!!!!"* and
*"Why isn't it going directly to the lessons!???!!!!!!!!!!!"*

The census of 2026-12-07 (`inbox-lessons-waiting.yml` run 47929282652) reports
**110 lesson rows waiting, all build-failed**, and **22 of them refused by our
own theology gates** -- not by the model, not by the network, by us. 0347 and
0348 bought every waiting row a fresh attempt budget on 2026-11-30, and they
failed again.

A refusal the repair can reach costs one more attempt. A refusal the repair
**cannot** reach costs every remaining attempt, forever -- the row burns its
whole budget rediscovering the same wall. This record is one member of that
second class, and it is the one that needed no new ruling to clear.

## What was measured

Run on `main` at `389292fd1`, this gate's own `god_shapes()` against this gate's
own `voice_text()` repair -- measured, not reasoned about:

| our-voice text | gate | repair |
| --- | --- | --- |
| `The Church of the Living God in Champaign, Illinois` | **REFUSED** (generic "God") | **LEFT** untouched |
| `He is the living God` | REFUSED | LEFT |
| `almighty God has spoken` | REFUSED | LEFT |
| `the true God answers` | REFUSED | LEFT |
| `God's people waited` | REFUSED | repaired -> `Yahweh's people waited` |
| `God the Father sent Him` | REFUSED | repaired -> `The Father sent Him` |
| `God is love` | REFUSED | repaired -> `Yahweh is love` |
| `the God of Abraham, Isaac and Jacob` | allowed (DR-1672) | LEFT |

The bottom three are the gate working: refused, repaired, next attempt passes.
The top four are refused AND unreachable. `_GOD_KEEP_AFTER`
(`lesson_gates.py:508`) declines every qualified "God" on purpose -- converting
one mechanically yields "the living Yahweh", the corruption CLAUDE.md forbids --
while `god_shapes()` (`lesson_gates.py:842-850`) subtracts only the three
constructs it knows, so a bare `God` survives the subtraction and is refused as
the standalone use. Neither half is wrong by itself. Together they are a wall.

**And the writer is INSTRUCTED to walk into it.** `lesson_writer.py:257` tells
the writer: *"This is BISHOP GWIN'S OWN MESSAGE, preached at The Church of the
Living God in Champaign, Illinois"*. A draft that obeys its own instruction
could never pass this gate. The church-video lessons are the rows that pay.

## Decision

**A congregation's legal name is a proper noun, not a way of naming Him, and the
gate allows it.** One `GOD_SHAPES` entry, `refuse=False`, matching
`Church of the Living God` -- recognised and allowed, still subtracted before the
standalone check so it cannot smuggle a bare "God" past the gate beside it.

**This is the rule already in force, not a new ruling.** DR-1672 allowed
`the God of Abraham` because it is maximally identifying and cannot be converted
mechanically at all. A church's legal name is the same category and stronger:
"The Church of the Living Yahweh" does not name a clearer God -- it names an
institution that does not exist. CLAUDE.md's own test, *"the point is clarity of
identity, not a mechanical find-replace"*, is satisfied by a proper noun on its
face.

**Scoped to the NAME, not the phrase.** `Living` must be capitalised, as a proper
noun is, so the common phrase `the living God` stays refused exactly as before.
Whether *that* phrase may stand in our own voice is Darrell's open ruling
(DR-1782 / #3026, correctly parked on `hold`), and nothing here decides it. A
test pins that boundary rather than trusting the regex to hold it.

**What this does NOT clear.** The other three shapes above, and therefore most of
the 22 gate-refused rows, still wait on that ruling. This record clears the one
row class that was ours to clear, and says plainly that the rest is not a bug to
fix but a decision to be made. Parked with its unblocking event named, per
DR-0075: `re-review: 2026-12-22` -- if #3026's ruling has not come by then, the
measured cost of the hold is what gets re-read, not the code.

## Verification

- **188 Python tests green** (`python3 -m unittest test_lesson_builder`, the suite
  CI runs at `ci.yml:500`), plus 24 in the two sibling suites.
- **Proven to catch (DR-0076 §3), not asserted.** With the single `GOD_SHAPES`
  entry reverted and the tests unchanged, **3 of the 4 go red** -- the pair
  assertion, the declared-shapes oracle, and the writer cross-check -- then
  green again with the entry restored.
- **The fourth test stays green either way, deliberately,** and that is reported
  rather than dressed up: `the_name_does_not_decide_the_phrase` asserts the
  lowercase phrase is STILL refused, which is true with or without this entry.
  It is the scope guard, not this fix's witness. If it ever goes green by
  failing to refuse, the name entry has widened into Darrell's ruling.
- **The declared-shapes oracle still holds the line.** DR-1672's
  `test_PROVEN_TO_CATCH_the_verdict_moves_for_exactly_one_shape` pins the
  historic bare `\bGod\b` search as the oracle for every shape except an
  explicitly named allow-list. This is the second entry on that list, declared
  by name, so a third divergence still cannot arrive unannounced.
- **One instruction, two readers.** The writer cross-check reads the church name
  out of `lesson_writer.py` itself rather than retyping it, so a change to
  either side has to face the other -- the drift discipline DR-1782 applies to
  the gate/repair pair, applied to the writer/gate pair.
- **Not claimed:** that this clears any specific waiting row. The rows that
  failed before today carry no `build-code:` stamp, so #3037's release mechanism
  leaves them parked by design (`unknown is not a different code`), and a
  requeue is a separate recorded decision per row. What is claimed is narrower
  and checked: a draft naming that church can now pass the voice gate.
- **Not claimed:** that this was the dominant cause. Measured share of the 110:
  rate-limited 64, gates 22, transient 13, other 6, crashed 5.

## Links

`infra/nas-lesson-builder/lesson_gates.py` (the `GOD_SHAPES` entry and its
reasoning), `infra/nas-lesson-builder/lesson_writer.py:257` (the instruction that
names the church), [DR-1672], [DR-1670], [DR-1782], [DR-0210], [DR-0076],
`docs/99-session-notes/research-to-lesson.json` (the census this traces from).
