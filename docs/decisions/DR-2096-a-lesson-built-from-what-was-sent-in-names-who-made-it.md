# DR-2096: A lesson built from what was sent in names who made it, and never him

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A
**Type:** Decision
**Area:** Living Lessons (`app/src/lib/living-lessons/`), `app/src/lib/living-lessons-sources.json`, `app/src/__tests__/research-lessons-credit-their-speakers.test.js`
**Sent in by:** Darrell, 2026-12-19, reading L460 on his phone: *"I can't have my name on other people's narratives"*, *"We have over a thousand lessons.... we can't have bad information"*, *"There are other people on the other lessons"*, and that a lesson which cites him, then them, then him again does not make sense.
**Reserved:** `refs/heads/reserve/dr-2096` on origin.
**Pairs with:** DR-2010, DR-2035, DR-0076, DR-0098, DR-0610

## Context

L460 was built by the house's own model from a USA TODAY interview he sent in. The first version said it came from his insights. DR-2035 and the nine-lesson correction of 2026-12-19 took his name out of the body; his phone still showed the old words five hours after that deploy.

## What was measured

- The served build at poetech.us, read the same hour: in L460 his name as the
  speaker 0 times, the source line present. The phone held an older build with
  an update waiting.
- 112 Living Lessons are built from a row. 88 of them came from links he sent
  in (98 sources, 65 distinct makers). Before this change 12 cited the maker
  and the link, 18 named the maker with no link, 58 carried neither.
- 55 of the 88 still say "the speaker" in the body, one of them 73 times.
- The correction note itself named him, once, in twelve lessons.

## Decision

1. `living-lessons-sources.json` is the record. A lesson built from a row is
   either his own words or lists its sources, each with the title and maker
   read from the source's own public card. Where the site gives no public card
   (Instagram), the link stands alone. Nothing is guessed.
2. The open lesson shows that credit above its words (`LessonSourceCredit`,
   mounted in the reader's door): the title as a link, and the maker. It is
   not written into the lesson text, because several lessons are gated to
   print no link and a narrator would read a web address aloud.
3. A new lesson built from a row cannot land off the record, and a sent-in
   entry cannot be empty, carry a tracked link, or name him as its maker
   (`owedBy`, proven to catch each).
4. On a sent-in lesson his name does not stand in the body, the correction
   note included: the note now says the A.I. named the wrong person.
5. L460 names the man whose account it is and the reporter he told it to, as
   the video's captions give the names. A personal name replaces "the
   speaker" only where the source itself states it: a channel is not always
   the person talking, and a second wrong name is the same fault as the first.

## Not done

- The 55 lessons that still say "the speaker" are not yet read against their sources one by one. `re-review: 2026-12-22`
- L460's two names come from machine captions, not the publisher's own page. `re-review: 2026-12-22`
- The credit shows in the lesson reader; the plain list view and the large course files were not swept. `re-review: 2026-12-26`
- A phone can keep a corrected lesson's old words until it takes the update. `re-review: 2026-12-26`

## Verification

- 88 sent-in lessons on the record with 98 sources (96 after the same day's lesson train merged); every YouTube source carries its card's title and maker.
- The credit line measured 9.16:1 and 9.99:1 against the reader's two background tones.
- `research-lessons-credit-their-speakers.test.js`, `lesson-source-credit.test.jsx` and `a-sent-in-lesson-is-not-credited-to-darrell.test.js` gate merge.
