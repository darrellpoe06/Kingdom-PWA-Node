# DR-2341: The people are heard, every source is kept, and lessons are redone from one word (with L622)

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell, spoken 18:59 to 19:04 CT
- **Extends:** DR-1353 (names stay in, say what they said), DR-0669 (the lesson builder), DR-0216 (lessons are added to), DR-0100 (say reality plainly), DR-0098 (the Word teaches), DR-2010 (say it once)

## Context

Darrell: *"Stop cutting out the people I'm sending... Let them say what they're saying and then just literally explain it with the word."* Then: *"I want to be able to change a vast swath of them from a communication of one time."* And the measure: *"I'm not saying that I need every single point... the major pieces... more weedy information... If they say the same thing 15 times, we don't want to say it 15 times... if something comes and it goes against that... we got to analyze both."* At 19:28: *"we don't want to be too long for the age of the person etc... we may need parts."*

## What was measured

- In the 116 lessons with a "what was sent" part, that part had a middle length of 143 words and never passed 249.
- The writer was told that a source is "a witness to be weighed, never the teacher". Nothing checked what was dropped.
- The words of each link are kept in the filed row, apart from our research. 171 of the 252 lessons with their own file name the row they came from. Nothing stopped those words from being changed later.
- The builder could rewrite one lesson for comparison only. Nothing could redo a group and ship it.

## Impact

- Each lesson gets a people's part: who they are, their major points once each, the inside detail, a few of their own words, the Word around each point, how the trade runs and where it goes crooked, and which earlier voice it adds to or goes against.
- The lesson's own text, length and age versions are not touched by it. A child hears a child's words and one verse; the full telling is folded for a grown-up.
- Sources stay for good. A member's own note is not copied, and words he withdrew are never built from.

## Decision

1. **The people's part** is `app/src/lib/lesson-people/<lesson id>.json`, written by `lesson_people.py`. The model proposes; code refuses a quotation, a figure or a name the source does not hold, a point told twice, and a verse that is not the verse.
2. **At most 12 major points a lesson**, and everyone who spoke keeps at least one. The count left behind is written down. Research stays apart from testimony. **Each age has a sitting** (2,000 words for a child up to 3,500 for an adult, the lesson included): the heart of it is read there, and the rest becomes Part 2, Part 3, offered where the part before it ends. **Or all of it, straight through**: the listener chooses once and it is remembered (Darrell, 19:31: *"Give me all of it now. I like to listen to something for an hour or two... most people don't"*). The classic reader's 35-minute cut is now over four hours.
3. **`lesson_sources`** (0389) keeps every word he sends for a lesson and every answer that came back, once, unchanged.
4. **One order redoes many**: every lesson, lessons about something, or chosen numbers; the people's part or the whole lesson. Projects, Decisions, Redo lessons. Each lesson shows where it stands and can go back.
5. **The first order is his own word**: the people's part for every lesson we can trace. Later lessons from any road join it by themselves.
6. **Brakes:** one job at a time, 24 a day, 15 minutes apart, three tries a lesson, his pause and stop.
7. **Each lesson is looked at again by itself** (Darrell, 19:40), ten a day at most, when there is a reason: a newer voice meets it, our standard goes up, or 180 days pass. The new one replaces the old only if it gives more and loses no one who spoke. Every earlier version is kept (`lesson_older_versions`).
8. **L622, Instead of Eyes**, teaches it: ask, let them finish, keep what matters, set two who differ side by side, and let the Word judge.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Watch, Read, Listen; the classic page; saved for offline | a line or two about them | closed: the people's part, fit to the age |
| Teacher's notes, copied text, printed course, tutor, search | nothing | closed: everything they said |
| Someone who wants it long | a second lesson to open; the classic voice stopped at about 35 minutes | closed: all of it in one reading |
| A lesson made by any other road | no people's part | closed: it joins the line by itself |
| Towers off or a wrong answer | not applicable | closed: the next writer, three tries, then it says so and the lesson stays |
| Lessons whose words we never kept | could not be redone | open: listed in the app with that reason. `re-review: 2027-01-07`, fetch the link again where one is known |
| The lesson's own text, looked at again by itself | never | open: only its people's part is; the whole text is rewritten at his word. `re-review: 2027-01-21` |
| Older lessons without a file of their own | could not be rewritten | open: they take the people's part, not a whole rewrite. `re-review: 2027-01-21` |
| Courses other than Living Lessons and Sovereign A.I. | not traced to a source | open: `re-review: 2027-01-21` |
| The house's database copy of lessons | the lesson only | open: it does not hold the people's part; the app does not read it from there. `re-review: 2027-01-14` |
| How well our towers write it | unknown | open: looked 2026-12-29, no lesson landed since says a tower wrote it; `re-review: 2027-01-05`, read the first ten beside their sources |

## Verification

26 builder tests in `test_lesson_people.py`, each refusal proven to catch; the database part run twice and its smoke on a real PostgreSQL; the screens in `lesson-people-and-redo.test.jsx`; L622 through the shared lesson gate.
