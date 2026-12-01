# DR-1748: a tap on a lesson opens the lesson

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — every door into a lesson
**Type:** orchestration
**Area:** `app/src/components/ChurchLearn.jsx`, `app/src/__tests__/a-tap-on-a-lesson-opens-the-lesson.test.jsx` (new)
**Supersedes:** DR-0264's browse-state for a tap (the card with "Start this lesson" still to press)
**Pairs with:** DR-0717 (pick the level first), DR-0631 (the landing), DR-0882 (Continue begins the reading), DR-1718 (fix the class, not the door)
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01, landed from the Learning Zone on a page holding nothing but
a title, "Who is learning? Pick first, then start" with **ADULT already chosen**,
and a red "Start this lesson": *"Unacceptable!!!!!!!!!! Why isn't it going
directly to the lessons!???!!!!!!!!!!! Fix it!!!!!!!!!"*

## What was measured

`resumeOpenGuide` decides the arrival. **Resume and a deep link set it true** and
land in the lesson with its guide open. **Every door that opens a lesson by name
set it false** — `openLessonClassic` (so `openLessonFromList` and the Browse
squares with it), the course's own title index, both finder hit lists, and
`playLesson`. That was DR-0264's deliberate "browsing" state.

So the reader who taps a title met a gate; the reader who returns did not. And
the gate asks a question already answered — his own screenshot shows ADULT lit
before he pressed anything, because the band is remembered.

DR-0717 put the level row before the first words. Nothing is lost by opening:
the same row rides the open guide's own Open stage, which is why the card's copy
is suppressed once the guide is open (the comment at `ChurchLearn.jsx:3312`).

## Impact

One arrival for every door. A tap on a lesson lands in the lesson, the level is
still changeable inside, and `playLesson` now opens the guide behind the reader
so closing the reader leaves you in the lesson rather than back on a button.

## Decision

1. **Every door that names a lesson sets `resumeOpenGuide` true.** Five sites.
2. **The doors that open a course, a department or an area are untouched** —
   they set the flag false with `resumeLessonId` null and open no lesson.
3. **DR-0717 stands**; only the gate before the lesson is gone.

## Verification

- **Proven to catch, twice.** A source sweep refuses any `setResumeOpenGuide(false)`
  that names a lesson in the same handler body, and the render case taps the real
  Week 1 row and asserts the guide's panel is mounted with "Close the guide" on
  screen and no "Start this …" left. Reverting one door fails **both**.
- **The number was RESERVED, not picked:** DR-1747 was already held elsewhere.
