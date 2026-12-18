# DR-2035 — A sent-in lesson never names Darrell as its speaker

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Lesson builder (credit); Living Lessons
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-2010, DR-2023, DR-1353, DR-0076

## Context

Darrell, 2026-12-17, on L464: this lesson is from a content creator, not him;
give credit to the people each time, and to him only where it is explicitly
his. He also has lessons he typed and spoke himself, and those stay his.

## What was measured

L464's row carries the research tag, so DR-2010's rule was sent to the tower,
and the lesson still said Darrell talks about, highlights and teaches, eleven
times. DR-2010's gate matched only a few phrasings and let all eleven pass.
On main, L453 and L457 (videos he sent in) named him 47 and 9 times. L447 was
built from words he typed himself, sent through the same door: it is his.

## Impact

A sent-in lesson can no longer land with his name on another person's words.
Lessons still in the builder's open pull requests are mended after they land.

## Decision

1. A research row sent with a link is someone else's work: his name may stand
   only where a sentence says he sent it in (`credited_to_him`). A research
   row of typed words alone is his own (`sent_link`, `is_sent_in`).
2. The builder reads each video's public card for its title and maker
   (`source_credit`), hands the maker's name to the writer, and ends the
   lesson's opening with one line citing title, maker and link.
3. The staged tower write gives any place his name still stands back to the
   maker, else to the speaker, in code (`credit_mend`).
4. L453 and L457 are corrected, cite their makers, and each says so in a
   short note, so a reader sees what the A.I. got wrong and that it was put
   right.

## Verification

Builder tests `test_PROVEN_TO_CATCH_a_sent_in_lesson_never_names_him_as_the_speaker`
and `test_the_mend_gives_each_place_back_to_the_source`; app test
`a-sent-in-lesson-is-not-credited-to-darrell.test.js`;
`test_words_he_typed_are_his_and_a_link_is_someone_elses`,
`test_the_source_is_cited_by_its_makers_own_name`.

re-review: 2026-12-19
