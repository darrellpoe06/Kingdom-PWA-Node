# DR-2660: A lesson brought to the church fits the screen, and nothing is dropped unsaid

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0500, the speaker’s page, the slide)
- **Type:** feature
**Area:** `0500-a-speakers-pictures-come-too.sql`, `speaker-plan.js`, `SpeakerPlans.jsx`, `AudienceSlide.jsx`, `Presenter.jsx`
**Asked for by:** Darrell, 2027-01-01, 2:59 to 3:29 PM
**Pairs with:** DR-2549 (bring your lesson), DR-2550 (its scriptures lined up)

## Context

He asked whether what people upload becomes the presenter look by itself, and then what the box does and how it works. "I want to make sure that it works well and it’s something that is well thought out." At 3:21, with videos and pictures grayed out: "Why are we limiting this?" At 3:24 and 3:29, trying it: "the words are very small and all the surrounding bubble stuff is big... I want to enlarge those independently."

## What was measured

- It does become slides. But a lesson typed in one block made one slide; a seventh point, or one over 160 letters, was not shown and nobody was told; pictures in Word and PowerPoint were left behind; a photo of a page was refused; a PDF stopped at 30 pages in silence.
- The page did not say how it works. He had to ask.
- His phone showed only documents, because the button was told to take nothing else. The wall show has kept videos since DR-2636, and the two were never joined.
- At 55% his words were 21 points and the space around them had not moved. His file’s headings had no empty line above them, so one ran into a sentence and one became a point.

## Decision

1. **Every point is shown,** six to a slide. Long writing becomes a slide to a thought.
2. **The speaker chooses what the room sees:** the main points, or every word. The page says how many slides it makes and how many sentences stay on the speaker’s own screen.
3. **Pictures come along** from Word and PowerPoint, each where it stood, and can be added or moved by moving their line. What could not come is counted and said.
4. **A photo of a page is read** on our own machine or the phone. An older .doc or .ppt is told what to do.
5. **How this works** is written on the page, in five steps.
6. **A picture is seen by whoever may read the lesson,** and nobody else.
7. **Any file may be picked** (0501). A video has its own slide or plays over and over behind the words; a sound plays with them; 500 MB a file, 2 GB a person. What the app cannot use says why.
8. **A PDF may keep its own look,** page by page.
9. **The small words have their own dial.** The space never grows. A full slide gives up the title’s size first, and nothing runs off the bottom, where the speaker stands.
10. **A heading in a file with no empty lines** is a heading.

## Impact

A guest’s own file is ready for the wall in our look, and the speaker knows just what the room will see.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Word, on a phone, a tablet and a computer | done |
| Every person | A guest, a member, the wall’s people, another church, signed out | done |
| Not in the app yet | Older Word and PowerPoint files opened here | open; re-review: 2027-01-15 |
| Not in the app yet | Pictures and videos on the phones that follow along | open; re-review: 2027-01-08 |
| Not in the app yet | A lesson placed in the order of service by itself | open; re-review: 2027-01-06 |
| What was already there | Every lesson already kept, and every way to present | kept |
| What could be lost | A picture too large for the phone to hold: the words are still held | done |
| Every road in | A file, several files, a photo, the box, the link | done |
| When it fails | It says why, and pasting always works | done |
| Who watches it | `0500` and `0501` smokes, `a-speakers-plan-is-ready.test.jsx`, `the-small-words-have-their-own-size.test.jsx` | done |
| Signed in as them | One real PowerPoint from a speaker | open; re-review: 2027-01-03 |

## Verification

The smoke as a guest, a member, the church’s owner, another church’s owner and signed out; the page by test and by photo.
