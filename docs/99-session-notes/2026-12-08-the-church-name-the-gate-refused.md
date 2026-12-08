# 2026-12-08 — the church name the gate refused, and no repair could reach

The narrative behind **DR-1806** (README rule 6: the record is a record; the
session note carries the story).

## Where this started

Darrell, twice this month: *"What is wrong with the pipeline?!!!!!!"* and
*"Why isn't it going directly to the lessons!???!!!!!!!!!!!"*

The census of 2026-12-07 (`inbox-lessons-waiting.yml` run 47929282652) reports
**110 lesson rows waiting, every one build-failed.** By cause: rate-limited 64,
**our own theology gates 22**, transient 13, other 6, crashed 5. Migrations 0347
and 0348 had already bought every waiting row a fresh attempt budget on
2026-11-30, in the same merge that landed DR-1710's editor. They spent it
failing again.

## The distinction that matters

A refusal the repair can REACH costs one more attempt: the editor rewrites the
draft, the next attempt passes. A refusal the repair CANNOT reach costs every
remaining attempt — the row burns its whole budget rediscovering the same wall,
and at its ceiling the builder stops and the row is a person's teaching that
never became a lesson.

So the question is not "which gate refused it" but "can anything downstream fix
what the gate objected to".

## What was measured

Run on `main` at `389292fd1` — this gate's own `god_shapes()` against this
gate's own `voice_text()` repair, both executed, not reasoned about:

| our-voice text | gate | repair |
| --- | --- | --- |
| `God's people waited` | REFUSED | repaired → `Yahweh's people waited` |
| `God the Father sent Him` | REFUSED | repaired → `The Father sent Him` |
| `God is love` | REFUSED | repaired → `Yahweh is love` |
| `He is the living God` | REFUSED | **LEFT** |
| `almighty God has spoken` | REFUSED | **LEFT** |
| `the true God answers` | REFUSED | **LEFT** |
| `one God, one Lord` | REFUSED | **LEFT** |
| `The Church of the Living God in Champaign, Illinois` | REFUSED | **LEFT** |
| `the God of Abraham, Isaac and Jacob` | allowed (DR-1672) | LEFT |
| `the holy God of Israel speaks` | allowed | LEFT |
| `the Godhead is one` | allowed | LEFT |

The first three are the gate working as designed. The next five are the wall.

## Why neither half is wrong by itself

`_GOD_KEEP_AFTER` (`lesson_gates.py:508`) declines to convert a bare "God" that
sits behind a qualifier — `the|a|an|one|no|any|true|living|almighty|mighty|holy|
great|faithful|only|same|every|such|this|that|whose|which|what`. That decline is
correct and deliberate: converting "the living God" mechanically yields "the
living Yahweh", and CLAUDE.md forbids exactly that — *"a blind God→Yahweh sweep
of existing content is forbidden (it would corrupt the text)"*.

`god_shapes()` (`lesson_gates.py:842-850`) subtracts only the three constructs
it knows ("God of X", "God's", "God the X") and then asks whether a bare `God`
survived. Behind a qualifier, one does. So it is refused as the standalone use.

Each half defends something real. Together they are a refusal nothing can clear.

## The one piece that was ours to fix

`lesson_writer.py:257` instructs the writer: *"This is BISHOP GWIN'S OWN
MESSAGE, preached at The Church of the Living God in Champaign, Illinois"*. A
draft that obeys its own instruction could never pass the voice gate. The
church-video lessons are the rows that paid for it.

That one needed no new ruling. DR-1672 allowed `the God of Abraham` because it
is maximally identifying and cannot be converted mechanically at all. A
congregation's legal name is the same category and stronger: "The Church of the
Living Yahweh" does not name a clearer God — it names an institution that does
not exist. CLAUDE.md's own test, *"the point is clarity of identity, not a
mechanical find-replace"*, is satisfied by a proper noun on its face.

## Scoped on purpose

`Living` must be capitalised, as a proper noun is, so the common phrase
`the living God` stays refused exactly as before. Whether THAT phrase may stand
in our own authored voice is Darrell's open ruling — DR-1782 / #3026, correctly
parked on `hold`, which already carries its own four-census measurement and a
recommendation to allow. Nothing here decides it, and
`test_PROVEN_TO_CATCH_the_name_does_not_decide_the_phrase` pins the boundary
rather than trusting the regex to hold it.

## Three readers, not two

The gate and its repair are the pair DR-1782 is about. Shipping this found a
THIRD reader: `infra/nas-loops/lesson-queue-census.py`'s `PROBLEM_KINDS`, which
publishes its own kind word for every clause the gate can produce so no draft
prose ever rides the public road (DR-1552). Its test
`test_every_shape_clause_the_gate_HOLDS_still_has_a_word` iterates `GOD_SHAPES`
itself — including entries the gate currently ALLOWS and therefore never emits —
because *"if that decision is ever reversed, the vocabulary must already be in
step"*. It caught the new clause with no word on the first CI run. The word is
`church-of-the-Living-God-name`.

## Which test is the witness, and which is not

Four tests came with the change. Reverting the single `GOD_SHAPES` entry turns
**three** of them red — the pair assertion (gate allows AND repair leaves),
DR-1672's declared-shapes oracle, and the writer cross-check — and all three go
green again when it is restored.

The fourth, `test_PROVEN_TO_CATCH_the_name_does_not_decide_the_phrase`, stays
green either way, and that is reported rather than counted as proof. It asserts
that `the living God`, `almighty God`, `the true God` and `one God, one Lord`
are STILL refused, which is true with or without this entry. It is the SCOPE
guard, not this fix's witness: if it ever goes green by failing to refuse, the
name entry has widened into Darrell's open ruling and someone must stop.

## What this does not do

- **Clears no specific waiting row.** Rows that failed before #3037 carry no
  `build-code:` stamp, so its release mechanism leaves them parked by design
  (*unknown is not a different code*), and a requeue is a separate recorded
  decision per row (0347/0348 are the precedent).
- **Was not the dominant cause.** Rate-limited 64 of 110 is.
- **Leaves the other four shapes refused**, awaiting the ruling on #3026.
  `re-review: 2026-12-22`.
