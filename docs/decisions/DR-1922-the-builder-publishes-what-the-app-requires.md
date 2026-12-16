# DR-1922: The builder publishes what the app requires

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (the NAS lesson builder's publish step, its staged writer and one gate; no app test or floor is loosened)
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`_write_files`, `lesson_file_js`, `js_value`, `js_pair`, `compose_lesson`, `verse_test_js`), `lesson_gates.py` (`stories_problems`), `lesson_staged_mend.py` (`stories_part`), `lesson_writer.py` (the one-prompt shape)
**Sent in by:** Darrell, 2026-12-15: he queues a teaching, and the process writes, checks and ships it, with input only from him
**Pairs with:** DR-1893, DR-1908, DR-1920, DR-1468 (one file to a lesson), DR-1889 (the Learn baseline's one writer), DR-0811 (parables), DR-0669, DR-0076

## Context

Build `2479c8d1` was written by `tower-left` in parts, passed every gate the builder runs, took the right number (L406) and was pushed as pull request 3158 with no vendor call. The app's CI refused it. A lesson that passes on the NAS and fails in CI still needs a person, so each refusal belongs in the builder.

## What was measured

Read from pull request 3158's checks and reproduced locally:

- The lesson had no `stories`. Four test files require two per lesson, each a parable or a true story of 60 words.
- It was appended to the one shared lesson file. That moved 94 lines of the Learn integrity baseline, changed the pinned voice corpus, and four order tests still expected `ll405` as newest.
- Its movement headings read `1. Title Case.` The presenter found 0 points in a real tower lesson; `1. TITLE IN CAPITALS.` gives 4.
- format-guard runs prettier on every added file. The NAS has no node, and prettier wanted a different layout for both files the builder writes.
- Asked for two stories in one JSON reply, the tower wrote 41 to 56 words each, twice (trial 1, 69 calls, 1,352 s; no lesson joined).

## Decision

1. The lesson is published as its own file, `app/src/lib/living-lessons/<id>.js` (`ORDER`, `ADDED`, the default export). The shared lesson file and the dates file are not edited. A new file passes the Learn baseline as "added" and is outside the voice corpus by design, so neither pinned file is touched; the baseline's own daily writer takes the lesson in (DR-1889).
2. Every lesson carries two parables. The tower writes each as its own plain-text part (title, verse, story of 130 to 180 words), is asked to carry a short one on once, and a lesson is never joined without both. The one-prompt writers are told the same shape.
3. `stories_problems` is part of the depth gate: two stories, each a parable or a true story, titled, 60 words, no double quotation mark, a true story with its source, no parable with a real name of this house. A lesson short of them fails on the NAS.
4. Movement headings are written in capitals, and a movement that repeats its heading as its first line loses the repeat.
5. The builder writes both files in prettier's own layout (160 columns; a list on one line when it fits; a long quoted string under its key).

## Impact

A tower lesson that passes the builder now meets the same rules the app's CI holds. The builder's gate list and the app's are one step closer to being the same list.

## Not covered

- The four lesson pull requests pushed before this change (3146, the ll308 and ll309 ones, 3158) stay refused; their rows are marked captured and are not rebuilt. They are Darrell's to close or requeue.
- The gate checks a story's shape, not whether it pictures the lesson well. re-review: 2026-12-22, read five tower stories.

## Verification

- Trial 2 on `tower-left` (build `2479c8d1`'s teaching, 2026-12-16 01:05 UTC): 67 calls, 1,246 s, both stories sound on the first ask (124 and 156 words), 120 of 120 quoted spans verbatim, every builder gate passed.
- That lesson, published locally as the builder would: prettier and eslint clean; the ten test files that refused 3158 pass (100 tests), with its own verse test.
- Proven to catch: a lesson with one story, a short story, a real name, or an untitled story fails the gate and is not pushed; a tower lesson with an unsound story is not joined; the layout test runs prettier itself and refuses a badly laid out file.
- 300 builder and staged tests pass; the files parse as Python 3.8.
