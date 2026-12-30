# DR-2398 — A child's lesson reads to them, page by page, on the whole screen

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell
- **Extends:** DR-1508 (the Kids Zone), DR-1629 (every lesson, by age), DR-1520 (the storybook)

## Context

Darrell, with a picture of a kids' lesson: "this kid zone space needs to be better. It needs to be intuitive. The read to me should be at the top, not just at the bottom... It should actually work well, especially for children... beautiful." Then: "Can we have all lessons for kids to this full screen versions?", "are videos and images low hanging fruit?" and "we can't adjust the text size in this format when we go to full screen."

## What was measured

- Read to me sat under the whole lesson, and in steps it read one step and stopped. Nothing lit, and nothing turned.
- The words were cut every 45 words and the cuts were numbered beside the lesson's own numbers: "Step 4 of 10" above a "2". The middle lesson had 16 steps, the longest 91.
- Every step said "~5 min"; a step is about 20 seconds aloud.
- 584 lessons have a child's version. 346 have a picture of their own in the app; the lesson page showed the same picture for all.
- Full screen covered the header, the only place with text size.

## Impact

A child who cannot read yet could not use a lesson alone, and met two counts that disagreed.

## Decision

1. Read to me is the first and biggest button. One tap opens the whole screen, reads the page, lights the sentence being heard, keeps it on the screen and turns the page, to the end. Pause, Stop, Slower and Faster sit beside it.
2. Every kids', youth and teen lesson reads this way. A page turns where the lesson's own points begin. The one number on the screen is the page, and it is big. The Word is page 1.
3. A− and A+ are on the full screen, in the lessons and the storybooks.
4. The lesson's own picture is on every page, moving slowly; a lesson without one shows the guides.
5. If no voice comes out, it stops and says so. It never runs through the pages in silence.
6. "I finished!" is one button, and leads to the check. The whole lesson on one page is still a choice. The talk-together part opens on its own.
7. Pictures and video: the 346 pictures in hand are used now. New pictures cost no money on the church's own tower once it is on. Video of each lesson is not near: this reader, with its picture, voice and lit words, does that work today for every lesson.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| 238 lessons have no picture of their own | agent | open: corrected 2026-12-26 (DR-2407): the free maker on the tower is not working yet, and these are lent a picture from their own course; re-review: 2027-01-07 |
| A picture for each page, made for children | agent | open: a sample of one lesson for Darrell to see first, on the same tower; re-review: 2027-01-07 |
| The voice is the device's own | agent | open: the house's recorded voice, as the storybooks can use; re-review: 2027-01-08 |
| A real child has not used it | Darrell | open: watch one child use it alone; re-review: 2027-01-03 |

## Verification

`kids-read-to-me.test.jsx`: the voice carries through every page, a silent device stops, text size moves from the full screen, and every lesson at three ages reads back with no word lost, changed or said twice. Seen in Chromium at 390, 884 and 1104 wide, and at bigger text.
