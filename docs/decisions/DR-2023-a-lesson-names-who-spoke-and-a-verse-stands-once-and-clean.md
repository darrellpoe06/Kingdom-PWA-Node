# DR-2023 — A lesson names who spoke, and a verse stands once and clean

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Lesson builder (the towers' staged writer) / research fetch / lesson reader
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-2010, DR-1353, DR-0723, DR-0076, DR-0098

## Context

Darrell, 2026-12-17, reading a tower-written lesson: a closing parenthesis
stood alone between paragraphs; a verse was set as a block then typed again; several different people were all called "the speaker"; and
the lessons had lost their richness. He said the fault is in the pipeline,
not in one lesson, and that it worked before.

## What was measured

- The reader sets a quoted verse as a block. A lesson that wrote
  `save ("..." (Romans 5:20)).` left "(" on the line above and ")." alone.
- 164 exact copies of a placed verse were typed again as plain words across
  26 tower lessons.
- A video sent through the research door reached the writer as captions only.
  The fetch never asked for the title or the channel, so no name was there to
  credit. One measured source read "the speaker" where the public details
  name a senator in the title and the channel that posted it.
- A tower part sees the outline and its own slice. No part was handed the
  list of who speaks, so each wrote "the speaker".
- The movement task asked for the teaching's "own examples" and nothing more
  exact; the one-pass writer before it read the whole source at once.

## Impact

Credit was lost, people were merged, verses stood twice, marks broke the page.

## Decision

1. Reader: a parenthesis pair that wraps a verse block is dropped; the
   verse's own characters are never touched.
2. Builder: a tag in parentheses loses them, and an exact copy of a placed
   verse outside quotation marks is taken out. No quotation loses a word.
3. Builder: a new `voices` part reads who speaks once; every later part is
   given the names and told never to merge them or write "the speaker" for a
   named person.
4. Research fetch: the video's public title and channel go on top of the
   transcript (`scripts/video-who.mjs`). A failed lookup changes nothing.
5. Each movement must carry at least three particulars of what was sent.
6. Landed lessons: the 164 copies are cut; L440 and L444 no longer credit
   Darrell. re-review: 2026-12-19, on the first tower lessons written under
   this, for names kept and depth.

## Verification

- Builder tests pass, with new proving tests for the unwrap, the retyped
  verse, and the voices rule; the reader test and `video-who.test.js` pass.
- The title and channel lookup was run against one sent video and returned
  both.
- Not yet proven: a tower lesson under these rules.
