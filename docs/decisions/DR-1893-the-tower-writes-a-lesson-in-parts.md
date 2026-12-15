# DR-1893: The tower writes a lesson in parts

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (the NAS lesson builder's own code; vendor writers, the standard, the gates and the brakes are unchanged)
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_staged.py` and `lesson_staged_mend.py` (new), `lesson_writer.py` (`OllamaTower.ask_part`, `write_in_parts`, `staged_out`, `house_ladder`), `lesson_builder.py` (the writing round), `test_lesson_staged.py` (new), `staged_trial.py` (new), `install.sh` and `lesson-builder-health.yml` (the restart fingerprint now covers the new files), `.github/workflows/ci.yml`
**Sent in by:** Darrell, 2026-12-15: "make the tower write lessons first, not Claude" and "Test and iterate development until we no longer need an AI"
**Pairs with:** DR-1796 (the towers write), DR-1795 (house first), DR-0012 (a person's use of the card comes first), DR-0669, DR-0795, DR-0076

## Context

A whole lesson in one call asks the church tower's 12 GB card for more than it holds. Measured on the LEFT tower (`qwen2.5:14b-instruct-q4_K_M`, RTX 4070), under the tower's lock:

| window (`num_ctx`) | memory | in the card | tokens/s in | tokens/s out |
| --- | --- | --- | --- | --- |
| 8192 | 10.28 GB | all of it | 2,174 | 42.7 |
| 12288 | 11.61 GB | 1.15 GB spilled | 158 | 28.1 |
| 16384 | 12.42 GB | spilled | 130 | 21.0 |

The one-prompt lesson needs the wide window, so it ran at a fourteenth of the speed and came back short. The stored teachings run from 2,300 to 68,000 characters.

## Decision

1. **A house writer writes the lesson as a sequence of small calls, each inside the 8192 window, and code joins them.** Order: notes per 8,000-character piece (only when the teaching is longer than one piece), verdict and outline, each movement with only its own verses, intro and close, the talk-together part, each of the four tellings movement by movement, the lists, the quiz, the short fields.
2. **Scripture is never typed by the model.** It writes `[[Book C:V]]`; the join inserts the KJV text from the corpus and the canonical reference. A tag the corpus does not hold drops its sentence, and the count is reported.
3. **Every part has its own shape check and one more try, no more.** A part that still fails is named in the report. A part the join cannot stand on is MISSING and there is no lesson; the other writers decide.
4. **What code can write, code writes** (`lesson_staged_mend.py`; no model is called there, each mend is counted in the report, and the part's own check still names the model's miss): the title line, headings, slug, anchor, each telling's opening sentence, the talk-together verses; the house's fixed sentence for a direction a place lacks (parents, children, friends; DR-0795); every double quotation mark the model typed, taken out (only the join quotes, and only Scripture); a sentence carrying a timestamp, cut; the generic name repaired by the builder's own voice repair, and the sentence cut where that repair declines; the lists topped up to the standard with fixed lines naming a movement; a child's telling over its ceiling cut into shorter sentences at joining words, every word kept.
   A telling short of its share is asked ONCE to carry on from its last sentence, never to start over.
5. **A "not a lesson" verdict on a teaching of 150 words or more is not trusted from this model:** the outline is missing and the other writers decide. The first real run showed why.
6. **Brakes unchanged and proven:** `keep_alive: 0` on every call, the tower's one-lesson lock held for the whole lesson, the streaming hold checked before every part, a wall-clock budget of 2,100 s inside the build's 2,700 s. Only the LEFT tower.
7. **Vendor writers are untouched.** `house_ladder` sends a writer through the parts only when it says `writes_in_parts()`; `LESSON_TOWER_STAGED=off` or `"staged": false` on a tower's config returns it to the one prompt.

## What was measured (the LEFT tower, real stored teachings, `staged_trial.py`)

| run | teaching | calls | tokens in / out | seconds in calls / on the clock | result |
| --- | --- | --- | --- | --- | --- |
| 1 | 5,534 characters | 1 | 1,976 / 30 | 10 / 10 | the model said "not a lesson" of a teaching Claude built as one; led to §5 |
| 2 | 5,212 characters | 55 | 86,283 / 19,229 | 942 / 1,224 | 2,691 words, 74 verse spans all verbatim; every gate passed except talk-together (two places short of a direction); led to §4 |
| 3 | the same, with §4's directions | 59 | 93,888 / 21,337 | 1,049 / 1,394 | talk-together passed; refused: curly quotation marks (4 places), a timestamp, 5 of 10 talking points, child 0.48 and teen 0.57 of the lesson (floors 0.5 and 0.6) |
| 4 | 60,130 characters (a sermon) | 81 | 147,009 / 26,294 | 1,356 / 1,457 | 179 spans verbatim; refused: curly quotation marks, the generic name twice, the child telling at grade 5.3 (ceiling 5.0) |
| 5 | run 2's teaching, all of §4 | 55 | 85,706 / 19,487 | 954 / 958 | **every gate passed**, the builder's seven and the repo's eight; 68 spans verbatim; tellings 0.68 to 0.82 of the lesson; grades 4.6, 6.6, 9.1, 13.0 |
| 6 | run 4's sermon, all of §4 | 81 | 146,791 / 26,118 | 1,348 / 1,364 | **every gate passed**; 154 spans verbatim; tellings 0.71 to 0.91 of the lesson; grades 4.9, 6.8, 8.6, 12.9 |

Across the runs about half the parts still failed their own check after the second try (too few words, a typed quotation mark, a grade outside its window) and were kept because the join could stand on them. The same teaching gave a different set of faults each run, which is why the mends are code and not a third try. The largest call sent 5,351 tokens of the 8,192; none was cut off.

## Impact

A teaching sent in can become a shipped lesson with no vendor call: about 16 minutes of the church's own card for a short teaching, about 25 for a sermon. Gemini and Claude stay configured as they were, behind the tower, for what it cannot join.

## Not covered

- `further_lessons` and the repair of a prior draft: the parts path writes fresh. `re-review: 2027-01-15`.
- The reload: `keep_alive: 0` costs about 9 s on each of roughly 55 calls, near 40% of the clock. Kept, because a person's use of the card comes first (DR-0012). `re-review: 2027-01-15`, with the scheduler's hold as the alternative guard.
- Reading-grade order across the tellings is steered per part, not solved for the whole; every run so far held it. A child sentence cut in two can read choppy: a cost taken for the ceiling. `re-review: 2027-01-15`.

## Verification

`python3 -m unittest test_lesson_staged` (37 cases; in CI in the builder's own step): the scripted lesson passes the builder's gates at the standard floors; one bad part of each kind is caught by name; each code mend is shown to turn a refused lesson into a passed one; every call fits the window; the budget, the hold and the lock stop a run; a vendor writer still gets the one prompt. `test_lesson_builder`: 243 pass with the wiring; the fixture build also passed the repo's node gates on the NAS. The runs above are kept on the NAS under `lesson-builder/trials/`.
